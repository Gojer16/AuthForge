import { useState } from 'react';
import { qrApi } from '../../services/api';
import { Camera, Upload, AlertTriangle, CheckCircle } from 'lucide-react';
import type { QRDecodeResponse } from '../../types';

export const QRScanner = () => {
  const [uriInput, setUriInput] = useState('');
  const [result, setResult] = useState<QRDecodeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(true);
  
  const handleDecode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uriInput) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await qrApi.decode(uriInput);
      setResult(response.data);
    } catch (err: any) {
      setResult({
        success: false,
        message: err.response?.data?.detail || 'Failed to decode',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Security Warning */}
      {showWarning && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-bold text-red-800 mb-1">Security Warning!</h3>
              <p className="text-sm text-red-700 mb-2">
                This tool demonstrates why you should NEVER share your QR codes or 
                provisioning URIs. Anyone with this information can clone your 
                authenticator and generate valid codes.
              </p>
              <button
                onClick={() => setShowWarning(false)}
                className="text-sm text-red-600 underline hover:text-red-800"
              >
                I understand the risk
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Input Methods */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Decode QR / URI
        </h2>
        
        <form onSubmit={handleDecode} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Provisioning URI or QR Data
            </label>
            <textarea
              value={uriInput}
              onChange={(e) => setUriInput(e.target.value)}
              placeholder="otpauth://totp/Example:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
            />
            <p className="text-xs text-gray-500 mt-1">
              Paste the provisioning URI (starts with otpauth://) or base64 QR image data
            </p>
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !uriInput}
            className="w-full py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Decoding...' : 'Decode'}
          </button>
        </form>
      </div>
      
      {/* Results */}
      {result && (
        <div className={`rounded-lg p-6 ${
          result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {result.success ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle className="w-5 h-5" />
                <span className="font-bold">Successfully Decoded!</span>
              </div>
              
              <div className="space-y-2 text-sm">
                {result.issuer && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Issuer:</span>
                    <span className="font-mono font-medium">{result.issuer}</span>
                  </div>
                )}
                {result.account_name && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account:</span>
                    <span className="font-mono font-medium">{result.account_name}</span>
                  </div>
                )}
                {result.secret && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Secret:</span>
                    <span className="font-mono font-medium text-red-600">{result.secret}</span>
                  </div>
                )}
                {result.algorithm && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Algorithm:</span>
                    <span className="font-mono">{result.algorithm}</span>
                  </div>
                )}
                {result.digits && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Digits:</span>
                    <span className="font-mono">{result.digits}</span>
                  </div>
                )}
                {result.period && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Period:</span>
                    <span className="font-mono">{result.period}s</span>
                  </div>
                )}
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-800">
                <strong>Warning:</strong> This secret can now be used to generate 
                codes identical to the original authenticator. Never share QR codes!
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              <span>{result.message}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};