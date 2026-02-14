import { Layout } from '../components/Layout';
import { ClockSync } from '../components/ClockSync';

export default function ClockSyncPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Clock Sync Detector</h1>
        <ClockSync />
      </div>
    </Layout>
  );
}