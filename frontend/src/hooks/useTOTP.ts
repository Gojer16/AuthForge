import { useState, useEffect, useCallback } from 'react';
import { totpApi } from '../services/api';
import type { TOTPGenerateResponse } from '../types';

interface UseTOTPReturn {
  code: string | null;
  remainingSeconds: number;
  expiresAt: number;
  period: number;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useTOTP = (secret: string): UseTOTPReturn => {
  const [data, setData] = useState<TOTPGenerateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fetchCode = useCallback(async () => {
    if (!secret) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await totpApi.generate(secret);
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate code');
    } finally {
      setIsLoading(false);
    }
  }, [secret]);
  
  useEffect(() => {
    fetchCode();
  }, [fetchCode]);
  
  // Auto-refresh when code expires
  useEffect(() => {
    if (!data) return;
    
    const checkExpiry = () => {
      const now = Math.floor(Date.now() / 1000);
      if (now >= data.expires_at) {
        fetchCode();
      }
    };
    
    const interval = setInterval(checkExpiry, 1000);
    return () => clearInterval(interval);
  }, [data, fetchCode]);
  
  return {
    code: data?.code || null,
    remainingSeconds: data?.remaining_seconds || 0,
    expiresAt: data?.expires_at || 0,
    period: data?.period || 30,
    isLoading,
    error,
    refresh: fetchCode,
  };
};