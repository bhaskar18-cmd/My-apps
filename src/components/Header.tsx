import { ArrowUpRight, Layers, RefreshCw } from 'lucide-react';
import { GITHUB_PROFILE_URL } from '../config/apps';

interface HeaderProps {
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function Header({ isRefreshing, onRefresh }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_-6px_rgba(6,182,212,0.7)]">
            <Layers className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate font-display text-base font-semibold tracking-tight text-white sm:text-lg whitespace-nowrap">
              Bhaskar&apos;s App Hub
            </span>
            <span className="hidden sm:inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200/95">
              Powered by GitHub Releases
            </span>
          </div>
        </a>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh release data from GitHub"
            title="Bypass 15-min cache and fetch latest releases"
            className="inline-flex min-h-[40px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200 transition-all duration-150 hover:border-cyan-400/35 hover:bg-white/10 hover:text-white active:scale-[0.97] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-cyan-300 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{isRefreshing ? 'Refreshing' : 'Refresh'}</span>
          </button>

          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Bhaskar's GitHub profile"
            className="inline-flex min-h-[40px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200 transition-all duration-150 hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
