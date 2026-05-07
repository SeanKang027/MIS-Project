import { useEffect, useState } from 'react';

const RANK_STYLE = [
  { bg: '#ca8a04', shadow: '#854d0e', icon: '👑' },
  { bg: '#64748b', shadow: '#334155', icon: '🥈' },
  { bg: '#92400e', shadow: '#451a03', icon: '🥉' },
  { bg: '#312e81', shadow: '#1e1b4b', icon: null },
  { bg: '#312e81', shadow: '#1e1b4b', icon: null },
];

export default function MidGameLeaderboard({ players }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 30);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-col w-full h-full"
         style={{ background: 'rgba(0,0,0,0.35)', border: '3px solid rgba(255,255,255,0.1)', borderRadius: '4px', padding: '12px' }}>
      <h3
        className="text-white/60 font-black text-center mb-3"
        style={{ fontFamily: 'monospace', fontSize: '11px', letterSpacing: '2px' }}
      >
        ── 即時排行 Top 5 ──
      </h3>

      {!players?.length ? (
        <p className="text-white/30 font-mono text-xs text-center py-4">尚無資料</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {players.map((p, i) => {
            const rs = RANK_STYLE[i] ?? RANK_STYLE[3];
            const rc = p.rankChange;
            return (
              <div
                key={p.nickname}
                className="flex items-center gap-2 px-2 py-2 text-white"
                style={{
                  backgroundColor: rs.bg,
                  border: '2px solid rgba(0,0,0,0.3)',
                  boxShadow: `0 3px 0 ${rs.shadow}`,
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  opacity: show ? 1 : 0,
                  transform: show ? 'translateX(0)' : 'translateX(20px)',
                  transition: `opacity 0.25s ${i * 0.07}s ease, transform 0.25s ${i * 0.07}s ease`,
                }}
              >
                <span className="text-sm w-5 text-center shrink-0">
                  {rs.icon ?? (i + 1)}
                </span>
                <span className="flex-1 truncate text-xs font-bold">{p.nickname}</span>
                {rc != null && rc !== 0 && (
                  <span
                    className="text-xs font-black shrink-0"
                    style={{
                      color: rc > 0 ? '#86efac' : '#fca5a5',
                      animation: 'midlb-pop 0.4s ease',
                    }}
                  >
                    {rc > 0 ? `↑${rc}` : `↓${Math.abs(rc)}`}
                  </span>
                )}
                <span className="text-xs font-black shrink-0 ml-1">{p.score}</span>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes midlb-pop {
          0%   { transform: scale(1.6); opacity: 0; }
          60%  { transform: scale(0.9); opacity: 1; }
          100% { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}
