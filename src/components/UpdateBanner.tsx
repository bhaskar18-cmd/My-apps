import { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';

export function UpdateBanner() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      aria-label="How to update safely"
      className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-white/[0.04] backdrop-blur-xl transition-colors hover:border-cyan-400/30"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="update-safely-content"
        className="flex min-h-[54px] w-full items-center justify-between gap-4 px-4 py-3.5 sm:px-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/12 text-cyan-300">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-white">How to Update Safely</h2>
            {!isOpen && (
              <p className="truncate text-xs text-slate-400">
                In-place Android updates keep your saved data intact.
              </p>
            )}
          </div>
        </div>

        <ChevronDown
          className={`h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-cyan-300' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="update-safely-content"
          className="border-t border-white/[0.08] px-4 py-4 sm:px-5 text-sm leading-relaxed text-slate-300"
        >
          <p>
            Download the latest APK and tap it to install. Android will update in place without
            erasing your saved data.
          </p>
          <div className="mt-3 grid gap-2 text-xs text-slate-400 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
              <span className="font-semibold text-slate-200">1. Tap Download APK</span>
              <p className="mt-0.5">Files come straight from GitHub Releases.</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
              <span className="font-semibold text-slate-200">2. Open the file</span>
              <p className="mt-0.5">Allow installs from your browser once if prompted.</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
              <span className="font-semibold text-slate-200">3. Choose Update</span>
              <p className="mt-0.5">Signed with the same key — zero data loss.</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
