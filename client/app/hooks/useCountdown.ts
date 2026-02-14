'use client';

import { useState, useEffect, useCallback } from 'react';

interface UseCountdownReturn {
  remainingSeconds: number;
  progress: number;
  isExpiring: boolean;
}

export const useCountdown = (expiresAt: number, period: number = 30): UseCountdownReturn => {
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [progress, setProgress] = useState(100);
  
  const calculateTime = useCallback(() => {
    const now = Math.floor(Date.now() / 1000);
    const remaining = Math.max(0, expiresAt - now);
    const progressPercent = (remaining / period) * 100;
    
    setRemainingSeconds(remaining);
    setProgress(progressPercent);
  }, [expiresAt, period]);
  
  useEffect(() => {
    calculateTime();
    
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [calculateTime]);
  
  return {
    remainingSeconds,
    progress,
    isExpiring: remainingSeconds <= 5,
  };
};