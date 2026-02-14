import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuthStore } from '../hooks/useAuth';
import { QRCodeSVG } from 'qrcode.react';
import { Shield, ShieldCheck, ShieldOff, Copy, Check, AlertCircle } from 'lucide-react';

export const Profile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [setupData, setSetupData] = useState<{
    secret: string;
    qr_code_url: string;
    provisioning_uri: string;
    manual_entry_key: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const navigate = useNavigate();
  const { user, isAuthenticated, setUser } = useAuthStore();
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);
  
  const handleSetup2FA = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await authApi.setup2FA();
      setSetupData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to setup 2FA');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleVerify2FA = async () => {
    if (!setupData || !verifyCode) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.verify2FA(verifyCode, setupData.secret);
      const userResponse = await authApi.getMe();
      setUser(userResponse.data);
      setSetupData(null);
      setVerifyCode('');
      setSuccess('2FA enabled successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid code');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDisable2FA = async () => {
    if (!disableCode) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await authApi.disable2FA(disableCode);
      const userResponse = await authApi.getMe();
      setUser(userResponse.data);
      setDisableCode('');
      setSuccess('2FA disabled successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid code');
    } finally {
      setIsLoading(false);
    }
  };
  
  const copySecret = () => {
    if (setupData) {
      navigator.clipboard.writeText(setupData.manual_entry_key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      
      {/* User Info */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-blue-600">
              {user.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{user.username}</h2>
            <p className="text-gray-600">{user.email}</p>
            <div className="flex items-center gap-2 mt-1">
              {user.is_2fa_enabled ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">2FA Enabled</span>
                </>
              ) : (
                <>
                  <ShieldOff className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">2FA Not Enabled</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {success && (
        <div className="flex items-center gap-2 p-4 bg-green-50 text-green-700 rounded-lg">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}
      
      {/* 2FA Setup */}
      {!user.is_2fa_enabled && !setupData && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">Enable Two-Factor Authentication</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Add an extra layer of security to your account by enabling 2FA.
            You'll need an authenticator app like Google Authenticator.
          </p>
          <button
            onClick={handleSetup2FA}
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Setting up...' : 'Setup 2FA'}
          </button>
        </div>
      )}
      
      {/* QR Code Display */}
      {setupData && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Scan QR Code</h3>
          <p className="text-gray-600 mb-4">
            Scan this QR code with your authenticator app, then enter the verification code below.
          </p>
          
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-white border rounded-lg">
              <QRCodeSVG value={setupData.provisioning_uri} size={200} />
            </div>
            
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Manual Entry Key
              </label>
              <div className="flex gap-2">
                <code className="flex-1 px-3 py-2 bg-gray-100 rounded-md font-mono text-sm">
                  {setupData.manual_entry_key}
                </code>
                <button
                  onClick={copySecret}
                  className="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-md"
                  title="Copy secret"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verification Code
              </label>
              <input
                type="text"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                maxLength={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
              />
            </div>
            
            <button
              onClick={handleVerify2FA}
              disabled={isLoading || verifyCode.length !== 6}
              className="w-full py-3 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify and Enable 2FA'}
            </button>
            
            <button
              onClick={() => setSetupData(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      
      {/* Disable 2FA */}
      {user.is_2fa_enabled && (
        <div className="bg-white rounded-lg shadow-md p-6 border border-red-200">
          <div className="flex items-center gap-3 mb-4">
            <ShieldOff className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-bold text-red-900">Disable Two-Factor Authentication</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Warning: Disabling 2FA will make your account less secure.
          </p>
          
          <div className="space-y-3">
            <input
              type="text"
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter current 2FA code"
              maxLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-center text-2xl tracking-widest"
            />
            <button
              onClick={handleDisable2FA}
              disabled={isLoading || disableCode.length !== 6}
              className="w-full py-3 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {isLoading ? 'Disabling...' : 'Disable 2FA'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};