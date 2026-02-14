'use client';

import { useState } from 'react';
import { totpApi } from '../services/api';

export const ClockSync = () => {
  const [codes, setCodes] = useState<string[]>(['', '']);
  const [secret, setSecret] = useState('');
  const [result, setResult] = useState<{
    drift_detected: boolean;
    offset_seconds: number;
    adjusted_window: number;
    message: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleAddCode = () => {
    if (codes.length < 5) {
      setCodes([...codes, '']);
    }
  };
  
  const handleRemoveCode = (index: number) => {
    if (codes.length > 2) {
      const newCodes = codes.filter((_, i) => i !== index);
      setCodes(newCodes);
    }
  };
  
  const handleCodeChange = (index: number, value: string) => {
    const newCodes = [...codes];
    newCodes[index] = value.replace(/\D/g, '').slice(0, 6);
    setCodes(newCodes);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (codes.some(c => c.length !== 6) || !secret) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await totpApi.syncClock(codes, secret);
      setResult(response);
    } catch (err: any) {
      setResult({
        drift_detected: false,
        offset_seconds: 0,
        adjusted_window: 1,
        message: err.message || 'Sync failed',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="font-bold text-blue-800 mb-1">Mini Project #5</h3>
            <p className="text-sm text-blue-700">
              Detect if a user's device clock is desynchronized. This is how banking 
              systems handle time drift - by requesting multiple consecutive codes 
              to calculate the offset.
            </p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 space-y-4">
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Consecutive Codes (minimum 2)
          </label>
          <div className="space-y-2">
            {codes.map((code, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  placeholder={`Code ${index + 1}`}
                  maxLength={6}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-xl tracking-widest"
                />
                {codes.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCode(index)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {codes.length < 5 && (
            <button
              type="button"
              onClick={handleAddCode}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + Add another code
            </button>
          )}
        </div>
        
        <button
          type="submit"
          disabled={isLoading || codes.some(c => c.length !== 6) || !secret}
          className="w-full py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
            'Detect Clock Drift'
          )}
        </button>
      </form>
      
      {result && (
        <div className={`rounded-lg p-6 ${
          result.drift_detected 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-start gap-3">
            {result.drift_detected ? (
              <svg className="w-6 h-6 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            <div>
              <h3 className={`font-bold ${
                result.drift_detected ? 'text-red-800' : 'text-green-800'
              }`}>
                {result.drift_detected ? 'Clock Drift Detected!' : 'Clock is Synchronized'}
              </h3>
              <div className="mt-2 space-y-1 text-sm">
                <p className={result.drift_detected ? 'text-red-700' : 'text-green-700'}>
                  <strong>Time Offset:</strong> {result.offset_seconds > 0 ? '+' : ''}
                  {result.offset_seconds} seconds
                </p>
                <p className={result.drift_detected ? 'text-red-700' : 'text-green-700'}>
                  <strong>Adjusted Window:</strong> ±{result.adjusted_window} steps
                </p>
                <p className="text-gray-600 mt-2">{result.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};