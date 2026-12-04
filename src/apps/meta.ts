export type AppId = 'thispc' | 'about' | 'projects' | 'ai' | 'games' | 'terminal' | 'browser' | 'github' | 'resume' | 'contact' | 'sysinfo' | 'settings';

export interface AppMeta {
  id: AppId;
  title: string;
  /** Short label for desktop icons & mobile launcher. */
  label: string;
  description: string;
  size: [number, number];
  minSize: [number, number];
  keywords: string[];
}

export const APP_META: Record<AppId, AppMeta> = {
  thispc: { id: 'thispc', title: 'This PC', label: 'This PC', description: 'Professional overview — education, experience, specializations', size: [980, 640], minSize: [520, 360], keywords: ['file explorer', 'overview', 'education', 'experience', 'explorer'] },
  about: { id: 'about', title: 'About Me', label: 'About Me', description: 'Profile, skills, journey and engineering philosophy', size: [900, 650], minSize: [480, 380], keywords: ['profile', 'bio', 'skills', 'timeline', 'philosophy'] },
  projects: { id: 'projects', title: 'Projects', label: 'Projects', description: 'AI/ML, full-stack, backend and research projects', size: [1060, 690], minSize: [520, 380], keywords: ['portfolio', 'work', 'repositories'] },
  ai: { id: 'ai', title: 'Neelabh AI Studio', label: 'AI Studio', description: 'Chat with Neelabh AI — a custom assistant built on hosted LLMs', size: [1080, 720], minSize: [520, 420], keywords: ['chat', 'llm', 'gpt', 'assistant', 'groq', 'gemini', 'ai', 'neelabh ai'] },
  games: { id: 'games', title: 'Game Center', label: 'Game Center', description: 'Snake, 2048, Tic-Tac-Toe and Memory', size: [1060, 720], minSize: [480, 460], keywords: ['play', 'snake', '2048', 'tic tac toe', 'memory', 'arcade', 'fun'] },
  terminal: { id: 'terminal', title: 'Terminal', label: 'Terminal', description: 'Explore the portfolio from the command line', size: [780, 500], minSize: [400, 260], keywords: ['shell', 'console', 'cli', 'command'] },
  browser: { id: 'browser', title: 'Browser', label: 'Browser', description: 'Quick links to portfolio, GitHub, LinkedIn and email', size: [1000, 660], minSize: [480, 360], keywords: ['web', 'internet', 'links', 'edge'] },
  github: { id: 'github', title: 'GitHub', label: 'GitHub', description: 'Live GitHub profile, repositories and activity', size: [1000, 690], minSize: [480, 380], keywords: ['repos', 'code', 'open source', 'git'] },
  resume: { id: 'resume', title: 'Resume', label: 'Resume', description: 'View, download or print the resume', size: [880, 740], minSize: [440, 380], keywords: ['cv', 'pdf', 'download'] },
  contact: { id: 'contact', title: 'Contact', label: 'Contact', description: 'Send a message or find contact channels', size: [880, 620], minSize: [460, 400], keywords: ['email', 'message', 'linkedin', 'hire', 'mail'] },
  sysinfo: { id: 'sysinfo', title: 'System Information', label: 'System Info', description: 'Live information about this device and session', size: [680, 580], minSize: [400, 340], keywords: ['device', 'about', 'specs', 'fps', 'performance'] },
  settings: { id: 'settings', title: 'Settings', label: 'Settings', description: 'Personalize theme, accent, wallpaper and sound', size: [820, 580], minSize: [420, 360], keywords: ['personalize', 'theme', 'wallpaper', 'dark mode', 'light mode', 'accent'] },
};

export const DESKTOP_APPS: AppId[] = ['thispc', 'about', 'projects', 'ai', 'games', 'terminal', 'browser', 'github', 'resume', 'contact', 'sysinfo'];
export const PINNED_APPS: AppId[] = ['thispc', 'projects', 'ai', 'games', 'terminal', 'browser', 'github'];
export const START_APPS: AppId[] = ['thispc', 'about', 'projects', 'ai', 'games', 'terminal', 'browser', 'github', 'resume', 'contact', 'sysinfo', 'settings'];
