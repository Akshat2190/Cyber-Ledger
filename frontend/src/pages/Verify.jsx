/**
 * Verify.jsx
 * Full-screen drag-drop document verification page.
 * Hashes the dropped file and queries blockchain for a match.
 * Shows animated ResultOverlay on completion.
 */
import { useState, useCallback } from 'react';
import { hashFile } from '../utils/hashFile';
import { useContract } from '../hooks/useContract';
import ResultOverlay from '../components/ResultOverlay';

// Custom large SVG: magnifying glass over document
function VerifyHeroIcon({ isDragging }) {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Document */}
      <rect x="10" y="8" width="46" height="58" rx="3" stroke={isDragging ? '#00E5FF' : '#2A3048'} strokeWidth="2"/>
      <path d="M42 8v14h14" stroke={isDragging ? '#00E5FF' : '#2A3048'} strokeWidth="2" strokeLinecap="round"/>
      <line x1="18" y1="32" x2="48" y2="32" stroke="#374151" strokeWidth="2" strokeLinecap="round"/>
      <line x1="18" y1="40" x2="48" y2="40" stroke="#374151" strokeWidth="2" strokeLinecap="round"/>
      <line x1="18" y1="48" x2="34" y2="48" stroke="#374151" strokeWidth="2" strokeLinecap="round"/>

      {/* Magnifying glass body */}
      <circle cx="70" cy="66" r="22" stroke={isDragging ? '#00E5FF' : '#64748B'} strokeWidth="2.5"/>
      <circle cx="70" cy="66" r="14" stroke={isDragging ? 'rgba(0,229,255,0.4)' : '#374151'} strokeWidth="1.5"/>

      {/* Magnifying glass handle */}
      <line x1="84" y1="80" x2="94" y2="90" stroke={isDragging ? '#00E5FF' : '#64748B'} strokeWidth="4" strokeLinecap="round"/>

      {/* Cyan accent ring (dashed) */}
      <circle
        cx="70" cy="66" r="22"
        stroke="#00E5FF"
        strokeWidth="1"
        strokeDasharray="5 4"
        opacity={isDragging ? '0.7' : '0.2'}
      />
    </svg>
  );
}

function Spinner() {
  return (
    <div
      className="spinner w-10 h-10 rounded-full border-2"
      style={{ borderColor: '#1E2330', borderTopColor: '#00E5FF' }}
    />
  );
}

