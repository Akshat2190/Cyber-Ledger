/**
 * DemoModeBanner.jsx
 * Persistent amber banner shown in demo mode.
 */
export default function DemoModeBanner() {
  return (
    <div className="w-full flex items-center gap-3 px-4 py-2.5 bg-amber-950/60 border-b border-amber-500/30">
      <div className="flex items-center gap-2 shrink-0">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: '#F59E0B', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.12em' }}
        >
          DEMO MODE
        </span>
      </div>
      <span className="text-xs" style={{ color: '#92400E' }}>—</span>
      <span className="text-xs" style={{ color: '#A16207' }}>
        Showing simulated blockchain data. No real transactions are being made.
      </span>
    </div>
  );
}
