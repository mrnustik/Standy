import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
  STORAGE_KEYS
} from '../types';
import type { 
  PostureType, 
  PostureHistoryEntry, 
  AppSettings 
} from '../types';

interface UsePostureReturn {
  currentPosture: PostureType;
  postureHistory: PostureHistoryEntry[];
  switchPosture: () => void;
  setPosture: (posture: PostureType) => void;
  addHistoryEntry: (posture: PostureType, duration: number) => void;
  clearHistory: () => void;
  getTotalTimeInPosture: (posture: PostureType, timeframe?: 'today' | 'week' | 'month') => number;
  getPostureStats: () => {
    totalSitting: number;
    totalStanding: number;
    switchCount: number;
    averageSessionLength: number;
  };
}

/**
 * Custom hook for managing posture state and history
 */
export function usePosture(settings: AppSettings): UsePostureReturn {
  const [currentPosture, setCurrentPosture] = useLocalStorage<PostureType>(
    STORAGE_KEYS.CURRENT_POSTURE,
    'sitting'
  );

  const [postureHistory, setPostureHistory] = useLocalStorage<PostureHistoryEntry[]>(
    STORAGE_KEYS.POSTURE_HISTORY,
    []
  );

  const switchPosture = useCallback(() => {
    const newPosture: PostureType = currentPosture === 'sitting' ? 'standing' : 'sitting';
    setCurrentPosture(newPosture);
  }, [currentPosture, setCurrentPosture]);

  const setPosture = useCallback((posture: PostureType) => {
    setCurrentPosture(posture);
  }, [setCurrentPosture]);

  const addHistoryEntry = useCallback((posture: PostureType, duration: number) => {
    if (!settings.trackHistory) return;

    const newEntry: PostureHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      posture,
      timestamp: new Date(),
      duration,
    };

    setPostureHistory(prev => [newEntry, ...prev].slice(0, 1000)); // Keep only last 1000 entries
  }, [settings.trackHistory, setPostureHistory]);

  const clearHistory = useCallback(() => {
    setPostureHistory([]);
  }, [setPostureHistory]);

  const getTotalTimeInPosture = useCallback((
    posture: PostureType, 
    timeframe: 'today' | 'week' | 'month' = 'today'
  ): number => {
    const now = new Date();
    let startDate: Date;

    switch (timeframe) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    return postureHistory
      .filter(entry => 
        entry.posture === posture && 
        new Date(entry.timestamp) >= startDate
      )
      .reduce((total, entry) => total + entry.duration, 0);
  }, [postureHistory]);

  const getPostureStats = useCallback(() => {
    const totalSitting = postureHistory
      .filter(entry => entry.posture === 'sitting')
      .reduce((total, entry) => total + entry.duration, 0);

    const totalStanding = postureHistory
      .filter(entry => entry.posture === 'standing')
      .reduce((total, entry) => total + entry.duration, 0);

    const switchCount = postureHistory.length;

    const averageSessionLength = switchCount > 0 
      ? (totalSitting + totalStanding) / switchCount 
      : 0;

    return {
      totalSitting,
      totalStanding,
      switchCount,
      averageSessionLength,
    };
  }, [postureHistory]);

  return useMemo(() => ({
    currentPosture,
    postureHistory,
    switchPosture,
    setPosture,
    addHistoryEntry,
    clearHistory,
    getTotalTimeInPosture,
    getPostureStats,
  }), [
    currentPosture,
    postureHistory,
    switchPosture,
    setPosture,
    addHistoryEntry,
    clearHistory,
    getTotalTimeInPosture,
    getPostureStats,
  ]);
}