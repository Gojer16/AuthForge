import { useState } from 'react';
import { qrApi } from '../../services/api';
import { Camera, AlertTriangle, CheckCircle, RefreshCw, Copy, ExternalLink } from 'lucide-react';
import type { QRDecodeResponse } from '../../types';

export const QRScanner = () => {
  const [uriInput, setUriInput] = useState('');
  const [result, setResult] = useState<QRDecodeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Use demo code
  const useDemoCode = () => {
    const demoUri = 'otpauth://totp/DemoApp:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=DemoApp';
    setUriInput(demoUri);
    // Auto-decode after setting
    setTimeout(() => {
      decodeURI(demoUri);
    }, 100);
  };
  
  // Decode the URI
  const decodeURI = async (uri: string) => {
    if (!uri) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await qrApi.decode(uri);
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
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    decodeURI(uriInput);
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
                This tool shows why you should NEVER share QR codes or screenshots of your 2FA setup. 
                Anyone can extract your secret key from them!
              </p>
              <button
                onClick={() => setShowWarning(false)}
                className="text-sm text-red-600 underline hover:text-red-800"
              >
                I understand - show me how it works
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Decode QR Code Data
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paste provisioning URI here
            </label>
            <textarea
              value={uriInput}
              onChange={(e) => setUriInput(e.target.value)}
              placeholder="otpauth://totp/..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          </div>
          
          {/* Demo Button */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800 mb-2">
              <strong>New to this?</strong> Click below to use a demo code and see how it works:
            </p>
            <button
              type="button"
              onClick={useDemoCode}
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Use Demo Code
            </button>
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !uriInput}
            className="w-full py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Decoding...' : 'Decode & Show Secrets'}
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
                <span className="font-bold">Secret Key Extracted!</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {result.issuer && (
                  <div className="bg-white rounded p-3 border">
                    <span className="text-gray-500 block text-xs mb-1">Service (Issuer)</span>
                    <span className="font-medium text-gray-900">{result.issuer}</span>
                  </div>
                )}
                {result.account_name && (
                  <div className="bg-white rounded p-3 border">
                    <span className="text-gray-500 block text-xs mb-1">Account</span>
                    <span className="font-medium text-gray-900">{result.account_name}</span>
                  </div>
                )}
                {result.secret && (
                  <div className="bg-white rounded p-3 border md:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-500 block text-xs">Secret Key (DANGEROUS!)</span>
                      <button
                        onClick={() => copyToClipboard(result.secret || '')}
                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        {copied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <code className="block bg-red-50 border border-red-200 rounded p-2 font-mono text-red-700 break-all">
                      {result.secret}
                    </code>
                  </div>
                )}
                {result.algorithm && (
                  <div className="bg-white rounded p-3 border">
                    <span className="text-gray-500 block text-xs mb-1">Algorithm</span>
                    <span className="font-mono">{result.algorithm}</span>
                  </div>
                )}
                {result.digits && (
                  <div className="bg-white rounded p-3 border">
                    <span className="text-gray-500 block text-xs mb-1">Digits</span>
                    <span className="font-mono">{result.digits}</span>
                  </div>
                )}
              </div>
              
              <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4">
                <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Why This Is Dangerous
                </h4>
                <p className="text-sm text-red-700 mb-3">
                  With this secret key, anyone can generate the same 6-digit codes as your authenticator app. 
                  They don't need your password or phone - just this string of characters!
                </p>
                <div className="bg-white rounded p-3 text-sm">
                  <p className="font-semibold text-gray-700 mb-2">What attackers can do:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Generate valid 2FA codes for your account</li>
                    <li>Bypass your two-factor authentication</li>
                    <li>Access your account even if you change your password</li>
                  </ul>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm">
                <p className="text-yellow-800">
                  <strong>Remember:</strong> When setting up 2FA, sites show your QR code. 
                  Never take screenshots, never share them, and never let anyone see them!
                </p>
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
