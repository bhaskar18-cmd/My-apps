import {
  ArrowUpRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import type { AppConfig } from '../config/apps';
import type { AppReleaseState } from '../types/release';
import {
  formatCount,
  formatExactDate,
  formatRelativeDate,
  getRepoUrl,
} from '../utils/github';
import { ACCENT_THEMES, AppIconBadge } from './AppIcon';

interface AppCardProps {
  app: AppConfig;
  state: AppReleaseState;
  onOpenChangelog: (app: AppConfig, state: AppReleaseState) => void;
  onRetry: (repo: string) => void;
}

export function AppCard({ app, state, onOpenChangelog, onRetry }: AppCardProps) {
  const theme = ACCENT_THEMES[app.accent];
  const repoUrl = getRepoUrl(app.repo);
  const { status, release } = state;

  const isLoading = status === 'loading';
  const isReady = status === 'ready' && release !== null;
  const hasDownloadAsset = isReady && release.asset !== null;
  const isComingSoon = status === 'no-release';
  const isUnavailable = status === 'rate-limited' || status === 'error';

  return (
    <article
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.065] ${theme.cardHoverBorder}`}
    >
      {/* Subtle accent corner light */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-opacity duration-300 group-hover:opacity-100 ${theme.cardCornerGlow}`}
        aria-hidden="true"
      />

      {/* Top row: Icon + Name + Category + Version */}
      <div className="relative z-10 flex items-start gap-4">
        <AppIconBadge icon={app.icon} accent={app.accent} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                {app.name}
              </h2>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-slate-300">{app.category}</span>
                {isReady && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <time
                      dateTime={release.publishedAt}
                      title={formatExactDate(release.publishedAt)}
                      className="inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      {formatRelativeDate(release.publishedAt)}
                    </time>
                  </>
                )}
              </div>
            </div>

            {/* Version or status label */}
            {isLoading ? (
              <div className="h-6 w-16 rounded-full skeleton-shimmer shrink-0" />
            ) : isReady ? (
              <span
                className={`shrink-0 font-mono text-xs font-semibold tabular-nums tracking-tight whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 ${theme.versionText}`}
                title={`Release ${release.tagName} published ${formatExactDate(release.publishedAt)}`}
              >
                {release.tagName}
              </span>
            ) : (
              <span className="shrink-0 text-xs font-medium text-slate-400 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1">
                {isComingSoon ? 'Coming Soon' : 'Unavailable'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tagline */}
      <p className="relative z-10 mt-4 text-sm leading-relaxed text-slate-300/95">
        {app.tagline}
      </p>

      {/* Release Stats / Fallback Notice */}
      <div className="relative z-10 mt-5 border-t border-white/[0.08] pt-4">
        {isLoading && (
          <div className="flex items-center justify-between gap-4">
            <div className="h-4 w-28 rounded skeleton-shimmer" />
            <div className="h-4 w-24 rounded skeleton-shimmer" />
          </div>
        )}

        {isReady && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono tabular-nums">
              {hasDownloadAsset && release.asset ? (
                <>
                  <span
                    className="inline-flex items-center gap-1.5 text-slate-200"
                    title={`File: ${release.asset.name}`}
                  >
                    <HardDrive className="h-3.5 w-3.5 text-cyan-300/80" aria-hidden="true" />
                    {release.asset.sizeFormatted}
                    <span className="text-slate-500">{release.asset.extension}</span>
                  </span>

                  <span
                    className="inline-flex items-center gap-1.5 text-slate-200"
                    title="Downloads for latest release"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-300/80" aria-hidden="true" />
                    {formatCount(release.asset.downloadCount)}
                    <span className="font-sans text-slate-400">
                      {release.asset.downloadCount === 1 ? 'download' : 'downloads'}
                    </span>
                  </span>
                </>
              ) : (
                <span className="font-sans text-slate-400">
                  Release published — no APK asset attached yet
                </span>
              )}
            </div>

            <span
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400"
              title={`Published on ${formatExactDate(release.publishedAt)}`}
            >
              <Clock className="h-3 w-3 text-slate-500" aria-hidden="true" />
              {formatExactDate(release.publishedAt)}
            </span>
          </div>
        )}

        {isComingSoon && (
          <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>No release yet — first Android build coming soon.</span>
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Source
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {isUnavailable && (
          <div className="flex items-center justify-between gap-3 text-xs text-amber-200/85">
            <span className="truncate">
              {state.message || 'Unable to load latest release.'}
            </span>
            <button
              type="button"
              onClick={() => onRetry(app.repo)}
              className="inline-flex items-center gap-1 font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Action Row */}
        <div className="mt-4 flex items-center gap-2.5">
          {isLoading ? (
            <>
              <div className="h-11 flex-1 rounded-xl skeleton-shimmer" />
              <div className="h-11 w-28 rounded-xl skeleton-shimmer" />
            </>
          ) : hasDownloadAsset && release.asset ? (
            <>
              <a
                href={release.asset.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] ${theme.ctaButton}`}
              >
                <Download className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                <span>
                  {release.asset.extension === 'APK' ? 'Download APK' : 'Download ZIP'}
                </span>
              </a>

              <button
                type="button"
                onClick={() => onOpenChangelog(app, state)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-3.5 text-sm font-medium text-slate-200 transition-all duration-150 hover:border-white/25 hover:bg-white/[0.11] hover:text-white active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <FileText className="h-4 w-4 text-cyan-300/85" aria-hidden="true" />
                <span>What&apos;s New</span>
              </button>
            </>
          ) : isReady ? (
            <>
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-4 text-sm font-semibold text-cyan-200 transition-all duration-150 hover:bg-cyan-500/25 hover:text-white active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>View Release</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenChangelog(app, state)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-3.5 text-sm font-medium text-slate-200 transition-all duration-150 hover:border-white/25 hover:bg-white/[0.11] hover:text-white active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <FileText className="h-4 w-4 text-cyan-300/85" aria-hidden="true" />
                <span>What&apos;s New</span>
              </button>
            </>
          ) : (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-sm font-medium text-slate-200 transition-all duration-150 hover:border-cyan-400/35 hover:bg-white/10 hover:text-white active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>View Repository</span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Subtle note if stale cache fallback is active */}
      {state.staleFallback && (
        <p className="relative z-10 mt-2.5 text-[11px] text-amber-200/75">
          {state.message}
        </p>
      )}
    </article>
  );
}
