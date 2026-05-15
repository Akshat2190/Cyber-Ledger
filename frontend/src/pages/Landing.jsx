/**
 * Landing.jsx
 * Full-viewport landing page. No navbar. Two-column layout.
 * Left: hero copy + wallet connect. Right: terminal animation.
 */
import { useNavigate } from 'react-router-dom';
import TerminalBlock from '../components/TerminalBlock';

export default function Landing({ wallet, onDemoMode }) {
  const navigate = useNavigate();
  const { isMetaMaskInstalled, isConnected, isConnecting, connect, error } = wallet;

  const handleConnect = async () => {
    await connect();
    if (!error) navigate('/dashboard');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-12"
      style={{
        background: '#0D0F14',
        backgroundImage:
          'linear-gradient(rgba(30,35,48,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,35,48,0.5) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* LEFT — Hero */}
        <div className="flex flex-col gap-8">
          {/* Top label */}
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color: '#64748B',
              letterSpacing: '0.12em',
            }}
          >
            CYBERLEDGER / v1.0
          </div>

          {/* Headline */}
          <div>
            <h1
              className="font-bold leading-tight"
              style={{ fontSize: '48px', color: '#F1F5F9', lineHeight: '1.1' }}
            >
              Document truth,<br />
              <span style={{ color: '#00E5FF' }}>cryptographically</span>
              <br />guaranteed.
            </h1>
            <p
              className="mt-5"
              style={{ fontSize: '16px', color: '#64748B', lineHeight: '1.7', maxWidth: '420px' }}
            >
              Register. Verify. Prove. Without trusting anyone.
            </p>
          </div>

          {/* Feature bullets */}
          <div className="flex flex-col gap-2">
            {[
              'SHA-256 hash computed entirely on your device',
              'Immutable record on Polygon Amoy blockchain',
              'Public verification — anyone can check, no wallet needed',
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span style={{ color: '#00E5FF', marginTop: '2px', fontSize: '12px' }}>▸</span>
                <span style={{ fontSize: '13px', color: '#64748B' }}>{item}</span>
              </div>
            ))}
          </div>

          {/* CTA area */}
          <div className="flex flex-col gap-3" style={{ maxWidth: '280px' }}>
            {wallet.error && (
              <div
                className="px-4 py-3 text-sm border rounded"
                style={{ background: 'rgba(244,63,94,0.08)', borderColor: 'rgba(244,63,94,0.3)', color: '#F43F5E', borderRadius: '4px' }}
              >
                {wallet.error}
              </div>
            )}

            {!isMetaMaskInstalled ? (
              <div
                className="px-4 py-3 border text-sm"
                style={{ borderColor: '#F59E0B', background: 'rgba(245,158,11,0.06)', borderRadius: '4px' }}
              >
                <p className="font-medium mb-1" style={{ color: '#F59E0B' }}>MetaMask not detected</p>
                <p style={{ color: '#A16207', fontSize: '13px' }}>
                  Install it to continue.{' '}
                  <a
                    href="https://metamask.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:opacity-70 transition-opacity"
                    style={{ color: '#F59E0B' }}
                  >
                    metamask.io ↗
                  </a>
                </p>
              </div>
            ) : (
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="flex items-center justify-center font-semibold tracking-wider uppercase transition-all hover:opacity-90 disabled:opacity-60"
                style={{
                  height: '48px',
                  background: isConnected ? 'linear-gradient(135deg, #00E5FF 0%, #00B8CC 100%)' : 'linear-gradient(135deg, #00E5FF 0%, #00B8CC 100%)',
                  color: '#000',
                  fontSize: '13px',
                  letterSpacing: '0.1em',
                  borderRadius: '6px',
                  border: 'none',
                }}
              >
                {isConnecting ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                    Connecting...
                  </span>
                ) : isConnected ? (
                  'Go to Dashboard →'
                ) : (
                  'Connect Wallet'
                )}
              </button>
            )}

            <p style={{ fontSize: '11px', color: '#475569', textAlign: 'center' }}>
              No account needed. Your wallet is your identity.
            </p>

            <button
              onClick={onDemoMode}
              className="text-center transition-opacity hover:opacity-80"
              style={{ fontSize: '12px', color: '#64748B', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0' }}
            >
              Try Demo Mode →
            </button>
          </div>
        </div>

        {/* RIGHT — Terminal */}
        <div className="hidden lg:block">
          <div
            className="mb-3 flex items-center gap-2"
            style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#374151' }}
          >
            <span style={{ color: '#10B981' }}>●</span>
            LIVE VERIFICATION SIMULATION
          </div>
          <TerminalBlock />
          <div
            className="mt-3 text-right"
            style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#374151' }}
          >
            polygon amoy testnet / block synced
          </div>
        </div>
      </div>
    </div>
  );
}
