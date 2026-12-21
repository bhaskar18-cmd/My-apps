import {
  BookOpen,
  Calculator,
  Camera,
  ClipboardCheck,
  Gamepad2,
  Music,
  PenTool,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { AppAccent, AppIconName } from '../config/apps';

const ICON_MAP: Record<AppIconName, LucideIcon> = {
  Gamepad2,
  Wallet,
  PenTool,
  ClipboardCheck,
  Smartphone,
  Sparkles,
  Wrench,
  BookOpen,
  Camera,
  Music,
  Calculator,
  ShieldCheck,
};

export interface AccentTheme {
  iconBox: string;
  iconColor: string;
  iconGlow: string;
  cardHoverBorder: string;
  cardCornerGlow: string;
  versionText: string;
  ctaButton: string;
}

export const ACCENT_THEMES: Record<AppAccent, AccentTheme> = {
  cyan: {
    iconBox: 'bg-cyan-500/15 border-cyan-400/30',
    iconColor: 'text-cyan-300',
    iconGlow: 'shadow-[0_0_24px_-4px_rgba(6,182,212,0.55)]',
    cardHoverBorder: 'hover:border-cyan-400/35',
    cardCornerGlow: 'from-cyan-500/12 via-sky-500/5 to-transparent',
    versionText: 'text-cyan-300',
    ctaButton:
      'bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 shadow-[0_0_24px_-6px_rgba(6,182,212,0.75)] hover:shadow-[0_0_30px_-4px_rgba(56,189,248,0.85)]',
  },
  emerald: {
    iconBox: 'bg-emerald-500/15 border-emerald-400/30',
    iconColor: 'text-emerald-300',
    iconGlow: 'shadow-[0_0_24px_-4px_rgba(16,185,129,0.5)]',
    cardHoverBorder: 'hover:border-emerald-400/35',
    cardCornerGlow: 'from-emerald-500/12 via-cyan-500/5 to-transparent',
    versionText: 'text-emerald-300',
    ctaButton:
      'bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 shadow-[0_0_24px_-6px_rgba(6,182,212,0.75)] hover:shadow-[0_0_30px_-4px_rgba(56,189,248,0.85)]',
  },
  blue: {
    iconBox: 'bg-blue-500/15 border-blue-400/30',
    iconColor: 'text-blue-300',
    iconGlow: 'shadow-[0_0_24px_-4px_rgba(59,130,246,0.55)]',
    cardHoverBorder: 'hover:border-blue-400/35',
    cardCornerGlow: 'from-blue-500/14 via-sky-500/5 to-transparent',
    versionText: 'text-sky-300',
    ctaButton:
      'bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 shadow-[0_0_24px_-6px_rgba(6,182,212,0.75)] hover:shadow-[0_0_30px_-4px_rgba(56,189,248,0.85)]',
  },
  violet: {
    iconBox: 'bg-violet-500/15 border-violet-400/30',
    iconColor: 'text-violet-300',
    iconGlow: 'shadow-[0_0_24px_-4px_rgba(139,92,246,0.5)]',
    cardHoverBorder: 'hover:border-violet-400/35',
    cardCornerGlow: 'from-violet-500/12 via-blue-500/5 to-transparent',
    versionText: 'text-violet-300',
    ctaButton:
      'bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 shadow-[0_0_24px_-6px_rgba(6,182,212,0.75)] hover:shadow-[0_0_30px_-4px_rgba(56,189,248,0.85)]',
  },
};

interface AppIconBadgeProps {
  icon: AppIconName;
  accent: AppAccent;
  size?: 'md' | 'lg';
}

export function AppIconBadge({ icon, accent, size = 'md' }: AppIconBadgeProps) {
  const Icon = ICON_MAP[icon] ?? Smartphone;
  const theme = ACCENT_THEMES[accent];
  const dims = size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-13 w-13 rounded-2xl';
  const iconSize = size === 'lg' ? 'h-7 w-7' : 'h-6 w-6';

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center border ${dims} ${theme.iconBox} ${theme.iconGlow} transition-transform duration-200 group-hover:scale-105`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/15 to-transparent pointer-events-none" />
      <Icon className={`relative z-10 ${iconSize} ${theme.iconColor}`} strokeWidth={1.85} />
    </div>
  );
}
