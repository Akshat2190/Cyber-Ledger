/**
 * Register.jsx
 * Two-column document registration page.
 * Left: file upload/hash zone. Right: form + step progress + submit.
 */
import { useState } from 'react';
import { useFileHash, FILE_STATE } from '../hooks/useFileHash';
import { useContract } from '../hooks/useContract';
import { truncateHash } from '../utils/hashFile';
import { formatBlock, formatTimestamp } from '../utils/formatAddress';
import { polygonscanTx } from '../utils/contractConfig';

const DOC_TYPES = [
  { value: 'academic', label: 'Academic Certificate' },
  { value: 'legal', label: 'Legal Contract' },
  { value: 'medical', label: 'Medical Record' },
  { value: 'government', label: 'Government ID' },
  { value: 'corporate', label: 'Corporate Agreement' },
];

const SUBMIT_STAGES = {
  idle: 'Register on Blockchain',
  hashing: 'Computing hash...',
  ipfs: 'Pinning to IPFS...',
  waiting: 'Confirm in MetaMask...',
  mining: 'Confirming... block pending',
  done: null, // dynamic
};

const STEPS = ['Hash', 'IPFS', 'Blockchain'];

// Document SVG icon
function DocIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="4" width="28" height="36" rx="2" stroke="#1E2330" strokeWidth="2"/>
      <rect x="8" y="4" width="28" height="36" rx="2" stroke="#2A3048" strokeWidth="1.5"/>
      <path d="M28 4v10h8" stroke="#2A3048" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="14" y1="20" x2="30" y2="20" stroke="#374151" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="14" y1="26" x2="30" y2="26" stroke="#374151" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="14" y1="32" x2="22" y2="32" stroke="#374151" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="13" stroke="#10B981" strokeWidth="1.5" opacity="0.4"/>
      <polyline points="8,14 12,18 20,10" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  );
}

function Spinner() {
  return (
    <div
      className="spinner w-6 h-6 rounded-full border-2"
      style={{ borderColor: '#1E2330', borderTopColor: '#00E5FF' }}
    />
  );
}

// Input styles
const inputStyle = {
  width: '100%',
  background: '#0D0F14',
  border: '1px solid #1E2330',
  color: '#F1F5F9',
  padding: '10px 12px',
  fontSize: '14px',
  borderRadius: '4px',
  fontFamily: 'Inter, sans-serif',
  outline: 'none',
  transition: 'border-color 0.15s',
};

const labelStyle = {
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  color: '#64748B',
  marginBottom: '6px',
  display: 'block',
};

