import type {
  AppReleaseState,
  CachedReleaseEntry,
  GitHubAssetApi,
  GitHubReleaseApi,
  ReleaseAssetInfo,
  ReleaseInfo,
} from '../types/release';

const CACHE_PREFIX = 'bhaskar_app_hub_release_v1:';
export const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getCacheKey(repo: string): string {
  return `${CACHE_PREFIX}${repo.toLowerCase()}`;
}

export function readCacheEntry(repo: string): CachedReleaseEntry | null {
  try {
    const raw = window.localStorage.getItem(getCacheKey(repo));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedReleaseEntry>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed.status !== 'ready' && parsed.status !== 'no-release') ||
      typeof parsed.cachedAt !== 'number'
    ) {
      return null;
    }
    return {
      status: parsed.status,
      release: parsed.release ?? null,
      cachedAt: parsed.cachedAt,
    };
  } catch {
    return null;
  }
}

function writeCacheEntry(repo: string, entry: CachedReleaseEntry): void {
  try {
    window.localStorage.setItem(getCacheKey(repo), JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function formatBytesToMB(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0.0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${mb.toFixed(1)} MB`;
}

export function formatCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '0';
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 10_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toLocaleString('en-US');
}

export function formatExactDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const timestamp = date.getTime();
  if (Number.isNaN(timestamp)) return 'Recently';

  const diffSeconds = Math.round((timestamp - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (absSeconds < 60) return 'Just now';
  if (absSeconds < 3600) return rtf.format(Math.round(diffSeconds / 60), 'minute');
  if (absSeconds < 86400) return rtf.format(Math.round(diffSeconds / 3600), 'hour');
  if (absSeconds < 604800) return rtf.format(Math.round(diffSeconds / 86400), 'day');
  if (absSeconds < 2629800) return rtf.format(Math.round(diffSeconds / 604800), 'week');
  if (absSeconds < 31557600) return rtf.format(Math.round(diffSeconds / 2629800), 'month');
  return rtf.format(Math.round(diffSeconds / 31557600), 'year');
}

export function formatCacheAge(timestamp: number | null): string {
  if (!timestamp) return '';
  const diffMin = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMin < 1) return 'Updated just now';
  if (diffMin === 1) return 'Updated 1 min ago';
  if (diffMin < 60) return `Updated ${diffMin} min ago`;
  return `Updated ${formatRelativeDate(new Date(timestamp).toISOString())}`;
}

function selectDownloadAsset(assets: GitHubAssetApi[]): ReleaseAssetInfo | null {
  if (!Array.isArray(assets) || assets.length === 0) return null;

  const apkAsset = assets.find((a) => a.name.toLowerCase().endsWith('.apk'));
  if (apkAsset) {
    return {
      name: apkAsset.name,
      downloadUrl: apkAsset.browser_download_url,
      sizeBytes: apkAsset.size,
      sizeFormatted: formatBytesToMB(apkAsset.size),
      downloadCount: apkAsset.download_count ?? 0,
      extension: 'APK',
    };
  }

  const zipAsset = assets.find((a) => a.name.toLowerCase().endsWith('.zip'));
  if (zipAsset) {
    return {
      name: zipAsset.name,
      downloadUrl: zipAsset.browser_download_url,
      sizeBytes: zipAsset.size,
      sizeFormatted: formatBytesToMB(zipAsset.size),
      downloadCount: zipAsset.download_count ?? 0,
      extension: 'ZIP',
    };
  }

  return null;
}

function mapGitHubRelease(data: GitHubReleaseApi): ReleaseInfo {
  const asset = selectDownloadAsset(data.assets);
  const totalDownloads = Array.isArray(data.assets)
    ? data.assets.reduce((sum, item) => sum + (item.download_count ?? 0), 0)
    : 0;

  return {
    tagName: data.tag_name,
    releaseName: data.name?.trim() || data.tag_name,
    htmlUrl: data.html_url,
    publishedAt: data.published_at || data.created_at || new Date().toISOString(),
    body: data.body?.trim() || '',
    asset,
    totalDownloads,
  };
}

export async function fetchLatestRelease(
  repo: string,
  options: { bypassCache?: boolean; signal?: AbortSignal } = {}
): Promise<AppReleaseState> {
  const { bypassCache = false, signal } = options;
  const cached = readCacheEntry(repo);

  if (!bypassCache && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return {
      status: cached.status,
      release: cached.release,
      fetchedAt: cached.cachedAt,
      fromCache: true,
    };
  }

  const endpoint = `https://api.github.com/repos/${repo}/releases/latest`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });

    if (response.status === 404) {
      const now = Date.now();
      writeCacheEntry(repo, { status: 'no-release', release: null, cachedAt: now });
      return {
        status: 'no-release',
        release: null,
        fetchedAt: now,
        fromCache: false,
      };
    }

    if (
      response.status === 429 ||
      (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0')
    ) {
      if (cached) {
        return {
          status: cached.status,
          release: cached.release,
          fetchedAt: cached.cachedAt,
          fromCache: true,
          staleFallback: true,
          message: 'Showing cached data while GitHub rate limit resets.',
        };
      }
      return {
        status: 'rate-limited',
        release: null,
        fetchedAt: null,
        fromCache: false,
        message: 'GitHub API rate limit reached. Please retry in a few minutes.',
      };
    }

    if (!response.ok) {
      if (cached) {
        return {
          status: cached.status,
          release: cached.release,
          fetchedAt: cached.cachedAt,
          fromCache: true,
          staleFallback: true,
          message: 'Showing cached release data.',
        };
      }
      return {
        status: 'error',
        release: null,
        fetchedAt: null,
        fromCache: false,
        message: 'Unable to reach GitHub Releases right now.',
      };
    }

    const data = (await response.json()) as GitHubReleaseApi;
    const release = mapGitHubRelease(data);
    const now = Date.now();

    writeCacheEntry(repo, { status: 'ready', release, cachedAt: now });

    return {
      status: 'ready',
      release,
      fetchedAt: now,
      fromCache: false,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }

    if (cached) {
      return {
        status: cached.status,
        release: cached.release,
        fetchedAt: cached.cachedAt,
        fromCache: true,
        staleFallback: true,
        message: 'Offline or unreachable — showing saved release info.',
      };
    }

    return {
      status: 'error',
      release: null,
      fetchedAt: null,
      fromCache: false,
      message: 'Could not connect to GitHub. Check your internet connection.',
    };
  }
}

export function getRepoUrl(repo: string): string {
  return `https://github.com/${repo}`;
}
