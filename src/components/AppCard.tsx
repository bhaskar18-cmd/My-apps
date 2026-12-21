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
  isLatestUpdate?: boolean;
  onOpenChangelog: (app: AppConfig, state: AppReleaseState) => void;
  onRetry: (repo: string) => void;
}

export function AppCard({
  app,
  state,
  isLatestUpdate = false,
  onOpenChangelog,
  onRetry,
}: AppCardProps) {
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
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-white/5 p-5 sm:p-6 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.065] ${
        isLatestUpdate
          ? 'border-cyan-400/25 shadow-[0_0_32px_-16px_rgba(6,182,212,0.5)]'
          : 'border-white/10'
      } ${theme.cardHoverBorder}`}
    >
      {/* Subtle accent corner light */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br opacity-75 blur-2xl transition-opacity duration-300 group-hover:opacity-100 ${theme.cardCornerGlow}`}
        aria-hidden="true"
      />

      {/* Top row: Icon + Name + Category on left, stacked Latest Update + Version pill on right */}
      <div className="relative z-10 flex items-start gap-3.5 sm:gap-4">
        <AppIconBadge icon={app.icon} accent={app.accent} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1 pt-0.5">
              <h2 className="truncate font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                {app.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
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

            {/* Right column: Latest Update badge stacked directly above version pill */}
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              {isLatestUpdate && isReady && (
                <div className="relative inline-flex items-center justify-center">
                  {/* Tiny translucent cyan orbiting sparks */}
                  <span className="latest-spark latest-spark-1" aria-hidden="true" />
                  <span className="latest-spark latest-spark-2" aria-hidden="true" />
                  <span className="latest-spark latest-spark-3" aria-hidden="true" />

                  {/* Rotating cyan conic-gradient border sweep pill */}
                  <div className="relative inline-flex overflow-hidden rounded-full bg-cyan-400/20 p-[1.5px] shadow-[0_0_16px_-3px_rgba(6,182,212,0.55)]">
                    <span className="latest-badge-border" aria-hidden="true" />
                    <span className="relative z-10 inline-flex items-center rounded-full bg-[#091222]/95 px-2.5 py-[3px] text-[10px] font-semibold tracking-wide text-cyan-200 whitespace-nowrap leading-none">
                      Latest Update
                    </span>
                  </div>
                </div>
              )}

              {isLoading ? (
                <div className="h-6 w-16 rounded-lg skeleton-shimmer shrink-0" />
              ) : isReady ? (
                <span
                  className={`relative shrink-0 inline-flex items-center overflow-hidden font-mono text-xs font-semibold tabular-nums tracking-tight whitespace-nowrap rounded-lg border border-cyan-400/20 bg-white/[0.045] px-2.5 py-1 ${theme.versionText}`}
                  title={`Release ${release.tagName} published ${formatExactDate(release.publishedAt)}`}
                >
                  {/* Liquid fluid wave clipped inside lower half behind version text */}
                  <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] overflow-hidden"
                    aria-hidden="true"
                  >
                    <svg
                      className="version-wave-track-a absolute bottom-0 left-0 text-cyan-400/25"
                      viewBox="0 0 200 24"
                      preserveAspectRatio="none"
                      fill="currentColor"
                    >
                      <path d="M0,12 C25,4 25,20 50,12 C75,4 75,20 100,12 C125,4 125,20 150,12 C175,4 175,20 200,12 L200,24 L0,24 Z" />
                    </svg>
                    <svg
                      className="version-wave-track-b absolute bottom-0 left-0 text-sky-300/18"
                      viewBox="0 0 200 24"
                      preserveAspectRatio="none"
                      fill="currentColor"
                    >
                      <path d="M0,14 C25,20 25,6 50,14 C75,20 75,6 100,14 C125,20 125,6 150,14 C175,20 175,6 200,14 L200,24 L0,24 Z" />
                    </svg>
                  </span>
                  <span className="relative z-10">{release.tagName}</span>
                </span>
              ) : isComingSoon ? (
                <span className="relative shrink-0 inline-flex items-center overflow-hidden rounded-lg border border-cyan-400/15 bg-slate-900/60 px-2.5 py-1 text-xs font-medium text-slate-200 whitespace-nowrap">
                  <span className="coming-soon-wave pointer-events-none" aria-hidden="true" />
                  <span className="relative z-10">Coming Soon</span>
                </span>
              ) : (
                <span className="shrink-0 text-xs font-medium text-slate-400 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1">
                  Unavailable
                </span>
              )}
            </div>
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
                className="group/dl relative inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl border border-cyan-400/45 bg-cyan-950/25 px-4 text-sm font-semibold text-white backdrop-blur-md shadow-[0_0_24px_-8px_rgba(6,182,212,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-200 hover:border-cyan-300/75 hover:shadow-[0_0_30px_-6px_rgba(56,189,248,0.75),inset_0_1px_0_rgba(255,255,255,0.28)] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]"
              >
                {/* Top frosted-glass specular rim */}
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent"
                  aria-hidden="true"
                />

                {/* Translucent cyan liquid wave fill in lower ~60% */}
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] overflow-hidden transition-transform duration-300 ease-out group-hover/dl:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <svg
                    className="dl-wave-track-b absolute bottom-0 left-0 text-cyan-500/38"
                    viewBox="0 0 240 40"
                    preserveAspectRatio="none"
                    fill="currentColor"
                  >
                    <path d="M0,14 C30,24 30,4 60,14 C90,24 90,4 120,14 C150,24 150,4 180,14 C210,24 210,4 240,14 L240,40 L0,40 Z" />
                  </svg>
                  <svg
                    className="dl-wave-track-a absolute bottom-0 left-0"
                    viewBox="0 0 240 40"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0,15 C30,5 30,25 60,15 C90,5 90,25 120,15 C150,5 150,25 180,15 C210,5 210,25 240,15 L240,40 L0,40 Z"
                      fill="rgba(34, 211, 238, 0.44)"
                    />
                    <path
                      d="M0,15 C30,5 30,25 60,15 C90,5 90,25 120,15 C150,5 150,25 180,15 C210,5 210,25 240,15"
                      fill="none"
                      stroke="rgba(207, 250, 254, 0.42)"
                      strokeWidth="1.2"
                    />
                  </svg>
                  {/* Subtle depth gradient at bottom edge */}
                  <span className="absolute inset-x-0 bottom-0 h-3.5 bg-gradient-to-t from-sky-500/35 to-transparent" />
                </span>

                {/* Rising micro-bubbles floating into the transparent upper glass */}
                <span className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  <span className="dl-bubble dl-bubble-1" />
                  <span className="dl-bubble dl-bubble-2" />
                  <span className="dl-bubble dl-bubble-3" />
                  <span className="dl-bubble dl-bubble-4" />
                  <span className="dl-bubble dl-bubble-5" />
                  <span className="dl-bubble dl-bubble-6" />
                  <span className="dl-bubble dl-bubble-7" />
                </span>

                {/* High-contrast icon & label centered above animation layers */}
                <Download
                  className="relative z-10 h-4 w-4 shrink-0 text-cyan-50 drop-shadow-[0_1px_4px_rgba(4,16,32,0.85)] transition-transform duration-200 group-hover/dl:translate-y-0.5"
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
                <span className="relative z-10 drop-shadow-[0_1px_4px_rgba(4,16,32,0.85)]">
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