export default function Register({ wallet, isDemo }) {
  const { provider, isConnected } = wallet;
  const { registerDocument } = useContract(provider, isDemo);
  const fileHash = useFileHash();

  const [form, setForm] = useState({ name: '', type: 'academic', ownerName: '', notes: '' });
  const [submitStage, setSubmitStage] = useState('idle');
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [activeStep, setActiveStep] = useState(0); // 0=none, 1=hash, 2=ipfs, 3=blockchain
  const [focusedField, setFocusedField] = useState(null);

  const handleFormChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileHash.hash) return;
    if (!isConnected && !isDemo) {
      setSubmitError('Please connect your wallet first.');
      return;
    }

    setSubmitError(null);
    setResult(null);

    try {
      // Step 1: hash already done
      setSubmitStage('hashing');
      setActiveStep(1);
      await new Promise(r => setTimeout(r, 600));

      // Step 2: IPFS
      setSubmitStage('ipfs');
      setActiveStep(2);
      await new Promise(r => setTimeout(r, isDemo ? 800 : 500));

      // Step 3: blockchain
      setSubmitStage('waiting');
      setActiveStep(3);

      const res = await registerDocument({
        hash: fileHash.hash,
        name: form.name || 'Untitled Document',
        type: DOC_TYPES.find(d => d.value === form.type)?.label || form.type,
        ownerName: form.ownerName,
        notes: form.notes,
      });

      setSubmitStage('mining');
      await new Promise(r => setTimeout(r, 500));

      setResult(res);
      setSubmitStage('done');
    } catch (err) {
      setSubmitError(
        err?.code === 4001 ? 'Transaction rejected in MetaMask.' :
        err?.message?.includes('insufficient') ? 'Insufficient MATIC for gas.' :
        err?.message || 'Transaction failed. Please try again.'
      );
      setSubmitStage('idle');
      setActiveStep(0);
    }
  };

  const handleReset = () => {
    fileHash.reset();
    setForm({ name: '', type: 'academic', ownerName: '', notes: '' });
    setSubmitStage('idle');
    setResult(null);
    setSubmitError(null);
    setActiveStep(0);
  };

  const canSubmit = fileHash.hash && submitStage === 'idle';

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Page header */}
      <div className="px-6 py-5 border-b shrink-0" style={{ borderColor: '#1E2330' }}>
        <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#64748B', letterSpacing: '0.1em' }}>
          Register
        </p>
        <h1 className="text-2xl font-semibold" style={{ color: '#F1F5F9' }}>Register Document</h1>
      </div>

      <div className="flex-1 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl">
          {/* LEFT — Upload Zone */}
          <div>
            <p style={labelStyle}>Document File</p>
            <input
              ref={fileHash.inputRef}
              type="file"
              accept=".pdf,.docx,.jpg,.jpeg,.png"
              className="hidden"
              onChange={fileHash.handleInputChange}
            />

            {/* Drop zone */}
            <div
              onClick={fileHash.fileState === FILE_STATE.IDLE || fileHash.fileState === FILE_STATE.ERROR ? fileHash.openFilePicker : undefined}
              onDrop={fileHash.handleDrop}
              onDragOver={fileHash.handleDragOver}
              onDragLeave={fileHash.handleDragLeave}
              className="relative flex flex-col items-center justify-center transition-all"
              style={{
                minHeight: '260px',
                border: `2px dashed ${fileHash.isDragging ? '#00E5FF' : fileHash.fileState === FILE_STATE.ERROR ? '#F43F5E' : '#1E2330'}`,
                borderRadius: '4px',
                background: fileHash.isDragging ? 'rgba(0,229,255,0.04)' : '#0D0F14',
                cursor: fileHash.fileState === FILE_STATE.IDLE || fileHash.fileState === FILE_STATE.ERROR ? 'pointer' : 'default',
                transition: 'border-color 0.2s, background 0.2s',
              }}
            >
              {/* IDLE */}
              {fileHash.fileState === FILE_STATE.IDLE && (
                <div className="flex flex-col items-center gap-3 text-center px-6">
                  <DocIcon />
                  <div>
                    <p style={{ fontSize: '16px', color: '#F1F5F9', fontWeight: 500 }}>Drop your document here</p>
                    <p className="mt-1" style={{ fontSize: '14px', color: '#64748B' }}>or click to browse</p>
                    <p className="mt-2" style={{ fontSize: '12px', color: '#374151' }}>Accepts PDF, DOCX, JPG, PNG</p>
                  </div>
                </div>
              )}

              {/* HASHING */}
              {fileHash.fileState === FILE_STATE.HASHING && (
                <div className="flex flex-col items-center gap-3 text-center px-6">
                  <Spinner />
                  <p style={{ fontSize: '14px', color: '#94A3B8' }}>Computing SHA-256...</p>
                  <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: '#64748B' }}>
                    {fileHash.file?.name}
                  </p>
                </div>
              )}

              {/* READY */}
              {fileHash.fileState === FILE_STATE.READY && (
                <div className="flex flex-col gap-4 w-full px-6">
                  <div className="flex items-center gap-3">
                    <CheckIcon />
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate" style={{ color: '#F1F5F9' }}>{fileHash.file?.name}</p>
                      <p className="text-xs" style={{ color: '#64748B' }}>{fileHash.fileSize}</p>
                    </div>
                  </div>
                  <div
                    className="p-3 rounded border"
                    style={{ background: '#0A0C10', borderColor: '#1E2330', borderRadius: '4px' }}
                  >
                    <p className="text-xs mb-1" style={{ color: '#64748B', letterSpacing: '0.05em' }}>SHA-256</p>
                    <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#00E5FF', wordBreak: 'break-all' }}>
                      {fileHash.hash}
                    </p>
                  </div>
                  <div className="flex items-start gap-2 text-xs" style={{ color: '#374151' }}>
                    <span style={{ fontSize: '14px' }}>🔒</span>
                    <span>File stays on your device. Only the hash is sent to blockchain.</span>
                  </div>
                  <button
                    onClick={fileHash.reset}
                    className="text-xs self-start hover:opacity-70 transition-opacity"
                    style={{ color: '#64748B', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    ← Change file
                  </button>
                </div>
              )}

              {/* ERROR */}
              {fileHash.fileState === FILE_STATE.ERROR && (
                <div className="flex flex-col items-center gap-3 text-center px-6">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F43F5E" strokeWidth="1.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  <p style={{ fontSize: '14px', color: '#F43F5E' }}>{fileHash.error}</p>
                  <p style={{ fontSize: '12px', color: '#64748B' }}>Click to try again</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — Form or Success */}
          <div>
            {result ? (
              /* SUCCESS STATE */
              <div className="flex flex-col items-center gap-6 py-8 fade-in">
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <polyline points="7,16 13,22 25,10" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#10B981' }}>Registered Successfully</p>
                  <p
                    className="font-bold"
                    style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '28px', color: '#00E5FF' }}
                  >
                    {result.id}
                  </p>
                </div>
                <div className="w-full space-y-3 p-4 border rounded" style={{ borderColor: '#1E2330', background: '#0D0F14', borderRadius: '4px' }}>
                  <div>
                    <p style={{ ...labelStyle }}>Block Number</p>
                    <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', color: '#94A3B8' }}>
                      {formatBlock(result.blockNumber)}
                    </p>
                  </div>
                  <div>
                    <p style={labelStyle}>Timestamp</p>
                    <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', color: '#94A3B8' }}>
                      {formatTimestamp(result.timestamp)}
                    </p>
                  </div>
                  <div>
                    <p style={labelStyle}>Transaction Hash</p>
                    <p className="break-all" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#64748B' }}>
                      {result.txHash}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 w-full">
                  <button
                    onClick={handleReset}
                    className="flex-1 py-2.5 text-sm font-medium border rounded transition-colors hover:bg-white/5"
                    style={{ borderColor: '#1E2330', color: '#94A3B8', borderRadius: '4px' }}
                  >
                    Register Another
                  </button>
                  {result.txHash && result.txHash !== '0x0000000000000000000000000000000000000000000000000000000000000000' && (
                    <a
                      href={polygonscanTx(result.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 text-sm font-medium text-center rounded transition-colors hover:opacity-80"
                      style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.25)', color: '#00E5FF', borderRadius: '4px' }}
                    >
                      View on Polygonscan ↗
                    </a>
                  )}
                </div>
              </div>
            ) : (
              /* FORM STATE */
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Document Name */}
                <div>
                  <label style={labelStyle} htmlFor="doc-name">Document Name</label>
                  <input
                    id="doc-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="e.g. University Degree 2024"
                    style={{
                      ...inputStyle,
                      borderColor: focusedField === 'name' ? '#00E5FF' : '#1E2330',
                    }}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    required
                  />
                </div>

                {/* Document Type */}
                <div>
                  <label style={labelStyle} htmlFor="doc-type">Document Type</label>
                  <select
                    id="doc-type"
                    name="type"
                    value={form.type}
                    onChange={handleFormChange}
                    style={{
                      ...inputStyle,
                      borderColor: focusedField === 'type' ? '#00E5FF' : '#1E2330',
                      appearance: 'none',
                    }}
                    onFocus={() => setFocusedField('type')}
                    onBlur={() => setFocusedField(null)}
                  >
                    {DOC_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                {/* Owner Name */}
                <div>
                  <label style={labelStyle} htmlFor="owner-name">Owner Name</label>
                  <input
                    id="owner-name"
                    name="ownerName"
                    type="text"
                    value={form.ownerName}
                    onChange={handleFormChange}
                    placeholder="Full legal name"
                    style={{
                      ...inputStyle,
                      borderColor: focusedField === 'ownerName' ? '#00E5FF' : '#1E2330',
                    }}
                    onFocus={() => setFocusedField('ownerName')}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>

                {/* Notes */}
                <div>
                  <label style={labelStyle} htmlFor="notes">Notes <span style={{ color: '#374151', textTransform: 'none', letterSpacing: 0, fontSize: '11px' }}>(optional)</span></label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleFormChange}
                    rows={3}
                    placeholder="Additional context about this document..."
                    style={{
                      ...inputStyle,
                      borderColor: focusedField === 'notes' ? '#00E5FF' : '#1E2330',
                      resize: 'vertical',
                      minHeight: '80px',
                    }}
                    onFocus={() => setFocusedField('notes')}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>

                {/* Step progress */}
                <div className="flex items-center gap-2">
                  {STEPS.map((step, i) => {
                    const stepNum = i + 1;
                    const isActive = activeStep === stepNum;
                    const isDone = activeStep > stepNum || submitStage === 'done';
                    return (
                      <div key={step} className="flex items-center gap-2 flex-1">
                        <div
                          className="flex items-center gap-1.5 flex-1 px-2 py-1.5 rounded text-xs transition-all"
                          style={{
                            background: isDone ? 'rgba(16,185,129,0.1)' : isActive ? 'rgba(0,229,255,0.08)' : '#0D0F14',
                            border: `1px solid ${isDone ? 'rgba(16,185,129,0.3)' : isActive ? 'rgba(0,229,255,0.3)' : '#1E2330'}`,
                            color: isDone ? '#10B981' : isActive ? '#00E5FF' : '#374151',
                            borderRadius: '4px',
                            justifyContent: 'center',
                          }}
                        >
                          {isDone ? '✓ ' : ''}{stepNum}. {step}
                        </div>
                        {i < STEPS.length - 1 && (
                          <span style={{ color: '#1E2330', fontSize: '10px' }}>→</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Error message */}
                {submitError && (
                  <div
                    className="px-3 py-2 text-sm border rounded"
                    style={{ background: 'rgba(244,63,94,0.08)', borderColor: 'rgba(244,63,94,0.3)', color: '#F43F5E', borderRadius: '4px' }}
                  >
                    {submitError}
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full py-3 text-sm font-semibold tracking-wide transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    background: canSubmit ? 'linear-gradient(135deg, #00E5FF 0%, #00B8CC 100%)' : '#1E2330',
                    color: canSubmit ? '#000' : '#374151',
                    borderRadius: '4px',
                    border: 'none',
                  }}
                >
                  {submitStage === 'idle' && SUBMIT_STAGES.idle}
                  {submitStage === 'hashing' && (
                    <span className="flex items-center justify-center gap-2">
                      <span className="spinner inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                      {SUBMIT_STAGES.hashing}
                    </span>
                  )}
                  {submitStage === 'ipfs' && (
                    <span className="flex items-center justify-center gap-2">
                      <span className="spinner inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                      {SUBMIT_STAGES.ipfs}
                    </span>
                  )}
                  {submitStage === 'waiting' && (
                    <span className="flex items-center justify-center gap-2">
                      <span className="spinner inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                      {SUBMIT_STAGES.waiting}
                    </span>
                  )}
                  {submitStage === 'mining' && (
                    <span className="flex items-center justify-center gap-2">
                      <span className="spinner inline-block w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                      {SUBMIT_STAGES.mining}
                    </span>
                  )}
                  {submitStage === 'done' && `✓ Registered — ID: ${result?.id}`}
                </button>

                {!fileHash.hash && (
                  <p className="text-xs text-center" style={{ color: '#374151' }}>
                    Upload a document first to enable registration
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