export default function Verify({ wallet, isDemo }) {
  const { provider } = wallet;
  const { verifyDocument } = useContract(provider, isDemo);

  const [isDragging, setIsDragging] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState(null);
  const [result, setResult] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);

  const MAX_SIZE_MB = 50;
  const ACCEPTED_EXT = ['.pdf', '.docx', '.jpg', '.jpeg', '.png', '.webp'];

  const validateFile = (file) => {
    if (!file) return 'No file provided.';
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return `File too large. Max ${MAX_SIZE_MB}MB.`;
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ACCEPTED_EXT.includes(ext)) return 'Unsupported file type. Use PDF, DOCX, JPG, or PNG.';
    return null;
  };

  const processFile = useCallback(async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setVerifyError(validationError);
      return;
    }

    setCurrentFile(file);
    setResult(null);
    setVerifyError(null);
    setVerifying(true);

    try {
      const digest = await hashFile(file);
      const verifyResult = await verifyDocument(digest);
      setResult(verifyResult);
    } catch (err) {
      const msg =
        err?.code === 4001 ? 'Request rejected.' :
        err?.message?.includes('network') ? 'Network error. Check your connection.' :
        err?.message || 'Verification failed. Please try again.';
      setVerifyError(msg);
    } finally {
      setVerifying(false);
    }
  }, [verifyDocument]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
    // reset input so same file can be re-selected
    e.target.value = '';
  }, [processFile]);

  const handleReset = useCallback(() => {
    setResult(null);
    setVerifyError(null);
    setVerifying(false);
    setCurrentFile(null);
    setIsDragging(false);
  }, []);

  return (
    <div
      className="relative flex flex-col h-full overflow-hidden"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {/* Background tint on drag */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-200"
        style={{ background: isDragging ? 'rgba(0,229,255,0.03)' : 'transparent' }}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10">
        <input
          type="file"
          id="verify-file-input"
          className="hidden"
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          onChange={handleInputChange}
        />

        {/* ── IDLE STATE ── */}
        {!verifying && !result && !verifyError && (
          <div className="flex flex-col items-center gap-8 text-center px-8 fade-in">
            {/* Pulsing ring around icon */}
            <div
              className="pulse-ring flex items-center justify-center p-8 rounded-full transition-all duration-300"
              style={{
                border: `1px solid ${isDragging ? 'rgba(0,229,255,0.6)' : 'rgba(0,229,255,0.18)'}`,
                borderRadius: '50%',
                background: isDragging ? 'rgba(0,229,255,0.05)' : 'transparent',
              }}
            >
              <VerifyHeroIcon isDragging={isDragging} />
            </div>

            <div>
              <h2
                style={{
                  fontSize: isDragging ? '34px' : '32px',
                  fontWeight: 700,
                  color: isDragging ? '#00E5FF' : '#F1F5F9',
                  lineHeight: 1.2,
                  transition: 'color 0.2s',
                }}
              >
                {isDragging ? 'Release to verify' : 'Drop any document to verify'}
              </h2>
              <p className="mt-3" style={{ fontSize: '16px', color: '#64748B', maxWidth: '460px', margin: '12px auto 0' }}>
                We compare its SHA-256 hash against the blockchain ledger
              </p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <label
                htmlFor="verify-file-input"
                className="px-6 py-2.5 text-sm font-medium cursor-pointer transition-all hover:opacity-80"
                style={{
                  background: 'rgba(0,229,255,0.08)',
                  border: '1px solid rgba(0,229,255,0.22)',
                  color: '#00E5FF',
                  borderRadius: '4px',
                }}
              >
                Or click to browse
              </label>

              <div className="flex items-center gap-2 mt-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
                <p style={{ fontSize: '12px', color: '#374151' }}>
                  Public verification — no wallet needed
                </p>
              </div>

              <p style={{ fontSize: '11px', color: '#1E2330' }}>
                PDF · DOCX · JPG · PNG · up to 50MB
              </p>
            </div>
          </div>
        )}

        {/* ── VERIFYING STATE ── */}
        {verifying && (
          <div className="flex flex-col items-center gap-6 text-center fade-in">
            <Spinner />
            <div>
              <p style={{ fontSize: '20px', color: '#F1F5F9', fontWeight: 600 }}>Querying the blockchain...</p>
              <p className="mt-2" style={{ fontSize: '14px', color: '#64748B' }}>
                {currentFile?.name && (
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: '#64748B' }}>
                    {currentFile.name}
                  </span>
                )}
              </p>
            </div>
            <div
              className="px-5 py-3 border text-xs space-y-1"
              style={{
                background: '#0A0C10',
                borderColor: '#1E2330',
                color: '#374151',
                fontFamily: 'JetBrains Mono, monospace',
                borderRadius: '4px',
                textAlign: 'left',
                minWidth: '320px',
              }}
            >
              <div style={{ color: '#64748B' }}>&gt; SHA-256 COMPUTED</div>
              <div style={{ color: '#374151' }}>&gt; QUERYING POLYGON AMOY TESTNET...</div>
              {isDemo && <div style={{ color: '#F59E0B', opacity: 0.7 }}>&gt; [DEMO] USING SIMULATED DATA</div>}
              <div style={{ color: '#00E5FF' }} className="cursor-blink">&gt; ▋</div>
            </div>
          </div>
        )}

        {/* ── ERROR STATE ── */}
        {!verifying && verifyError && !result && (
          <div className="flex flex-col items-center gap-5 text-center px-8 fade-in">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)' }}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <line x1="8" y1="8" x2="20" y2="20" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round"/>
                <line x1="20" y1="8" x2="8" y2="20" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '18px', color: '#F43F5E', fontWeight: 600 }}>Verification Failed</p>
              <p className="mt-2" style={{ fontSize: '14px', color: '#64748B', maxWidth: '360px' }}>{verifyError}</p>
            </div>
            <button
              onClick={handleReset}
              className="px-5 py-2.5 text-sm border rounded transition-colors hover:bg-white/5"
              style={{ borderColor: '#1E2330', color: '#94A3B8', borderRadius: '4px' }}
            >
              ← Try another document
            </button>
          </div>
        )}
      </div>

      {/* ── RESULT OVERLAY ── */}
      {result && <ResultOverlay result={result} onReset={handleReset} />}
    </div>
  );
}
