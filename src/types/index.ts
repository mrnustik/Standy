// Posture types
export type PostureType = 'sitting' | 'standing';

// Theme types
export type ThemeMode = 'light' | 'dark' | 'system';

// Timer configuration
export interface TimerConfig {
  intervalMinutes: number;
  isActive: boolean;
}

// Posture history entry
export interface PostureHistoryEntry {
  id: string;
  posture: PostureType;
  timestamp: Date;
  duration: number; // in minutes
}

// App settings
export interface AppSettings {
  timerConfig: TimerConfig;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  trackHistory: boolean;
  themeMode: ThemeMode;
}

// Timer state
export interface TimerState {
  timeRemaining: number; // in seconds
  isRunning: boolean;
  isPaused: boolean;
}

// Notification types
export type NotificationType = 'switch-to-standing' | 'switch-to-sitting' | 'timer-paused' | 'timer-resumed';

export interface NotificationData {
  type: NotificationType;
  title: string;
  body: string;
  timestamp: Date;
}

// Local storage keys
export const STORAGE_KEYS = {
  SETTINGS: 'standy-settings',
  POSTURE_HISTORY: 'standy-posture-history',
  CURRENT_POSTURE: 'standy-current-posture',
  TIMER_STATE: 'standy-timer-state',
  THEME_MODE: 'standy-theme-mode',
} as const;

// Default values
export const DEFAULT_SETTINGS: AppSettings = {
  timerConfig: {
    intervalMinutes: 30,
    isActive: true,
  },
  notificationsEnabled: true,
  soundEnabled: true,
  trackHistory: true,
  themeMode: 'system',
};

export const DEFAULT_TIMER_STATE: TimerState = {
  timeRemaining: 1800, // 30 minutes in seconds
  isRunning: false,
  isPaused: false,
};