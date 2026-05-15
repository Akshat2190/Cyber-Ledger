/**
 * WalletConnect.jsx
 * Wallet connection button / status display for sidebar bottom area.
 */
import { formatAddress } from '../utils/formatAddress';

export default function WalletConnect({ wallet, isDemo, onConnect, onDisconnect }) {
  const { address, isConnected, isConnecting, isMetaMaskInstalled, isCorrectNetwork, error } = wallet;

  if (isDemo && !isConnected) {
    return (
      <div className="p-3 border-t" style={{ borderColor: '#1E2330' }}>
        <div
          className="px-3 py-2 text-xs rounded text-center"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#92400E', borderRadius: '4px' }}
        >
          <span style={{ color: '#F59E0B' }}>Demo Mode</span>
          <div style={{ color: '#A16207', marginTop: '2px' }}>No wallet connected</div>
        </div>
      </div>
    );
  }

  if (isConnected) {
    return (
      <div className="p-3 border-t space-y-2" style={{ borderColor: '#1E2330' }}>
        {!isCorrectNetwork && (
          <button
            onClick={wallet.switchNetwork}
            className="w-full px-3 py-1.5 text-xs rounded transition-colors hover:opacity-80"
            style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#F43F5E', borderRadius: '4px' }}
          >
            Switch to Amoy
          </button>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: isCorrectNetwork ? '#10B981' : '#F59E0B' }} />
            <span
              className="text-xs truncate"
              style={{ color: '#00E5FF', fontFamily: 'JetBrains Mono, monospace' }}
              title={address}
            >
              {formatAddress(address)}
            </span>
          </div>
          <button
            onClick={onDisconnect}
            className="text-xs shrink-0 transition-colors hover:opacity-80"
            style={{ color: '#64748B' }}
          >
            Disconnect
          </button>
        </div>
        <div className="text-xs" style={{ color: '#374151' }}>
          {isCorrectNetwork ? 'Polygon Amoy' : 'Wrong Network'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 border-t" style={{ borderColor: '#1E2330' }}>
      {error && (
        <p className="text-xs mb-2" style={{ color: '#F43F5E' }}>{error}</p>
      )}
      {!isMetaMaskInstalled ? (
        <a
          href="https://metamask.io"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full px-3 py-2 text-xs text-center rounded border transition-colors hover:opacity-80"
          style={{ borderColor: '#F59E0B', color: '#F59E0B', borderRadius: '4px' }}
        >
          Install MetaMask
        </a>
      ) : (
        <button
          onClick={onConnect}
          disabled={isConnecting}
          className="w-full px-3 py-2 text-xs font-semibold rounded transition-all hover:opacity-90 disabled:opacity-50"
          style={{
            background: 'rgba(0,229,255,0.1)',
            border: '1px solid rgba(0,229,255,0.3)',
            color: '#00E5FF',
            borderRadius: '4px',
          }}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      )}
    </div>
  );
}
