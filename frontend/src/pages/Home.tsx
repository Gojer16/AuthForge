import { useEffect, useState } from 'react';
import { TOTPCode } from '../components/TOTPCode/TOTPCode';
import { AddAccount } from '../components/AddAccount/AddAccount';
import { TOTPVerify } from '../components/TOTPVerify/TOTPVerify';
import { accountsApi } from '../services/api';
import { useAuthStore } from '../hooks/useAuth';
import type { TOTPAccount } from '../types';
import { Shield, Lock } from 'lucide-react';

export const Home = () => {
  const [accounts, setAccounts] = useState<TOTPAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useAuthStore();
  
  const fetchAccounts = async () => {
    try {
      const response = await accountsApi.getAll();
      setAccounts(response.data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchAccounts();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);
  
  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to CopyGoogleAuth</h2>
        <p className="text-gray-600 mb-6">
          A complete TOTP authenticator implementation with all 5 mini-projects
        </p>
        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <h3 className="font-bold text-gray-900 mb-3">Features:</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              Generate TOTP codes (Mini Project #1)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              Verify codes with time windows (Mini Project #2)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              Login system with 2FA (Mini Project #3)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              QR code decoder/cloner (Mini Project #4)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              Clock sync detection (Mini Project #5)
            </li>
          </ul>
        </div>
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="flex items-center gap-2 text-yellow-800">
            <Lock className="w-5 h-5" />
            <span className="font-medium">Login or register to manage accounts</span>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* TOTP Codes Section */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Your Codes</h2>
        
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : accounts.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg shadow">
            <p className="text-gray-500">No accounts yet</p>
            <p className="text-sm text-gray-400 mt-1">Add your first TOTP account below</p>
          </div>
        ) : (
          <div>
            {accounts.map((account) => (
              <TOTPCode
                key={account.id}
                issuer={account.issuer}
                accountName={account.account_name}
                code={account.code || '000000'}
                expiresAt={Date.now() / 1000 + (account.remaining_seconds || 0)}
              />
            ))}
          </div>
        )}
        
        <div className="mt-4">
          <AddAccount onAccountAdded={fetchAccounts} />
        </div>
      </section>
      
      {/* Quick Verify Section */}
      <section>
        <TOTPVerify />
      </section>
    </div>
  );
};