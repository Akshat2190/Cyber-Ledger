/**
 * StatusBadge.jsx
 * Renders a colored status pill or type badge.
 */

const STATUS_CONFIG = {
  active: { label: 'Active', bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.3)' },
  revoked: { label: 'Revoked', bg: 'rgba(244,63,94,0.12)', color: '#F43F5E', border: 'rgba(244,63,94,0.3)' },
  valid: { label: 'Verified', bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.3)' },
  tampered: { label: 'Tampered', bg: 'rgba(244,63,94,0.12)', color: '#F43F5E', border: 'rgba(244,63,94,0.3)' },
  not_found: { label: 'Not Found', bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.3)' },
};

const TYPE_CONFIG = {
  academic: { label: 'Academic', color: '#818CF8', bg: 'rgba(129,140,248,0.1)', border: 'rgba(129,140,248,0.25)' },
  legal: { label: 'Legal', color: '#34D399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.25)' },
  medical: { label: 'Medical', color: '#F87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)' },
  government: { label: 'Government', color: '#60A5FA', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.25)' },
  corporate: { label: 'Corporate', color: '#FBBF24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.25)' },
};

export default function StatusBadge({ status, type, className = '' }) {
  const config = status
    ? STATUS_CONFIG[status] || STATUS_CONFIG.active
    : type
    ? TYPE_CONFIG[type] || TYPE_CONFIG.corporate
    : null;

  if (!config) return null;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${className}`}
      style={{
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        fontFamily: 'Inter, sans-serif',
        letterSpacing: '0.02em',
      }}
    >
      {config.label}
    </span>
  );
}
