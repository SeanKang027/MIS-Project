import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import MonsterCanvas from '../components/MonsterCanvas';
import { pixelBtn } from '../utils/pixelStyle';

const BTN_CFG = [
  { icon: '▲', bg: '#e74c3c', shadow: '#922b21' },
  { icon: '◆', bg: '#2980b9', shadow: '#1a5276' },
  { icon: '●', bg: '#f39c12', shadow: '#9a6005' },
  { icon: '■', bg: '#27ae60', shadow: '#1a6e3c' },
];

export default function TeacherPage() {
  const nav = useNavigate();
  const [phase, setPhase] = useState('setup'); // setup|lobby|question|result|gameover
  const [roomCode, setRoomCode] = useState('');
  const [dungeonName, setDungeonName] = useState('');
  const [players, setPlayers] = useState([]);
  const [question, setQuestion] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [qTotal, setQTotal] = useState(0);
  const [timer, setTimer] = useState(20);
  const [result, setResult] = useState(null);
  const [monsterHp, setMonsterHp] = useState(0);
  const [maxHp, setMaxHp] = useState(0);
  const [monsterEvent, setMonsterEvent] = useState(null);
  const [gameOver, setGameOver] = useState(null);
  const timerRef = useRef(null);

  // ── Socket setup ──────────────────────────────────────────────────────
  useEffect(() => {
    socket.connect();

    socket.on('room-update', ({ players }) => setPlayers(players));

    socket.on('question-start', (data) => {
      setQuestion(data);
      setQIndex(data.index);
      setQTotal(data.total);
      setMonsterHp(data.monsterHp);
      setMaxHp(data.maxHp);
      setResult(null);
      setMonsterEvent(null);
      setPhase('question');
      setTimer(data.timeLimit);
    });

    socket.on('question-result', (data) => {
      setResult(data);
      setMonsterHp(data.monsterHp);
      setMonsterEvent('hit');
      setPhase('result');
      clearInterval(timerRef.current);
    });

    socket.on('game-over', (data) => {
      setGameOver(data);
      setMonsterEvent(data.win ? 'win' : 'lose');
      setPhase('gameover');
    });

    return () => {
      socket.off('room-update');
      socket.off('question-start');
      socket.off('question-result');
      socket.off('game-over');
      socket.disconnect();
    };
  }, []);

  // ── Client-side countdown ─────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'question') return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(t => (t <= 1 ? (clearInterval(timerRef.current), 0) : t - 1));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, qIndex]);

  // ── Actions ───────────────────────────────────────────────────────────
  const createRoom = () => {
    socket.emit('create-room', { setId: 1 }, (res) => {
      if (res.error) return alert(res.error);
      setRoomCode(res.code);
      setDungeonName(res.dungeonName);
      setMonsterHp(res.maxHp);
      setMaxHp(res.maxHp);
      setPhase('lobby');
    });
  };

  const startGame = () => {
    if (players.length === 0) return alert('還沒有學生加入！');
    socket.emit('start-game', { code: roomCode });
  };

  const nextQuestion = () => {
    socket.emit('next-question', { code: roomCode });
  };

  // ── Render ────────────────────────────────────────────────────────────

  if (phase === 'setup') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-8">
      <h1 className="text-white font-black text-3xl" style={{ fontFamily: 'monospace' }}>老師控制台</h1>
      <button onClick={createRoom} className="px-12 py-5 text-xl" style={pixelBtn('#9b59b6', '#7d3c98')}>
        ✚ 創建房間
      </button>
      <button onClick={() => nav('/')} className="text-white/40 text-sm font-mono hover:text-white/70">
        ← 返回
      </button>
    </div>
  );

  if (phase === 'lobby') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <p className="text-purple-400 font-mono text-sm mb-2">{dungeonName}</p>
        <p className="text-white/50 font-mono text-sm mb-4">請學生輸入房間號加入</p>
        <div className="bg-white text-[#1a1a2e] font-black text-6xl px-10 py-6 tracking-widest"
             style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', fontFamily: 'monospace' }}>
          {roomCode}
        </div>
      </div>

      <div className="w-full max-w-sm">
        <p className="text-white/60 font-mono text-sm mb-3">已加入玩家 ({players.length})</p>
        <div className="flex flex-wrap gap-2">
          {players.map((p, i) => (
            <span key={i} className="bg-purple-700 text-white px-3 py-1 font-mono text-sm"
                  style={{ border: '2px solid #3b0764', borderRadius: '2px' }}>
              ⚔ {p.nickname}
            </span>
          ))}
          {players.length === 0 && <p className="text-white/30 font-mono text-sm">等待學生加入...</p>}
        </div>
      </div>

      <button onClick={startGame} className="px-12 py-4 text-xl" style={pixelBtn('#27ae60', '#1a6e3c')}>
        ▶ 開始遊戲
      </button>
    </div>
  );

  // ── Game phases (question / result / gameover) ─────────────────────────
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center p-4 gap-4">
      {/* Header */}
      <div className="w-full max-w-3xl flex justify-between items-center pt-1">
        <p className="text-white/50 font-mono text-xs">{dungeonName}</p>
        <p className="text-white font-mono text-xs">{qIndex + 1} / {qTotal}</p>
      </div>

      {/* Monster */}
      <MonsterCanvas hp={monsterHp} maxHp={maxHp} monsterEvent={monsterEvent} />

      {/* Question / Result panel */}
      <div className="w-full max-w-3xl">

        {phase === 'question' && question && (
          <>
            {/* Timer */}
            <div className="flex justify-center mb-3">
              <div className={`w-14 h-14 flex items-center justify-center font-black text-2xl ${timer <= 5 ? 'text-red-400' : 'text-white'}`}
                   style={{ fontFamily: 'monospace', border: `4px solid ${timer <= 5 ? '#ef4444' : '#4c1d95'}`,
                            boxShadow: `0 4px 0 ${timer <= 5 ? '#991b1b' : '#2e1065'}`, borderRadius: '4px',
                            backgroundColor: timer <= 5 ? '#450a0a' : '#1e1b4b' }}>
                {timer}
              </div>
            </div>

            {/* Question */}
            <div className="bg-white p-5 mb-4"
                 style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
              <p className="font-bold text-center leading-relaxed" style={{ fontFamily: 'monospace' }}>
                {question.question}
              </p>
            </div>

            {/* Options display (read-only for teacher) */}
            <div className="grid grid-cols-2 gap-3">
              {BTN_CFG.map((b, i) => (
                <div key={i} className="flex items-center gap-2 p-3 text-white text-sm"
                     style={{ backgroundColor: b.bg, border: '3px solid rgba(0,0,0,0.3)',
                              boxShadow: `0 5px 0 ${b.shadow}`, borderRadius: '4px', fontFamily: 'monospace' }}>
                  <span className="text-lg shrink-0">{b.icon}</span>
                  <span>{question.options[i]}</span>
                </div>
              ))}
            </div>

            <p className="text-center text-white/40 font-mono text-xs mt-3">等待學生作答...</p>
          </>
        )}

        {phase === 'result' && result && (
          <div className="bg-white p-5" style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
            {/* Correct answer highlight */}
            <p className="font-black text-lg mb-3" style={{ fontFamily: 'monospace' }}>
              ✓ 正確答案：{['A','B','C','D'][result.correctIndex]}
            </p>

            {/* Answer distribution */}
            <div className="flex flex-col gap-1 mb-4">
              {BTN_CFG.map((b, i) => {
                const count = result.answerCounts[i];
                const pct = result.playerCount > 0 ? Math.round((count / result.playerCount) * 100) : 0;
                return (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 font-mono text-sm font-bold" style={{ color: b.bg }}>{b.icon}</span>
                    <div className="flex-1 h-5 bg-gray-100 relative overflow-hidden" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
                      <div className="h-full transition-all" style={{
                        width: `${pct}%`,
                        backgroundColor: i === result.correctIndex ? '#22c55e' : b.bg,
                      }} />
                    </div>
                    <span className="font-mono text-xs w-10 text-right">{count}人 {pct}%</span>
                  </div>
                );
              })}
            </div>

            {/* Damage dealt */}
            <div className="flex items-center gap-2 mb-4 p-2 bg-gray-50" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
              <span className="text-xl">💥</span>
              <span className="font-mono text-sm">
                傷害 <strong className="text-red-600">{result.damage}</strong> 點 ·
                答對率 <strong>{Math.round(result.correctRate * 100)}%</strong>
              </span>
            </div>

            {/* Explanation */}
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{result.explanation}</p>

            {!result.isLast ? (
              <button onClick={nextQuestion} className="px-6 py-3 text-white font-black"
                      style={pixelBtn('#9b59b6', '#7d3c98')}>
                下一題 →
              </button>
            ) : (
              <button onClick={nextQuestion} className="px-6 py-3 text-white font-black"
                      style={pixelBtn('#e74c3c', '#922b21')}>
                查看結果 →
              </button>
            )}
          </div>
        )}

        {phase === 'gameover' && gameOver && (
          <div className="bg-white p-6 text-center" style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
            <p className="text-4xl mb-3">{gameOver.win ? '🏆' : '💀'}</p>
            <h2 className="text-2xl font-black mb-2" style={{ fontFamily: 'monospace' }}>
              {gameOver.win ? '擊殺成功！' : '擊殺失敗'}
            </h2>
            <p className="text-gray-500 font-mono text-sm mb-6">
              總傷害 {gameOver.totalDamage} / {gameOver.maxHp}
            </p>
            <button onClick={() => nav('/')} className="px-8 py-3 text-white font-black" style={pixelBtn('#9b59b6', '#7d3c98')}>
              返回首頁
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
