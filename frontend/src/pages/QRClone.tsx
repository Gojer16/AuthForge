import { QRScanner } from '../components/QRScanner/QRScanner';

export const QRClone = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">QR Code Cloner</h1>
      <p className="text-gray-600 mb-6">
        Decode QR codes and extract TOTP secrets to understand the security risks.
      </p>
      <QRScanner />
    </div>
  );
};