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