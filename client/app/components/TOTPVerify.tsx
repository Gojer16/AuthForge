'use client';

import { useState } from 'react';
import { totpApi } from '../services/api';

export const TOTPVerify = () => {
  const [code, setCode] = useState('');
  const [secret, setSecret] = useState('');
  const [window, setWindow] = useState(1);
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !secret) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await totpApi.verify(code, secret, window);
      setResult({
        valid: response.valid,
        message: response.message,
      });
    } catch (err: any) {
      setResult({
        valid: false,
        message: err.message || 'Verification failed',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h2 className="text-lg font-bold text-gray-900 mb-4">Verify TOTP Code</h2>
      
      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secret (Base32)
          </label>
          <input
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="JBSWY3DPEHPK3PXP"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            6-Digit Code
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            maxLength={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Time Window Tolerance
          </label>
          <select
            value={window}
            onChange={(e) => setWindow(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={0}>Current only (0)</option>
            <option value={1}>±1 step (default)</option>
            <option value={2}>±2 steps</option>
            <option value={3}>±3 steps</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Allows codes from previous/future time steps
          </p>
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !code || !secret}
          className="w-full py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Verifying...' : 'Verify Code'}
        </button>
      </form>
      
      {result && (
        <div className={`mt-4 p-4 rounded-md flex items-center gap-2 ${
          result.valid ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {result.valid ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <span className="font-medium">{result.message}</span>
        </div>
      )}
    </div>
  );
};