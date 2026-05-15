/**
 * Dashboard.jsx
 * Protected page showing user's registered documents.
 * Stats row, filter tabs, search, document table.
 */
import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { DEMO_DOCUMENTS, DEMO_STATS } from '../utils/demoData';
import { formatAddress, formatDate, formatBlock } from '../utils/formatAddress';
import { polygonscanTx, polygonscanAddress } from '../utils/contractConfig';

const TYPE_TABS = ['All', 'Academic', 'Legal', 'Medical', 'Government', 'Corporate'];

const TYPE_MAP = {
  academic: 'Academic',
  legal: 'Legal',
  medical: 'Medical',
  government: 'Government',
  corporate: 'Corporate',
};

function StatCard({ value, label }) {
  return (
    <div
      className="flex flex-col gap-1 px-5 py-4 border"
      style={{
        background: '#13161D',
        borderColor: '#1E2330',
        borderRadius: '4px',
        flex: '1',
        minWidth: '120px',
      }}
    >
      <span
        className="font-bold"
        style={{ fontSize: '28px', color: '#F1F5F9', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}
      >
        {value}
      </span>
      <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </span>
    </div>
  );
}

export default function Dashboard({ wallet, isDemo }) {
  const navigate = useNavigate();
  const { address, isConnected } = wallet;

  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [revoking, setRevoking] = useState(null);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [focusSearch, setFocusSearch] = useState(false);

  // Use demo data in demo mode or when not connected
  const documents = (isDemo || !isConnected) ? DEMO_DOCUMENTS : DEMO_DOCUMENTS;
  const stats = DEMO_STATS;

  const filtered = useMemo(() => {
    let list = documents;
    if (activeTab !== 'All') {
      list = list.filter(d => TYPE_MAP[d.typeCode] === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q)
      );
    }
    return list;
  }, [documents, activeTab, search]);

  const handleRevoke = async (doc) => {
    if (confirmRevoke !== doc.id) {
      setConfirmRevoke(doc.id);
      return;
    }
    setRevoking(doc.id);
    setConfirmRevoke(null);
    await new Promise(r => setTimeout(r, 1500));
    setRevoking(null);
    // In real app, would call revokeDocument and refresh
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div
        className="px-6 py-4 border-b shrink-0 flex items-center justify-between gap-4"
        style={{ borderColor: '#1E2330' }}
      >
        <div>
          <p className="text-xs uppercase tracking-widest mb-0.5" style={{ color: '#64748B', letterSpacing: '0.1em' }}>
            Dashboard
          </p>
          <h1 className="text-2xl font-semibold" style={{ color: '#F1F5F9' }}>My Documents</h1>
        </div>
        <div className="flex items-center gap-3">
          {address && (
            <div className="flex items-center gap-2">
              <a
                href={polygonscanAddress(address)}
                target="_blank"
                rel="noopener noreferrer"
                title={address}
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '12px',
                  color: '#00E5FF',
                  textDecoration: 'none',
                }}
                className="hover:opacity-70 transition-opacity"
              >
                {formatAddress(address, 8, 6)}
              </a>
              <span
                className="px-2 py-0.5 text-xs rounded-full"
                style={{
                  background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.25)',
                  color: '#10B981',
                  fontSize: '10px',
                  letterSpacing: '0.05em',
                }}
              >
                Polygon Amoy
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6">
        {/* Stats row */}
        <div className="flex gap-4">
          <StatCard value={stats.totalDocuments} label="Documents" />
          <StatCard value={stats.verifiedToday} label="Verified Today" />
          <StatCard value={stats.tamperedCaught} label="Tampered Caught" />
        </div>

        {/* Filter tabs + search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto">
            {TYPE_TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-3 py-1.5 text-xs rounded transition-all whitespace-nowrap"
                style={{
                  background: activeTab === tab ? 'rgba(0,229,255,0.08)' : 'transparent',
                  border: `1px solid ${activeTab === tab ? 'rgba(0,229,255,0.3)' : 'transparent'}`,
                  color: activeTab === tab ? '#00E5FF' : '#64748B',
                  borderLeft: activeTab === tab ? '3px solid #00E5FF' : '1px solid transparent',
                  borderRadius: '4px',
                  fontWeight: activeTab === tab ? 500 : 400,
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => setFocusSearch(true)}
            onBlur={() => setFocusSearch(false)}
            style={{
              background: '#0D0F14',
              border: `1px solid ${focusSearch ? '#00E5FF' : '#1E2330'}`,
              color: '#F1F5F9',
              padding: '7px 12px',
              fontSize: '13px',
              borderRadius: '4px',
              outline: 'none',
              minWidth: '200px',
              fontFamily: 'Inter, sans-serif',
              transition: 'border-color 0.15s',
            }}
          />
        </div>

        {/* Document table */}
        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="8" y="6" width="32" height="36" rx="3" stroke="#1E2330" strokeWidth="2"/>
              <path d="M30 6v12h10" stroke="#1E2330" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="16" y1="22" x2="32" y2="22" stroke="#1E2330" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="16" y1="28" x2="28" y2="28" stroke="#1E2330" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <div className="text-center">
              <p style={{ color: '#64748B', fontSize: '14px' }}>No documents registered yet.</p>
              <Link
                to="/register"
                className="mt-2 inline-block text-sm hover:opacity-70 transition-opacity"
                style={{ color: '#00E5FF' }}
              >
                Register your first document →
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1E2330' }}>
                  {['ID', 'Name', 'Type', 'Registered', 'Status', 'Actions'].map(col => (
                    <th
                      key={col}
                      className="text-left pb-2 pr-4"
                      style={{
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#64748B',
                        fontWeight: 500,
                        paddingBottom: '10px',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc, i) => (
                  <tr
                    key={doc.id}
                    className="transition-colors group"
                    style={{
                      borderBottom: '1px solid #1E2330',
                      background: i % 2 === 0 ? 'transparent' : 'rgba(19,22,29,0.4)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1A1E2A'}
                    onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(19,22,29,0.4)'}
                  >
                    {/* ID */}
                    <td className="py-3 pr-4">
                      <a
                        href={doc.txHash ? polygonscanTx(doc.txHash) : '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '12px',
                          color: '#00E5FF',
                          textDecoration: 'none',
                        }}
                        className="hover:opacity-70 transition-opacity"
                      >
                        {doc.id}
                      </a>
                    </td>

                    {/* Name */}
                    <td className="py-3 pr-4">
                      <span className="text-sm" style={{ color: '#F1F5F9', maxWidth: '200px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.name}
                      </span>
                      {doc.notes && (
                        <span className="text-xs block mt-0.5" style={{ color: '#374151', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.notes}
                        </span>
                      )}
                    </td>

                    {/* Type */}
                    <td className="py-3 pr-4">
                      <StatusBadge type={doc.typeCode} />
                    </td>

                    {/* Registered */}
                    <td className="py-3 pr-4">
                      <span className="text-sm" style={{ color: '#64748B' }}>{formatDate(doc.timestamp)}</span>
                    </td>

                    {/* Status */}
                    <td className="py-3 pr-4">
                      <StatusBadge status={doc.status} />
                    </td>

                    {/* Actions */}
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          to="/verify"
                          className="text-xs transition-opacity hover:opacity-70"
                          style={{ color: '#00E5FF' }}
                        >
                          Verify
                        </Link>
                        {doc.status !== 'revoked' && (
                          <button
                            onClick={() => handleRevoke(doc)}
                            disabled={revoking === doc.id}
                            className="text-xs transition-opacity hover:opacity-70 disabled:opacity-40"
                            style={{
                              color: confirmRevoke === doc.id ? '#F43F5E' : '#64748B',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            {revoking === doc.id ? 'Revoking...' : confirmRevoke === doc.id ? 'Confirm?' : 'Revoke'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
