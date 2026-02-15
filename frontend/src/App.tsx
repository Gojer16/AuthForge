import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { QRClone } from './pages/QRClone';
import { ClockSync } from './pages/ClockSync';
import { TOTPVerify } from './components/TOTPVerify/TOTPVerify';
import { useAuthStore } from './hooks/useAuth';
import './index.css';

function App() {
  const { isAuthenticated } = useAuthStore();
  
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/verify" element={<TOTPVerifyPage />} />
          <Route path="/qr-scanner" element={<QRClone />} />
          <Route path="/clock-sync" element={<ClockSync />} />
          <Route 
            path="/login" 
            element={isAuthenticated ? <Navigate to="/" /> : <Login />} 
          />
          <Route 
            path="/register" 
            element={isAuthenticated ? <Navigate to="/" /> : <Register />} 
          />
          <Route 
            path="/profile" 
            element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} 
          />
        </Routes>
      </Layout>
    </Router>
  );
}

function TOTPVerifyPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Verify TOTP Code</h1>
      <p className="text-gray-600 mb-6">
        Mini Project #2: Verify TOTP codes with time window tolerance.
        This simulates a real backend validation system.
      </p>
      <TOTPVerify />
    </div>
  );
}

export default App;