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
  
  /**
   * Fetches all registered TOTP accounts for the authenticated user.
   * Includes real-time code generation and time-to-expiry data.
   */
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
  
  // Initial data load on component mount or authentication state change
  useEffect(() => {
    if (isAuthenticated) {
      fetchAccounts();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);
  
  // Landing state for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2 font-sans">Welcome to CopyGoogleAuth</h2>
        <p className="text-gray-600 mb-6 font-sans">
          A complete TOTP authenticator implementation with all 5 mini-projects
        </p>
        <div className="bg-white dark:bg-secondary rounded-lg shadow-md p-6 text-left border border-gray-100 dark:border-primary">
          <h3 className="font-bold text-gray-900 dark:text-text mb-3 font-sans">Key Features:</h3>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 font-sans">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyber-green rounded-full"></span>
              Generate TOTP codes (Mini Project #1)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyber-blue rounded-full"></span>
              Verify codes with time windows (Mini Project #2)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyber-purple rounded-full"></span>
              Login system with 2FA (Mini Project #3)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyber-pink rounded-full"></span>
              QR code decoder/cloner (Mini Project #4)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-cyber-red rounded-full"></span>
              Clock sync detection (Mini Project #5)
            </li>
          </ul>
        </div>
        <div className="mt-6 p-4 bg-primary rounded-lg border border-cyber-blue/30 shadow-lg shadow-cyber-blue/10">
          <div className="flex items-center gap-2 text-cyber-blue">
            <Lock className="w-5 h-5 animate-pulse" />
            <span className="font-medium font-mono uppercase tracking-wider">Authentication Required</span>
          </div>
        </div>
      </div>
    );
  }
  
  // Dashboard view for authenticated users
  return (
    <div className="space-y-6">
      {/* Active TOTP Codes Section */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-text mb-4 font-sans border-b border-gray-100 dark:border-primary pb-2">
          Your Security Keys
        </h2>
        
        {isLoading ? (
          <div className="text-center py-8 text-gray-500 font-mono animate-pulse">SYNCHRONIZING...</div>
        ) : accounts.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-secondary rounded-lg shadow border border-dashed border-gray-300 dark:border-primary">
            <p className="text-gray-500 font-sans">No accounts configured</p>
            <p className="text-sm text-gray-400 mt-1 font-sans">Initialize your first TOTP key below</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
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
        
        <div className="mt-6">
          <AddAccount onAccountAdded={fetchAccounts} />
        </div>
      </section>
      
      {/* Verification & Testing Playground */}
      <section className="pt-6 border-t border-gray-100 dark:border-primary">
        <TOTPVerify />
      </section>
    </div>
  );
};
