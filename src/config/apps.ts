export type AppCategory = 'Games' | 'Finance' | 'Productivity';

export type AppAccent = 'cyan' | 'emerald' | 'blue' | 'violet';

export type AppIconName =
  | 'Gamepad2'
  | 'Wallet'
  | 'PenTool'
  | 'ClipboardCheck'
  | 'Smartphone'
  | 'Sparkles'
  | 'Wrench'
  | 'BookOpen'
  | 'Camera'
  | 'Music'
  | 'Calculator'
  | 'ShieldCheck';

export interface AppConfig {
  /** Unique identifier used for React keys and cache entries */
  id: string;
  /** Display name shown on the app card */
  name: string;
  /** GitHub repository in "owner/repo" format */
  repo: string;
  /** Category used for filter pills */
  category: AppCategory;
  /** Short one-line description shown on the card */
  tagline: string;
  /** Accent color theme for the glowing icon badge and highlights */
  accent: AppAccent;
  /** Lucide icon name rendered inside the app badge */
  icon: AppIconName;
}

/**
 * Easy-to-edit App Hub configuration.
 * Add or remove entries here to update the website without touching any UI code.
 */
export const GITHUB_PROFILE_URL = 'https://github.com/bhaskar18-cmd';

export const APP_CATEGORIES: ReadonlyArray<'All' | AppCategory> = [
  'All',
  'Games',
  'Finance',
  'Productivity',
];

export const APPS: AppConfig[] = [
  {
    id: 'arcade-hub',
    name: '6-in-1 Arcade Hub',
    repo: 'bhaskar18-cmd/Cricket-game-',
    category: 'Games',
    tagline: 'Serverless PeerJS multiplayer: Hand Cricket, Sniper, Brick Word, Ludo & more.',
    accent: 'cyan',
    icon: 'Gamepad2',
  },
  {
    id: 'rupeepulse',
    name: 'RupeePulse',
    repo: 'bhaskar18-cmd/Expenses-',
    category: 'Finance',
    tagline: 'Offline-first expense tracker, cash denomination counter & daily spending alerts.',
    accent: 'emerald',
    icon: 'Wallet',
  },
  {
    id: 'studyboard',
    name: 'StudyBoard',
    repo: 'bhaskar18-cmd/Study-material-',
    category: 'Productivity',
    tagline: 'Real-time collaborative whiteboard with PDF uploads, voice/video & PeerJS sync.',
    accent: 'blue',
    icon: 'PenTool',
  },
  {
    id: 'tutor-track',
    name: 'Tutor Track',
    repo: 'bhaskar18-cmd/Tutor-Track',
    category: 'Productivity',
    tagline: 'QR attendance, fee tracking & WhatsApp reminders for tuition centers.',
    accent: 'violet',
    icon: 'ClipboardCheck',
  },
];
