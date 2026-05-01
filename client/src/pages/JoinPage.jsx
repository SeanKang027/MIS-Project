import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import MonsterCanvas from '../components/MonsterCanvas';
import Leaderboard from '../components/Leaderboard';
import MidGameLeaderboard from '../components/MidGameLeaderboard';
import { pixelBtn } from '../utils/pixelStyle';

const BTN_CFG = [
  { icon: '▲', bg: '#e74c3c', shadow: '#922b21' },
  { icon: '◆', bg: '#2980b9', shadow: '#1a5276' },
  { icon: '●', bg: '#f39c12', shadow: '#9a6005' },
  { icon: '■', bg: '#27ae60', shadow: '#1a6e3c' },
];

export default function JoinPage() {
  const nav = useNavigate();
  const [phase, setPhase] = useState('form'); // form|waiting|question|result|gameover
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [err, setErr] = useState('');
  const [dungeonName, setDungeonName] = useState('');
  const [players, setPlayers] = useState([]);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [qTotal, setQTotal] = useState(0);
  const [timer, setTimer] = useState(20);
  const [result, setResult] = useState(null);
  const [monsterHp, setMonsterHp] = useState(0);
  const [maxHp, setMaxHp] = useState(0);
  const [monsterEvent, setMonsterEvent] = useState(null);
  const [gameOver, setGameOver] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [midLeaderboard, setMidLeaderboard] = useState([]);
  const timerRef = useRef(null);
  const roomCode = useRef('');
  const prevLbRef = useRef([]);

  // ── Socket setup ──────────────────────────────────────────────────────
  useEffect(() => {
    socket.connect();

    socket.on('room-update', ({ players }) => setPlayers(players));

    socket.on('question-start', (data) => {
      if (data.index === 0) prevLbRef.current = [];
      setQuestion(data);
      setQIndex(data.index);
      setQTotal(data.total);
      setMonsterHp(data.monsterHp);
      setMaxHp(data.maxHp);
      setSelected(null);
      setResult(null);
      setMonsterEvent(null);
      setPhase('question');
      setTimer(data.timeLimit);
    });

    socket.on('question-result', (data) => {
      const prev = prevLbRef.current;
      const withChanges = (data.leaderboard ?? []).map((p, i) => {
        const prevIdx = prev.findIndex(x => x.nickname === p.nickname);
        const rankChange = prevIdx === -1 ? 0 : prevIdx - i;
        return { ...p, rankChange };
      });
      prevLbRef.current = data.leaderboard ?? [];
      setMidLeaderboard(withChanges);
      setResult(data);
      setMonsterHp(data.monsterHp);
      setMonsterEvent('hit');
      setPhase('result');
      clearInterval(timerRef.current);
    });

    socket.on('game-over', (data) => {
      setGameOver(data);
      setLeaderboard(data.leaderboard ?? []);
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

  // ── Countdown ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'question') return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(t => (t <= 1 ? (clearInterval(timerRef.current), 0) : t - 1));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, qIndex]);

  // ── Actions ───────────────────────────────────────────────────────────
  const join = () => {
    if (!code.trim() || !nickname.trim()) return setErr('請填入房間號和暱稱');
    setErr('');
    socket.emit('join-room', { code: code.trim().toUpperCase(), nickname: nickname.trim() }, (res) => {
      if (res.error) return setErr(res.error);
      roomCode.current = code.trim().toUpperCase();
      setDungeonName(res.dungeonName);
      setMaxHp(res.maxHp);
      setMonsterHp(res.maxHp);
      setPhase('waiting');
    });
  };

  const submitAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    socket.emit('submit-answer', { code: roomCode.current, answerIndex: idx });
  };

  // ── Render ────────────────────────────────────────────────────────────

  if (phase === 'form') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-white font-black text-3xl" style={{ fontFamily: 'monospace' }}>加入遊戲</h1>

      <div className="w-full max-w-xs flex flex-col gap-4">
        <input
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="房間號碼"
          maxLength={6}
          className="px-4 py-3 text-center font-black text-2xl tracking-widest bg-white font-mono"
          style={{ border: '4px solid #3b0764', boxShadow: '4px 4px 0 #3b0764', borderRadius: '4px', outline: 'none' }}
        />
        <input
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          placeholder="你的暱稱"
          maxLength={12}
          className="px-4 py-3 text-center font-bold text-lg bg-white font-mono"
          style={{ border: '4px solid #3b0764', boxShadow: '4px 4px 0 #3b0764', borderRadius: '4px', outline: 'none' }}
        />
        {err && <p className="text-red-400 font-mono text-sm text-center">{err}</p>}
        <button onClick={join} className="py-4 text-xl" style={pixelBtn('#27ae60', '#1a6e3c')}>
          ⚔️ 加入戰鬥
        </button>
        <button onClick={() => nav('/')} className="text-white/40 text-sm font-mono hover:text-white/70">
          ← 返回
        </button>
      </div>
    </div>
  );

  if (phase === 'waiting') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-6 p-6">
      <p className="text-purple-400 font-mono text-sm">{dungeonName}</p>
      <div className="text-white font-black text-4xl animate-pulse" style={{ fontFamily: 'monospace' }}>
        等待開始...
      </div>
      <p className="text-white/40 font-mono text-sm">目前玩家：{players.length} 人</p>
      <div className="flex flex-wrap gap-2 justify-center max-w-sm">
        {players.map((p, i) => (
          <span key={i} className="bg-purple-700 text-white px-3 py-1 font-mono text-sm"
                style={{ border: '2px solid #3b0764', borderRadius: '2px' }}>
            {p.nickname}
          </span>
        ))}
      </div>
    </div>
  );

  // ── Gameover: monster + leaderboard side by side ─────────────────────
  if (phase === 'gameover' && gameOver) return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl flex flex-col md:flex-row gap-6 items-start">
        {/* Left: monster + result */}
        <div className="flex flex-col items-center gap-3 md:w-[400px] shrink-0">
          <MonsterCanvas hp={gameOver.win ? 0 : gameOver.maxHp - gameOver.totalDamage} maxHp={maxHp} monsterEvent={monsterEvent} />
          <div className="text-center">
            <p className="text-5xl mb-2">{gameOver.win ? '🏆' : '💀'}</p>
            <h2 className="text-white font-black text-xl" style={{ fontFamily: 'monospace' }}>
              {gameOver.win ? '擊殺成功！' : '擊殺失敗'}
            </h2>
            <p className="text-white/40 font-mono text-xs mt-1">
              總傷害 {gameOver.totalDamage} / {gameOver.maxHp}
            </p>
          </div>
        </div>

        {/* Right: leaderboard */}
        <div className="flex-1 flex flex-col gap-4 w-full">
          <Leaderboard players={leaderboard} totalQuestions={qTotal} />
          <button onClick={() => nav('/')} className="w-full py-3 text-white font-black mt-2"
                  style={pixelBtn('#9b59b6', '#7d3c98')}>
            返回首頁
          </button>
        </div>
      </div>
    </div>
  );

  // ── Game view ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center p-4 gap-4">
      {/* Header */}
      <div className="w-full max-w-3xl flex justify-between items-center pt-1">
        <p className="text-white/50 font-mono text-xs">{dungeonName}</p>
        <p className="text-white font-mono text-xs">{qIndex + 1} / {qTotal}</p>
      </div>

      {/* Monster */}
      <MonsterCanvas hp={monsterHp} maxHp={maxHp} monsterEvent={monsterEvent} />

      {/* Quiz panel */}
      <div className="w-full max-w-3xl">

        {phase === 'question' && question && (
          <>
            {/* Timer */}
            <div className="flex justify-center mb-3">
              <div className={`w-14 h-14 flex items-center justify-center font-black text-2xl ${timer <= 5 ? 'text-red-400' : 'text-white'}`}
                   style={{ fontFamily: 'monospace',
                            border: `4px solid ${timer <= 5 ? '#ef4444' : '#4c1d95'}`,
                            boxShadow: `0 4px 0 ${timer <= 5 ? '#991b1b' : '#2e1065'}`,
                            borderRadius: '4px',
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

            {/* Answer buttons */}
            <div className="grid grid-cols-2 gap-4">
              {BTN_CFG.map((b, i) => {
                const isSelected = selected === i;
                const disabled = selected !== null;
                return (
                  <button
                    key={i}
                    onClick={() => submitAnswer(i)}
                    disabled={disabled}
                    className="flex items-center gap-3 p-4 text-white font-bold text-sm text-left"
                    style={{
                      backgroundColor: disabled && !isSelected ? '#5d6d7e' : b.bg,
                      boxShadow: isSelected ? `0 2px 0 ${b.shadow}` : `0 8px 0 ${b.shadow}`,
                      transform: isSelected ? 'translateY(6px)' : 'translateY(0)',
                      border: '4px solid rgba(0,0,0,0.35)',
                      borderRadius: '4px',
                      cursor: disabled ? 'default' : 'pointer',
                      transition: 'transform 0.08s, box-shadow 0.08s',
                      fontFamily: 'monospace',
                    }}
                  >
                    <span className="text-xl shrink-0 w-7 text-center">{b.icon}</span>
                    <span className="leading-snug">{question.options[i]}</span>
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <p className="text-center text-white/60 font-mono text-sm mt-3 animate-pulse">
                已送出答案，等待結果...
              </p>
            )}
          </>
        )}

        {phase === 'result' && result && (
          <div className="flex flex-col md:flex-row gap-3 items-stretch">
            {/* Left: result card */}
            <div className="flex-1 bg-white p-5" style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
              {selected !== null && (
                <p className="font-black text-lg mb-3" style={{ fontFamily: 'monospace' }}>
                  {selected === result.correctIndex ? '✓ 答對了！' : `✗ 答錯了！正確是 ${['A','B','C','D'][result.correctIndex]}`}
                </p>
              )}

              <div className="flex flex-col gap-1 mb-4">
                {BTN_CFG.map((b, i) => {
                  const count = result.answerCounts[i];
                  const pct = result.playerCount > 0 ? Math.round((count / result.playerCount) * 100) : 0;
                  const isCorrect = i === result.correctIndex;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-5 font-mono text-sm font-bold" style={{ color: b.bg }}>{b.icon}</span>
                      <div className="flex-1 h-5 bg-gray-100 relative overflow-hidden" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
                        <div className="h-full" style={{
                          width: `${pct}%`,
                          backgroundColor: isCorrect ? '#22c55e' : b.bg,
                          transition: 'width 0.6s ease',
                        }} />
                      </div>
                      <span className="font-mono text-xs w-16 text-right">{count}人 {pct}%</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
                <span className="text-xl">💥</span>
                <span className="font-mono text-sm">
                  傷害 <strong className="text-red-600">{result.damage}</strong> 點 ·
                  答對率 <strong>{Math.round(result.correctRate * 100)}%</strong>
                </span>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed">{result.explanation}</p>

              <p className="font-mono text-xs mt-3 text-center" style={{ color: '#9ca3af' }}>
                等待老師進入下一題...
              </p>
            </div>

            {/* Right: mid-game leaderboard */}
            <div className="w-full md:w-44 shrink-0">
              <MidGameLeaderboard key={result.questionIndex} players={midLeaderboard} />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
