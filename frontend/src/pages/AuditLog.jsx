/**
 * AuditLog.jsx
 * Placeholder audit log page showing recent on-chain events.
 */
import { formatAddress, formatTimestamp } from '../utils/formatAddress';
import { polygonscanTx } from '../utils/contractConfig';

const MOCK_EVENTS = [
  { type: 'REGISTERED', id: 'CL-A3F8B2C1', txHash: '0xa3f8b2c1d4e5f67890000000000000000000000000000000000000000000001', actor: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e', timestamp: 1747400000, docName: 'University Degree' },
  { type: 'VERIFIED', id: 'CL-A3F8B2C1', txHash: '0xb4c9d3e2f5a6g789000000000000000000000000000000000000000000002', actor: '0x9A3f12Bd4Cc5E67F8901234567890abcdef1234', timestamp: 1747396000, docName: 'University Degree' },
  { type: 'REGISTERED', id: 'CL-D4E5F678', txHash: '0xd4e5f67890abcdef000000000000000000000000000000000000000000003', actor: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e', timestamp: 1747390000, docName: 'NDA — Acme Corp' },
  { type: 'TAMPERED', id: 'CL-90ABCDEF', txHash: '0x90abcdef1234567800000000000000000000000000000000000000000004', actor: '0xAb2C34De56Ef7890123456789012345678901234', timestamp: 1747385000, docName: 'Medical Clearance' },
  { type: 'REVOKED', id: 'CL-90ABCDEF', txHash: '0x90abcdef12345678100000000000000000000000000000000000000000005', actor: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e', timestamp: 1747384800, docName: 'Medical Clearance' },
  { type: 'REGISTERED', id: 'CL-12345678', txHash: '0x1234567890abcdef000000000000000000000000000000000000000000006', actor: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e', timestamp: 1747380000, docName: 'National Identity Document' },
  { type: 'VERIFIED', id: 'CL-FEDCBA98', txHash: '0xfedcba9876543210000000000000000000000000000000000000000000007', actor: '0xCd3E45Fg67Hi8901234567890abcdef12345678', timestamp: 1747375000, docName: 'Service Agreement' },
];

const EVENT_STYLES = {
  REGISTERED: { color: '#10B981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
  VERIFIED: { color: '#00E5FF', bg: 'rgba(0,229,255,0.06)', border: 'rgba(0,229,255,0.15)' },
  TAMPERED: { color: '#F43F5E', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' },
  REVOKED: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
};

export default function AuditLog({ isDemo }) {
  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="px-6 py-5 border-b shrink-0" style={{ borderColor: '#1E2330' }}>
        <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#64748B', letterSpacing: '0.1em' }}>Audit</p>
        <h1 className="text-2xl font-semibold" style={{ color: '#F1F5F9' }}>Audit Log</h1>
        <p className="mt-1 text-sm" style={{ color: '#64748B' }}>
          On-chain events — immutable record of all actions
        </p>
      </div>

      <div className="flex-1 p-6">
        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute left-[19px] top-0 bottom-0 w-px"
            style={{ background: '#1E2330' }}
          />

          <div className="flex flex-col gap-0">
            {MOCK_EVENTS.map((event, i) => {
              const style = EVENT_STYLES[event.type] || EVENT_STYLES.REGISTERED;
              return (
                <div key={i} className="flex gap-5 pb-6 relative">
                  {/* Dot */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 relative z-10"
                    style={{ background: style.bg, border: `1px solid ${style.border}` }}
                  >
                    {event.type === 'REGISTERED' && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={style.color} strokeWidth="2" strokeLinecap="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                    )}
                    {event.type === 'VERIFIED' && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={style.color} strokeWidth="2" strokeLinecap="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                    {event.type === 'TAMPERED' && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={style.color} strokeWidth="2" strokeLinecap="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                      </svg>
                    )}
                    {event.type === 'REVOKED' && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={style.color} strokeWidth="2" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="15" y1="9" x2="9" y2="15"/>
                        <line x1="9" y1="9" x2="15" y2="15"/>
                      </svg>
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className="flex-1 p-4 border transition-colors hover:border-opacity-60"
                    style={{
                      background: '#13161D',
                      borderColor: '#1E2330',
                      borderRadius: '4px',
                      borderLeft: `3px solid ${style.color}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-xs font-semibold"
                            style={{ color: style.color }}
                          >
                            {event.type}
                          </span>
                          <span
                            style={{
                              fontFamily: 'JetBrains Mono, monospace',
                              fontSize: '11px',
                              color: '#00E5FF',
                            }}
                          >
                            {event.id}
                          </span>
                        </div>
                        <p className="text-sm font-medium mb-1" style={{ color: '#F1F5F9' }}>{event.docName}</p>
                        <p className="text-xs" style={{ color: '#64748B' }}>
                          Actor:{' '}
                          <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#94A3B8' }}>
                            {formatAddress(event.actor, 8, 6)}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs mb-1" style={{ color: '#64748B' }}>
                          {formatTimestamp(event.timestamp)}
                        </p>
                        <a
                          href={polygonscanTx(event.txHash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs hover:opacity-70 transition-opacity"
                          style={{ color: '#374151', fontFamily: 'JetBrains Mono, monospace' }}
                        >
                          {event.txHash.slice(0, 10)}...↗
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs" style={{ color: '#374151' }}>
            Showing {MOCK_EVENTS.length} most recent events
            {isDemo && ' — Demo data'}
          </p>
        </div>
      </div>
    </div>
  );
}
