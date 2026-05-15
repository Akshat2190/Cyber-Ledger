/**
 * TerminalBlock.jsx
 * Animated terminal-style output block for the Landing page.
 * Lines appear sequentially with a typewriter effect.
 */
import { useState, useEffect } from 'react';

const LINES = [
  { text: '> CYBERLEDGER VERIFICATION ENGINE v1.0', delay: 0, color: '#64748B' },
  { text: '> DOCUMENT HASH COMPUTED', delay: 400, color: '#94A3B8' },
  { text: '> SHA-256: a3f8b2c1d4e5f678...9f21', delay: 900, color: '#00E5FF' },
  { text: '> QUERYING POLYGON AMOY TESTNET...', delay: 1500, color: '#94A3B8' },
  { text: '> BLOCK: #12,847,392', delay: 2200, color: '#94A3B8' },
  { text: '> CONSENSUS: CONFIRMED (31/31 nodes)', delay: 2700, color: '#94A3B8' },
  { text: '> STATUS: ██ VERIFIED', delay: 3300, color: '#10B981' },
  { text: '> OWNER: 0x742d35Cc...f44e', delay: 3800, color: '#94A3B8' },
  { text: '> TIMESTAMP: 2026-05-14 09:41:22 UTC', delay: 4200, color: '#94A3B8' },
  { text: '> INTEGRITY: INTACT — NO TAMPERING DETECTED', delay: 4700, color: '#10B981' },
];

export default function TerminalBlock() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [restart, setRestart] = useState(0);

  useEffect(() => {
    setVisibleLines(0);
    const timers = LINES.map((_, i) =>
      setTimeout(() => setVisibleLines(prev => Math.max(prev, i + 1)), LINES[i].delay + 300)
    );
    // Restart loop after all lines shown
    const restartTimer = setTimeout(() => setRestart(r => r + 1), 7500);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(restartTimer);
    };
  }, [restart]);

  return (
    <div
      className="w-full h-full rounded-none border font-mono text-sm overflow-hidden"
      style={{
        background: '#0A0C10',
        borderColor: '#1E2330',
        borderRadius: '4px',
        minHeight: '340px',
      }}
    >
      {/* Terminal title bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: '#1E2330' }}>
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#F43F5E', opacity: 0.7 }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#F59E0B', opacity: 0.7 }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#10B981', opacity: 0.7 }} />
        <span className="ml-2 text-xs" style={{ color: '#374151', fontFamily: 'JetBrains Mono, monospace' }}>
          cyberledger — verify
        </span>
      </div>

      {/* Terminal body */}
      <div className="p-4 space-y-1.5">
        {LINES.slice(0, visibleLines).map((line, i) => (
          <div
            key={`${restart}-${i}`}
            className="terminal-line leading-relaxed"
            style={{
              color: line.color,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '12px',
              animationDelay: `${i * 0.03}s`,
            }}
          >
            {line.text}
          </div>
        ))}

        {/* Blinking cursor */}
        {visibleLines > 0 && (
          <div className="flex items-center gap-1 mt-1" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: '#00E5FF' }}>
            <span>&gt;</span>
            <span className="inline-block w-2 h-3.5 cursor-blink" style={{ backgroundColor: '#00E5FF', opacity: 0.85 }} />
          </div>
        )}
      </div>
    </div>
  );
}
