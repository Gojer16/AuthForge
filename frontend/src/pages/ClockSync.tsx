import { useState } from 'react';
import { totpApi } from '../services/api';
import { Clock, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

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
      setResult(response.data);
    } catch (err: any) {
      setResult({
        drift_detected: false,
        offset_seconds: 0,
        adjusted_window: 1,
        message: err.response?.data?.detail || 'Sync failed',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Clock Sync Detector</h1>
      
      <div className="bg-blue-50 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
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
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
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
              <RefreshCw className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Detect Clock Drift'
          )}
        </button>
      </form>
      
      {result && (
        <div className={`mt-4 rounded-lg p-6 ${
          result.drift_detected 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-start gap-3">
            {result.drift_detected ? (
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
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