import { Layout } from './components/Layout';
import { TOTPVerify } from './components/TOTPVerify';

export default function VerifyPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Verify TOTP Code</h1>
        <p className="text-gray-600">
          Mini Project #2: Verify TOTP codes with time window tolerance.
          This simulates a real backend validation system.
        </p>
        <TOTPVerify />
      </div>
    </Layout>
  );
}