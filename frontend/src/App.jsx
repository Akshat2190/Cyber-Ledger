/**
 * App.jsx
 * Root application with routing, wallet state, and demo mode management.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useCallback } from 'react';
import { useWallet } from './hooks/useWallet';
import Sidebar from './components/Sidebar';
import DemoModeBanner from './components/DemoModeBanner';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Verify from './pages/Verify';
import Dashboard from './pages/Dashboard';
import AuditLog from './pages/AuditLog';

// Layout wrapper for pages with sidebar
function AppLayout({ children, wallet, isDemo, onConnect, onDisconnect, showBanner }) {
  return (
    <div className="flex flex-col h-screen bg-grid" style={{ background: '#0D0F14' }}>
      {showBanner && <DemoModeBanner />}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          wallet={wallet}
          isDemo={isDemo}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
        />
        <main
          className="flex-1 overflow-hidden"
          style={{ background: '#0D0F14' }}
        >
          {children}
        </main>
      </div>
      {/* Mobile bottom nav padding */}
      <div className="md:hidden h-16 shrink-0" />
    </div>
  );
}

export default function App() {
  const wallet = useWallet();
  const [isDemo, setIsDemo] = useState(false);

  // Auto-enable demo mode if MetaMask not installed
  const effectiveDemo = isDemo || !wallet.isMetaMaskInstalled;

  const handleDemoMode = useCallback(() => {
    setIsDemo(true);
  }, []);

  const handleConnect = useCallback(async () => {
    await wallet.connect();
  }, [wallet]);

  const handleDisconnect = useCallback(() => {
    wallet.disconnect();
  }, [wallet]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing — full viewport, no sidebar */}
        <Route
          path="/"
          element={
            <div
              className="min-h-screen bg-grid"
              style={{
                background: '#0D0F14',
                backgroundImage:
                  'linear-gradient(rgba(30,35,48,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,35,48,0.5) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            >
              {effectiveDemo && (
                <div className="fixed top-0 left-0 right-0 z-50">
                  <DemoModeBanner />
                </div>
              )}
              <div className={effectiveDemo ? 'pt-10' : ''}>
                <Landing wallet={wallet} onDemoMode={handleDemoMode} />
              </div>
            </div>
          }
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <AppLayout
              wallet={wallet}
              isDemo={effectiveDemo}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              showBanner={effectiveDemo}
            >
              <Dashboard wallet={wallet} isDemo={effectiveDemo} />
            </AppLayout>
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={
            <AppLayout
              wallet={wallet}
              isDemo={effectiveDemo}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              showBanner={effectiveDemo}
            >
              <Register wallet={wallet} isDemo={effectiveDemo} />
            </AppLayout>
          }
        />

        {/* Verify */}
        <Route
          path="/verify"
          element={
            <AppLayout
              wallet={wallet}
              isDemo={effectiveDemo}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              showBanner={effectiveDemo}
            >
              <Verify wallet={wallet} isDemo={effectiveDemo} />
            </AppLayout>
          }
        />

        {/* Audit Log */}
        <Route
          path="/audit"
          element={
            <AppLayout
              wallet={wallet}
              isDemo={effectiveDemo}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              showBanner={effectiveDemo}
            >
              <AuditLog wallet={wallet} isDemo={effectiveDemo} />
            </AppLayout>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
