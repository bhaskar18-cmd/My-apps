export interface ReleaseAssetInfo {
  name: string;
  downloadUrl: string;
  sizeBytes: number;
  sizeFormatted: string;
  downloadCount: number;
  extension: 'APK' | 'ZIP';
}

export interface ReleaseInfo {
  tagName: string;
  releaseName: string;
  htmlUrl: string;
  publishedAt: string;
  body: string;
  asset: ReleaseAssetInfo | null;
  totalDownloads: number;
}

export type ReleaseStatus =
  | 'loading'
  | 'ready'
  | 'no-release'
  | 'rate-limited'
  | 'error';

export interface AppReleaseState {
  status: ReleaseStatus;
  release: ReleaseInfo | null;
  fetchedAt: number | null;
  fromCache: boolean;
  staleFallback?: boolean;
  message?: string;
}

export interface CachedReleaseEntry {
  status: 'ready' | 'no-release';
  release: ReleaseInfo | null;
  cachedAt: number;
}

export interface GitHubAssetApi {
  name: string;
  browser_download_url: string;
  size: number;
  download_count: number;
  content_type?: string;
}

export interface GitHubReleaseApi {
  tag_name: string;
  name: string | null;
  html_url: string;
  published_at: string | null;
  created_at?: string;
  body: string | null;
  assets: GitHubAssetApi[];
}
