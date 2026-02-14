import { Layout } from '../components/Layout';
import { QRScanner } from '../components/QRScanner';

export default function QRScannerPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">QR Code Cloner</h1>
        <p className="text-gray-600">
          Mini Project #4: Decode QR codes and extract TOTP secrets.
          This demonstrates the security risk of sharing QR codes.
        </p>
        <QRScanner />
      </div>
    </Layout>
  );
}