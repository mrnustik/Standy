import { useEffect, useCallback, useRef, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
  STORAGE_KEYS, 
  DEFAULT_TIMER_STATE
} from '../types';
import type { 
  TimerState, 
  TimerConfig, 
  PostureType,
  NotificationType 
} from '../types';

interface UseTimerReturn {
  timeRemaining: number;
  isRunning: boolean;
  isPaused: boolean;
  progress: number; // 0-100 percentage
  formattedTime: string;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
  addTime: (minutes: number) => void;
}

interface UseTimerProps {
  config: TimerConfig;
  onTimerComplete: (currentPosture: PostureType) => void;
  onNotification: (type: NotificationType, title: string, body: string) => void;
}

/**
 * Custom hook for managing timer functionality
 */
export function useTimer({ config, onTimerComplete, onNotification }: UseTimerProps): UseTimerReturn {
  const [timerState, setTimerState] = useLocalStorage<TimerState>(
    STORAGE_KEYS.TIMER_STATE,
    DEFAULT_TIMER_STATE
  );

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number>(0);

  // Calculate initial time remaining based on config
  const initialTimeRemaining = config.intervalMinutes * 60;

  // Format time as MM:SS
  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  // Calculate progress percentage
  const progress = useMemo(() => {
    if (initialTimeRemaining === 0) return 100;
    return Math.max(0, Math.min(100, ((initialTimeRemaining - timerState.timeRemaining) / initialTimeRemaining) * 100));
  }, [timerState.timeRemaining, initialTimeRemaining]);

  // Start timer
  const start = useCallback(() => {
    if (timerState.isRunning) return;

    const newTimeRemaining = timerState.isPaused ? timerState.timeRemaining : initialTimeRemaining;
    
    setTimerState({
      timeRemaining: newTimeRemaining,
      isRunning: true,
      isPaused: false,
    });

    startTimeRef.current = Date.now();
    pausedTimeRef.current = 0;

    onNotification('timer-resumed', 'Timer Started', `Timer set for ${config.intervalMinutes} minutes`);
  }, [timerState.isRunning, timerState.isPaused, timerState.timeRemaining, initialTimeRemaining, config.intervalMinutes, onNotification]);

  // Pause timer
  const pause = useCallback(() => {
    if (!timerState.isRunning || timerState.isPaused) return;

    setTimerState(prev => ({
      ...prev,
      isRunning: false,
      isPaused: true,
    }));

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    onNotification('timer-paused', 'Timer Paused', 'Take your time!');
  }, [timerState.isRunning, timerState.isPaused, onNotification]);

  // Resume timer
  const resume = useCallback(() => {
    if (!timerState.isPaused) return;

    setTimerState(prev => ({
      ...prev,
      isRunning: true,
      isPaused: false,
    }));

    startTimeRef.current = Date.now();
    onNotification('timer-resumed', 'Timer Resumed', 'Back to tracking your posture!');
  }, [timerState.isPaused, onNotification]);

  // Stop timer
  const stop = useCallback(() => {
    setTimerState({
      timeRemaining: initialTimeRemaining,
      isRunning: false,
      isPaused: false,
    });

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    startTimeRef.current = null;
    pausedTimeRef.current = 0;
  }, [initialTimeRemaining]);

  // Reset timer
  const reset = useCallback(() => {
    stop();
    setTimerState({
      timeRemaining: initialTimeRemaining,
      isRunning: false,
      isPaused: false,
    });
  }, [stop, initialTimeRemaining]);

  // Add time to current timer
  const addTime = useCallback((minutes: number) => {
    const secondsToAdd = minutes * 60;
    setTimerState(prev => ({
      ...prev,
      timeRemaining: Math.max(0, prev.timeRemaining + secondsToAdd),
    }));
  }, []);

  // Timer countdown effect
  useEffect(() => {
    if (timerState.isRunning && !timerState.isPaused && config.isActive) {
      intervalRef.current = setInterval(() => {
        setTimerState(prev => {
          const newTimeRemaining = prev.timeRemaining - 1;
          
          if (newTimeRemaining <= 0) {
            // Timer completed
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            
            // Reset timer for next cycle
            const resetState = {
              timeRemaining: initialTimeRemaining,
              isRunning: false,
              isPaused: false,
            };
            
            // Trigger completion callback
            setTimeout(() => {
              onTimerComplete('sitting'); // This will be updated by the parent component
            }, 0);
            
            return resetState;
          }
          
          return {
            ...prev,
            timeRemaining: newTimeRemaining,
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState.isRunning, timerState.isPaused, config.isActive, initialTimeRemaining, onTimerComplete]);

  // Update timer when config changes
  useEffect(() => {
    if (!timerState.isRunning && !timerState.isPaused) {
      setTimerState(prev => ({
        ...prev,
        timeRemaining: initialTimeRemaining,
      }));
    }
  }, [config.intervalMinutes, timerState.isRunning, timerState.isPaused, initialTimeRemaining]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return useMemo(() => ({
    timeRemaining: timerState.timeRemaining,
    isRunning: timerState.isRunning,
    isPaused: timerState.isPaused,
    progress,
    formattedTime: formatTime(timerState.timeRemaining),
    start,
    pause,
    resume,
    stop,
    reset,
    addTime,
  }), [
    timerState.timeRemaining,
    timerState.isRunning,
    timerState.isPaused,
    progress,
    formatTime,
    start,
    pause,
    resume,
    stop,
    reset,
    addTime,
  ]);
}