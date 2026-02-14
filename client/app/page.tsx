'use client';

import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { TOTPCode } from './components/TOTPCode';
import { TOTPVerify } from './components/TOTPVerify';
import { totpApi } from './services/api';

interface Account {
  id: number;
  issuer?: string;
  account_name: string;
  secret: string;
}

export default function Home() {
  const [accounts, setAccounts] = useState<Account[]>([
    { id: 1, issuer: 'GitHub', account_name: 'demo@example.com', secret: 'JBSWY3DPEHPK3PXP' },
    { id: 2, issuer: 'Google', account_name: 'demo@gmail.com', secret: 'JBSWY3DPEHPK3PXQ' },
  ]);
  const [codes, setCodes] = useState<Record<number, { code: string; expires_at: number }>>({});
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchCodes = async () => {
    const newCodes: Record<number, { code: string; expires_at: number }> = {};
    
    for (const account of accounts) {
      try {
        const response = await totpApi.generate(account.secret);
        newCodes[account.id] = {
          code: response.code,
          expires_at: response.expires_at,
        };
      } catch (error) {
        console.error(`Failed to fetch code for ${account.account_name}:`, error);
      }
    }
    
    setCodes(newCodes);
    setIsLoading(false);
  };
  
  useEffect(() => {
    fetchCodes();
    
    // Refresh codes every 30 seconds
    const interval = setInterval(fetchCodes, 30000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <section className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to CopyGoogleAuth</h2>
          <p className="text-gray-600 mb-4">
            A complete TOTP authenticator implementation with all 5 mini-projects. 
            This demonstrates how Google Authenticator works under the hood.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-blue-50 p-3 rounded border border-blue-200">
              <strong className="text-blue-800">Mini Project #1:</strong>
              <p className="text-blue-700">Generate TOTP codes from secrets</p>
            </div>
            <div className="bg-green-50 p-3 rounded border border-green-200">
              <strong className="text-green-800">Mini Project #2:</strong>
              <p className="text-green-700">Verify codes with time windows</p>
            </div>
            <div className="bg-purple-50 p-3 rounded border border-purple-200">
              <strong className="text-purple-800">Mini Project #3:</strong>
              <p className="text-purple-700">Login system with 2FA</p>
            </div>
            <div className="bg-red-50 p-3 rounded border border-red-200">
              <strong className="text-red-800">Mini Project #4:</strong>
              <p className="text-red-700">QR code decoder/cloner</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded border border-yellow-200 md:col-span-2">
              <strong className="text-yellow-800">Mini Project #5:</strong>
              <p className="text-yellow-700">Clock sync detection for time drift</p>
            </div>
          </div>
        </section>
        
        {/* TOTP Codes Section */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Demo Codes</h2>
          
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Loading codes...</div>
          ) : (
            <div>
              {accounts.map((account) => (
                <TOTPCode
                  key={account.id}
                  issuer={account.issuer}
                  accountName={account.account_name}
                  code={codes[account.id]?.code || '000000'}
                  expiresAt={codes[account.id]?.expires_at || Date.now() / 1000 + 30}
                />
              ))}
            </div>
          )}
        </section>
        
        {/* Quick Verify Section */}
        <section>
          <TOTPVerify />
        </section>
      </div>
    </Layout>
  );
}