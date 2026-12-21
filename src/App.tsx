import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PackageSearch, Search, X } from 'lucide-react';
import {
  APP_CATEGORIES,
  APPS,
  type AppCategory,
  type AppConfig,
} from './config/apps';
import type { AppReleaseState } from './types/release';
import { fetchLatestRelease, formatCacheAge, formatCount } from './utils/github';
import { AppCard } from './components/AppCard';
import { ChangelogModal } from './components/ChangelogModal';
import { FeedbackCard } from './components/FeedbackCard';
import { Header } from './components/Header';
import { UpdateBanner } from './components/UpdateBanner';

type FilterCategory = 'All' | AppCategory;

function buildInitialReleaseMap(): Record<string, AppReleaseState> {
  const initial: Record<string, AppReleaseState> = {};
  for (const app of APPS) {
    initial[app.repo] = {
      status: 'loading',
      release: null,
      fetchedAt: null,
      fromCache: false,
    };
  }
  return initial;
}

export default function App() {
  const [releases, setReleases] = useState<Record<string, AppReleaseState>>(
    buildInitialReleaseMap
  );
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [activeChangelog, setActiveChangelog] = useState<{
    app: AppConfig;
    state: AppReleaseState;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadAllReleases = useCallback(async (bypassCache = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (bypassCache) {
      setIsRefreshing(true);
    }

    const entries = await Promise.all(
      APPS.map(async (app) => {
        try {
          const result = await fetchLatestRelease(app.repo, {
            bypassCache,
            signal: controller.signal,
          });
          return [app.repo, result] as const;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return null;
          }
          return [
            app.repo,
            {
              status: 'error',
              release: null,
              fetchedAt: null,
              fromCache: false,
              message: 'Could not load release info.',
            } as AppReleaseState,
          ] as const;
        }
      })
    );

    if (controller.signal.aborted) return;

    setReleases((prev) => {
      const next = { ...prev };
      let latestTimestamp: number | null = null;

      for (const entry of entries) {
        if (!entry) continue;
        const [repo, state] = entry;
        next[repo] = state;
        if (state.fetchedAt && (!latestTimestamp || state.fetchedAt > latestTimestamp)) {
          latestTimestamp = state.fetchedAt;
        }
      }

      if (latestTimestamp) {
        setLastSyncedAt(latestTimestamp);
      }
      return next;
    });

    setIsRefreshing(false);
  }, []);

  const handleRetryRepo = useCallback(async (repo: string) => {
    setReleases((prev) => ({
      ...prev,
      [repo]: {
        status: 'loading',
        release: null,
        fetchedAt: null,
        fromCache: false,
      },
    }));

    const result = await fetchLatestRelease(repo, { bypassCache: true });
    setReleases((prev) => ({ ...prev, [repo]: result }));
    if (result.fetchedAt) {
      setLastSyncedAt(result.fetchedAt);
    }
  }, []);

  useEffect(() => {
    void loadAllReleases(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadAllReleases]);

  // Compute summary metrics from live GitHub release responses
  const summary = useMemo(() => {
    let liveCount = 0;
    let totalDownloads = 0;
    let loadingCount = 0;

    for (const app of APPS) {
      const state = releases[app.repo];
      if (!state || state.status === 'loading') {
        loadingCount++;
        continue;
      }
      if (state.status === 'ready' && state.release) {
        liveCount++;
        totalDownloads += state.release.asset?.downloadCount ?? state.release.totalDownloads;
      }
    }

    return {
      totalApps: APPS.length,
      liveCount,
      totalDownloads,
      isLoading: loadingCount > 0,
    };
  }, [releases]);

  // Category counts for filter buttons
  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      All: APPS.length,
      Games: 0,
      Finance: 0,
      Productivity: 0,
    };
    for (const app of APPS) {
      counts[app.category] = (counts[app.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  // Helper to extract valid epoch ms from a live GitHub release
  const getReleaseTimestamp = useCallback((state: AppReleaseState | undefined): number | null => {
    if (!state || state.status !== 'ready' || !state.release?.publishedAt) {
      return null;
    }
    const ts = Date.parse(state.release.publishedAt);
    return Number.isFinite(ts) ? ts : null;
  }, []);

  // Identify the single app with the newest published_at across all live releases
  const latestUpdatedRepo = useMemo(() => {
    let newestRepo: string | null = null;
    let newestTs = -Infinity;

    for (const app of APPS) {
      const ts = getReleaseTimestamp(releases[app.repo]);
      if (ts !== null && ts > newestTs) {
        newestTs = ts;
        newestRepo = app.repo;
      }
    }

    return newestRepo;
  }, [releases, getReleaseTimestamp]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPS.map((app, index) => ({ app, index }))
      .filter(({ app }) => {
        const matchesCategory =
          selectedCategory === 'All' || app.category === selectedCategory;
        if (!matchesCategory) return false;
        if (!q) return true;
        return (
          app.name.toLowerCase().includes(q) ||
          app.tagline.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q) ||
          app.repo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aTs = getReleaseTimestamp(releases[a.app.repo]);
        const bTs = getReleaseTimestamp(releases[b.app.repo]);

        if (aTs !== null && bTs !== null) {
          return bTs !== aTs ? bTs - aTs : a.index - b.index;
        }
        if (aTs !== null) return -1;
        if (bTs !== null) return 1;
        return a.index - b.index;
      })
      .map(({ app }) => app);
  }, [selectedCategory, searchQuery, releases, getReleaseTimestamp]);

  const handleOpenChangelog = useCallback((app: AppConfig, state: AppReleaseState) => {
    setActiveChangelog({ app, state });
  }, []);

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  // Show balanced 2-col grid for 4 apps, expanding to 3-col on wide screens as more apps are added
  const gridColsClass =
    APPS.length > 4
      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2';

  return (
    <div id="top" className="relative min-h-dvh bg-[#070b14] text-slate-100">
      {/* Ambient futuristic radial glows + subtle grid */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="bg-grid-subtle absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]" />
        <div className="ambient-orb-a absolute -top-44 -left-32 h-[30rem] w-[30rem] rounded-full bg-cyan-500/25 blur-[120px]" />
        <div className="ambient-orb-b absolute top-1/4 -right-36 h-[28rem] w-[28rem] rounded-full bg-sky-500/20 blur-[125px]" />
        <div className="ambient-orb-c absolute -bottom-44 left-1/3 h-[26rem] w-[26rem] rounded-full bg-blue-600/20 blur-[130px]" />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col">
        <Header
          isRefreshing={isRefreshing}
          onRefresh={() => {
            void loadAllReleases(true);
          }}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-12 sm:px-6 sm:pt-12 lg:px-8">
          {/* Hero Intro */}
          <section className="max-w-3xl">
            <div className="mb-3 inline-flex items-center rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-200 sm:hidden">
              Powered by GitHub Releases
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl sm:leading-[1.1]">
              Personal Android Apps,{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                Direct &amp; Verified
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:mt-4 sm:text-base">
              Download signed APKs straight from GitHub Releases with live version tracking,
              changelogs, and one-tap updates.
            </p>

            {/* Unboxed dynamic stats row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 sm:text-sm">
              <span className="font-mono tabular-nums text-slate-200">
                {summary.totalApps} <span className="font-sans text-slate-400">apps</span>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                {summary.isLoading ? '—' : summary.liveCount}{' '}
                <span className="font-sans text-slate-400">live releases</span>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                {summary.isLoading ? '—' : formatCount(summary.totalDownloads)}{' '}
                <span className="font-sans text-slate-400">downloads</span>
              </span>
              {lastSyncedAt && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-700">
                    ·
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-500">
                    {formatCacheAge(lastSyncedAt)}
                  </span>
                </>
              )}
            </div>
          </section>

          {/* Search & Category Filter Controls */}
          <section
            aria-label="Filter and search apps"
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            {/* Category filter pills */}
            <div
              role="tablist"
              aria-label="App categories"
              className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0"
            >
              {APP_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                const count = categoryCounts[category] ?? 0;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isActive
                        ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100 shadow-[0_0_20px_-6px_rgba(6,182,212,0.7)]'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-cyan-200/90' : 'text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search bar */}
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search apps..."
                aria-label="Search apps"
                className="min-h-[42px] w-full rounded-xl border border-white/10 bg-white/[0.05] pl-10 pr-9 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl transition-colors focus:border-cyan-400/50 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-cyan-400/30 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* App Cards Grid */}
          <section aria-label="Available apps" className="mt-6">
            {filteredApps.length > 0 ? (
              <div className={`grid gap-4 sm:gap-5 ${gridColsClass}`}>
                {filteredApps.map((app) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    isLatestUpdate={app.repo === latestUpdatedRepo}
                    state={
                      releases[app.repo] ?? {
                        status: 'loading',
                        release: null,
                        fetchedAt: null,
                        fromCache: false,
                      }
                    }
                    onOpenChangelog={handleOpenChangelog}
                    onRetry={(repo) => {
                      void handleRetryRepo(repo);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-14 text-center backdrop-blur-xl">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
                  <PackageSearch className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-lg font-semibold text-white">
                  No matching apps found
                </h2>
                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  Try another search keyword or switch back to all categories.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 hover:text-white cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          {/* Feedback & Rating Section */}
          <div className="mt-8 sm:mt-10">
            <FeedbackCard />
          </div>

          {/* Collapsible How to Update Safely Banner */}
          <div className="mt-5 sm:mt-6">
            <UpdateBanner />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/[0.08] bg-black/20">
          <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs leading-relaxed text-slate-400 sm:px-6 lg:px-8">
            <p>
              Built by Bhaskar Karmakar • All APKs are signed &amp; hosted directly via GitHub
              Releases.
            </p>
          </div>
        </footer>
      </div>

      {/* Release Notes / Changelog Modal */}
      {activeChangelog && (
        <ChangelogModal
          app={activeChangelog.app}
          state={activeChangelog.state}
          onClose={() => setActiveChangelog(null)}
        />
      )}
    </div>
  );
}
