/**
 * ResultOverlay.jsx
 * Full-screen animated overlay for verify results.
 * Supports: valid, tampered, not_found, revoked states.
 */
import { formatTimestamp, formatDate, formatBlock, formatAddress } from '../utils/formatAddress';
import { polygonscanTx } from '../utils/contractConfig';
import { useNavigate } from 'react-router-dom';

// Animated checkmark SVG
function AnimatedCheck() {
  return (
    <svg className="draw-check" width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="38" stroke="#10B981" strokeWidth="2" opacity="0.3" />
      <circle cx="40" cy="40" r="30" stroke="#10B981" strokeWidth="1" opacity="0.15" />
      <polyline
        points="22,42 34,54 58,28"
        stroke="#10B981"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// Animated X SVG
function AnimatedX() {
  return (
    <svg className="draw-x" width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="38" stroke="#F43F5E" strokeWidth="2" opacity="0.3" />
      <line x1="26" y1="26" x2="54" y2="54" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
      <line x1="54" y1="26" x2="26" y2="54" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

// Info row for data grid
function InfoRow({ label, value, mono = false, accent = false }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-xs uppercase tracking-wider"
        style={{ color: '#64748B', letterSpacing: '0.08em', fontSize: '10px' }}
      >
        {label}
      </span>
      <span
        style={{
          color: accent ? '#00E5FF' : '#F1F5F9',
          fontFamily: mono ? 'JetBrains Mono, monospace' : 'Inter, sans-serif',
          fontSize: mono ? '12px' : '13px',
          fontWeight: 500,
        }}
      >
        {value || '—'}
      </span>
    </div>
  );
}

export default function ResultOverlay({ result, onReset }) {
  const navigate = useNavigate();
  if (!result) return null;

  const { status, document: doc } = result;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center slide-up">
      {/* Full-screen colored tint */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor:
            status === 'valid' ? '#0A1F14' :
            status === 'tampered' ? '#1F0A0A' :
            status === 'revoked' ? '#1A0F00' :
            '#0D0F14',
          backgroundImage:
            'linear-gradient(rgba(30,35,48,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30,35,48,0.3) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Content panel */}
      <div
        className="relative w-full max-w-2xl mx-auto mb-0 rounded-t-none"
        style={{
          background: '#13161D',
          borderTop: `1px solid ${status === 'valid' ? '#10B981' : status === 'tampered' ? '#F43F5E' : status === 'revoked' ? '#F59E0B' : '#F59E0B'}`,
          borderLeft: `1px solid #1E2330`,
          borderRight: `1px solid #1E2330`,
          borderLeftWidth: '3px',
          borderLeftColor: status === 'valid' ? '#10B981' : status === 'tampered' ? '#F43F5E' : status === 'revoked' ? '#F59E0B' : '#F59E0B',
        }}
      >
        {/* Centered result with full overlay background */}
        <div className="absolute inset-0 -top-[100vh] flex flex-col items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-4">
            {status === 'valid' && <AnimatedCheck />}
            {status === 'tampered' && <AnimatedX />}
            {(status === 'not_found' || status === 'revoked') && (
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="30" stroke={status === 'revoked' ? '#F59E0B' : '#F59E0B'} strokeWidth="2" opacity="0.4" />
                <path d="M32 20v14M32 40v2" stroke={status === 'revoked' ? '#F59E0B' : '#F59E0B'} strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            <div
              className="font-bold tracking-wider text-center"
              style={{
                fontSize: '64px',
                lineHeight: 1,
                color: status === 'valid' ? '#10B981' : status === 'tampered' ? '#F43F5E' : status === 'revoked' ? '#F59E0B' : '#F59E0B',
                fontFamily: 'Inter, sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              {status === 'valid' && 'VERIFIED'}
              {status === 'tampered' && 'TAMPERED'}
              {status === 'not_found' && 'NOT REGISTERED'}
              {status === 'revoked' && 'REVOKED'}
            </div>
          </div>
        </div>

        {/* Bottom result card */}
        <div className="p-6 pt-8">
          {/* Status header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#64748B' }}>Result</p>
              <p className="text-lg font-semibold" style={{ color: '#F1F5F9' }}>
                {status === 'valid' && 'Document authenticity confirmed'}
                {status === 'tampered' && 'Document has been modified'}
                {status === 'not_found' && 'No blockchain record found'}
                {status === 'revoked' && 'Document was revoked by owner'}
              </p>
            </div>
            <div
              className="px-3 py-1 text-xs font-semibold rounded uppercase tracking-wider"
              style={{
                background: status === 'valid' ? 'rgba(16,185,129,0.1)' : status === 'tampered' ? 'rgba(244,63,94,0.1)' : 'rgba(245,158,11,0.1)',
                color: status === 'valid' ? '#10B981' : status === 'tampered' ? '#F43F5E' : '#F59E0B',
                border: `1px solid ${status === 'valid' ? 'rgba(16,185,129,0.3)' : status === 'tampered' ? 'rgba(244,63,94,0.3)' : 'rgba(245,158,11,0.3)'}`,
              }}
            >
              {status.replace('_', ' ')}
            </div>
          </div>

          {/* VALID: Data grid */}
          {status === 'valid' && doc && (
            <>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
                <InfoRow label="Document Name" value={doc.name} />
                <InfoRow label="Document Type" value={doc.type} />
                <InfoRow label="Owner" value={formatAddress(doc.owner, 8, 6)} mono accent />
                <InfoRow label="Registered" value={formatDate(doc.timestamp)} />
                <InfoRow label="Document ID" value={doc.id} mono accent />
                <InfoRow label="Block Number" value={formatBlock(doc.blockNumber)} mono />
              </div>
              <div className="flex gap-3">
                {doc.txHash && (
                  <a
                    href={polygonscanTx(doc.txHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70"
                    style={{ color: '#00E5FF' }}
                  >
                    View on Polygonscan
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </a>
                )}
              </div>
            </>
          )}

          {/* TAMPERED: Hash comparison */}
          {status === 'tampered' && doc && (
            <div className="mb-6">
              <p className="text-sm mb-4" style={{ color: '#94A3B8' }}>
                This document has been modified since registration. The SHA-256 hashes do not match.
              </p>
              <div
                className="p-4 rounded space-y-2 border"
                style={{ background: '#0D0F14', borderColor: '#1E2330' }}
              >
                <div className="flex gap-3 items-baseline">
                  <span className="text-xs w-16 shrink-0" style={{ color: '#64748B' }}>Stored:</span>
                  <span className="text-xs break-all" style={{ color: '#10B981', fontFamily: 'JetBrains Mono, monospace' }}>
                    {doc.storedHash}
                  </span>
                </div>
                <div className="flex gap-3 items-baseline">
                  <span className="text-xs w-16 shrink-0" style={{ color: '#64748B' }}>Current:</span>
                  <span className="text-xs break-all line-through" style={{ color: '#F43F5E', fontFamily: 'JetBrains Mono, monospace' }}>
                    {doc.currentHash}
                  </span>
                </div>
              </div>
              <button
                className="mt-4 px-4 py-2 text-sm border rounded transition-colors hover:bg-red-950/40"
                style={{ borderColor: '#F43F5E', color: '#F43F5E', borderRadius: '4px' }}
              >
                Report This Document
              </button>
            </div>
          )}

          {/* NOT FOUND */}
          {status === 'not_found' && (
            <div className="mb-6">
              <p className="text-sm mb-4" style={{ color: '#94A3B8' }}>
                No record of this document exists on the Polygon Amoy blockchain ledger.
              </p>
              <button
                onClick={() => navigate('/register')}
                className="px-4 py-2 text-sm font-medium rounded transition-colors"
                style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', color: '#00E5FF', borderRadius: '4px' }}
              >
                Register this document →
              </button>
            </div>
          )}

          {/* REVOKED */}
          {status === 'revoked' && doc && (
            <div className="mb-6">
              <p className="text-sm mb-3" style={{ color: '#94A3B8' }}>
                This document was revoked by its owner and is no longer considered valid.
              </p>
              <div className="flex gap-6">
                <InfoRow label="Document" value={doc.name} />
                <InfoRow label="Revoked On" value={formatDate(doc.revokedAt)} />
              </div>
            </div>
          )}

          {/* Reset button */}
          <button
            onClick={onReset}
            className="w-full mt-2 py-2.5 text-sm font-medium border rounded transition-colors hover:bg-white/5"
            style={{ borderColor: '#1E2330', color: '#64748B', borderRadius: '4px' }}
          >
            Verify another document
          </button>
        </div>
      </div>
    </div>
  );
}
