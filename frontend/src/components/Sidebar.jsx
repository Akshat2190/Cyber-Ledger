/**
 * Sidebar.jsx
 * Persistent 220px sidebar for /register, /verify, /dashboard.
 * Collapses to icon-only on mobile.
 */
import { NavLink, useLocation } from 'react-router-dom';
import WalletConnect from './WalletConnect';

// Nav icons
function DashboardIcon({ active }) {
  const c = active ? '#00E5FF' : '#64748B';
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  );
}
function RegisterIcon({ active }) {
  const c = active ? '#00E5FF' : '#64748B';
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
      <polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/>
      <line x1="9" y1="15" x2="15" y2="15"/>
    </svg>
  );
}
function VerifyIcon({ active }) {
  const c = active ? '#00E5FF' : '#64748B';
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}
function AuditIcon({ active }) {
  const c = active ? '#00E5FF' : '#64748B';
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  );
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/register', label: 'Register Document', Icon: RegisterIcon },
  { to: '/verify', label: 'Verify Document', Icon: VerifyIcon },
  { to: '/audit', label: 'Audit Log', Icon: AuditIcon },
];

export default function Sidebar({ wallet, isDemo, onConnect, onDisconnect }) {
  const location = useLocation();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col h-full shrink-0"
        style={{
          width: '220px',
          background: '#0D0F14',
          borderRight: '1px solid #1E2330',
        }}
      >
        {/* Logo */}
        <div className="px-4 py-5 border-b" style={{ borderColor: '#1E2330' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: '#64748B', marginBottom: '2px' }}>
            CYBERLEDGER
          </div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#374151' }}>
            v1.0 / Polygon Amoy
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, Icon }) => {
            const isActive = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to));
            return (
              <NavLink
                key={to}
                to={to}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors relative group"
                style={{
                  background: isActive ? '#1A1E2A' : 'transparent',
                  borderLeft: isActive ? '3px solid #00E5FF' : '3px solid transparent',
                  paddingLeft: isActive ? '13px' : '13px',
                }}
              >
                <Icon active={isActive} />
                <span
                  className="text-sm"
                  style={{
                    color: isActive ? '#F1F5F9' : '#64748B',
                    fontWeight: isActive ? 500 : 400,
                    transition: 'color 0.15s',
                  }}
                >
                  {label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Wallet at bottom */}
        <WalletConnect
          wallet={wallet}
          isDemo={isDemo}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
        />
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 py-2 border-t"
        style={{ background: '#0D0F14', borderColor: '#1E2330' }}
      >
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const isActive = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to));
          return (
            <NavLink
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded transition-colors"
              style={{ borderBottom: isActive ? '2px solid #00E5FF' : '2px solid transparent' }}
            >
              <Icon active={isActive} />
              <span style={{ fontSize: '10px', color: isActive ? '#F1F5F9' : '#64748B' }}>{label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
