import { useEffect, type ReactNode } from 'react';
import { Calendar, Download, ExternalLink, HardDrive, X } from 'lucide-react';
import type { AppConfig } from '../config/apps';
import type { AppReleaseState } from '../types/release';
import { formatCount, formatExactDate, formatRelativeDate } from '../utils/github';
import { ACCENT_THEMES, AppIconBadge } from './AppIcon';

interface ChangelogModalProps {
  app: AppConfig;
  state: AppReleaseState;
  onClose: () => void;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Safely render inline Markdown tokens (bold, italic, inline code, links)
 * strictly as React nodes with zero HTML injection.
 */
function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\([^)\s]+\)|\*[^*\n]+\*)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key}
          className="rounded-md border border-white/10 bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.82em] text-cyan-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      parts.push(
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (linkMatch && isSafeHttpUrl(linkMatch[2])) {
        parts.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-2 hover:text-cyan-200"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Safely parse GitHub Release Notes markdown into clean React JSX elements.
 */
function renderReleaseMarkdown(body: string): ReactNode {
  const normalized = body.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return (
      <p className="text-sm text-slate-400">
        No detailed release notes were included for this version.
      </p>
    );
  }

  const lines = normalized.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl border border-white/10 bg-black/35 p-3.5 font-mono text-xs leading-relaxed text-slate-200"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^([-*_]){3,}$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="border-white/10" />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const headingClass =
        level === 1
          ? 'text-base font-semibold text-white pt-1'
          : level === 2
          ? 'text-[15px] font-semibold text-cyan-200 pt-1'
          : 'text-sm font-semibold text-slate-100';
      blocks.push(
        <h3 key={`h-${i}`} className={headingClass}>
          {renderInlineMarkdown(content, `h-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="rounded-xl border border-cyan-400/20 bg-cyan-500/5 px-4 py-2.5 text-sm text-slate-300"
        >
          {renderInlineMarkdown(quoteLines.join(' '), `q-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="space-y-1.5 pl-1 text-sm text-slate-200/95">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80"
                aria-hidden="true"
              />
              <span>{renderInlineMarkdown(item, `ul-${i}-${idx}`)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="list-decimal space-y-1.5 pl-5 text-sm text-slate-200/95 marker:text-cyan-300/80 marker:font-mono"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (group consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed text-slate-300">
        {renderInlineMarkdown(paraLines.join(' '), `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-3.5">{blocks}</div>;
}

export function ChangelogModal({ app, state, onClose }: ChangelogModalProps) {
  const release = state.release;
  const theme = ACCENT_THEMES[app.accent];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!release) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close release notes"
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-black/70 backdrop-blur-sm cursor-default"
      />

      {/* Bottom sheet on mobile, centered frosted glass modal on desktop */}
      <div className="animate-sheet-up relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0b1222]/95 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:rounded-3xl">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <AppIconBadge icon={app.icon} accent={app.accent} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="changelog-modal-title"
                  className="truncate font-display text-lg font-semibold text-white"
                >
                  {app.name}
                </h2>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 ${theme.versionText}`}
                >
                  {release.tagName}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  {formatExactDate(release.publishedAt)} ({formatRelativeDate(release.publishedAt)})
                </span>
                {release.asset && (
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-300">
                    <HardDrive className="h-3.5 w-3.5 text-cyan-300/80" aria-hidden="true" />
                    {release.asset.sizeFormatted} · {formatCount(release.asset.downloadCount)} dl
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Release Notes */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              What&apos;s New
            </span>
            {release.releaseName && release.releaseName !== release.tagName && (
              <span className="truncate text-xs text-slate-400">{release.releaseName}</span>
            )}
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5">
            {renderReleaseMarkdown(release.body)}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 bg-black/20 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-4">
          {release.asset ? (
            <a
              href={release.asset.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${theme.ctaButton}`}
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
              <span>
                Download {release.asset.extension} ({release.asset.sizeFormatted})
              </span>
            </a>
          ) : null}

          <a
            href={release.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-4 text-sm font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>GitHub Release</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
