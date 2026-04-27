const RANK = [
  { icon: '👑', bg: '#ca8a04', shadow: '#854d0e', label: 'MVP' },
  { icon: '🥈', bg: '#64748b', shadow: '#334155', label: '' },
  { icon: '🥉', bg: '#92400e', shadow: '#451a03', label: '' },
];

export default function Leaderboard({ players, totalQuestions }) {
  if (!players?.length) return (
    <div className="flex flex-col w-full items-center justify-center py-6">
      <p className="text-white/40 font-mono text-sm">尚無玩家資料</p>
    </div>
  );

  return (
    <div className="flex flex-col w-full">
      <h3 className="text-white font-black text-center mb-3 tracking-widest"
          style={{ fontFamily: 'monospace', fontSize: '14px', letterSpacing: '3px' }}>
        ── 結算排行榜 ──
      </h3>

      <div className="flex flex-col gap-2">
        {players.map((p, i) => {
          const rank = RANK[i] || { icon: `${i + 1}`, bg: '#1e1b4b', shadow: '#0f0d2e', label: '' };
          const isMvp = i === 0;

          return (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 text-white font-bold"
              style={{
                backgroundColor: rank.bg,
                border: `3px solid rgba(0,0,0,${isMvp ? '0.4' : '0.25'})`,
                boxShadow: `0 5px 0 ${rank.shadow}`,
                borderRadius: '4px',
                fontFamily: 'monospace',
                transform: isMvp ? 'scale(1.03)' : 'scale(1)',
              }}
            >
              <span className="text-xl w-7 text-center shrink-0">{rank.icon}</span>
              <span className="flex-1 truncate text-sm">{p.nickname}</span>
              {rank.label && (
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded shrink-0"
                      style={{ borderRadius: '2px' }}>
                  {rank.label}
                </span>
              )}
              <span className="font-black text-sm shrink-0">
                {p.score}
                {totalQuestions ? (
                  <span className="font-normal text-white/60"> /{totalQuestions}</span>
                ) : ' 分'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
