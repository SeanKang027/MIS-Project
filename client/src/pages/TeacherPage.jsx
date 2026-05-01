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

const GENERATING_STEPS = [
  '📄 提取 PDF 文字中...',
  '👁️ 分析教材圖表中...',
  '🧠 整理知識點中...',
  '⚔️ 生成題庫中...',
];

// ── Loading animation component ───────────────────────────────────────────────
function GeneratingScreen({ step }) {
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <p className="text-purple-400 font-mono text-sm mb-6 tracking-widest">AI 出題引擎啟動中</p>

        {/* Pixel monster loading */}
        <div className="text-7xl mb-6 animate-bounce">🐉</div>

        {/* Steps */}
        <div className="flex flex-col gap-3 w-72">
          {GENERATING_STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-4 h-4 shrink-0 border-2 ${i <= step ? 'bg-purple-500 border-purple-300' : 'bg-transparent border-white/20'}`}
                   style={{ borderRadius: '2px' }} />
              <span className={`font-mono text-sm ${i <= step ? 'text-white' : 'text-white/30'}`}>{s}</span>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-6 w-72 h-4 bg-white/10 mx-auto"
             style={{ border: '2px solid rgba(255,255,255,0.2)', borderRadius: '2px' }}>
          <div
            className="h-full bg-purple-500 transition-all duration-1000"
            style={{ width: `${((step + 1) / GENERATING_STEPS.length) * 100}%` }}
          />
        </div>
        <p className="text-white/40 font-mono text-xs mt-3">請稍候，AI 正在努力出題...</p>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function TeacherPage() {
  const nav = useNavigate();

  // upload states
  const [materialName, setMaterialName] = useState('');
  const [questionCount, setQuestionCount] = useState('10');
  const [pdfFile, setPdfFile] = useState(null);
  const [uploadErr, setUploadErr] = useState('');
  const [genStep, setGenStep] = useState(0);
  const [genResult, setGenResult] = useState(null); // { setId, dungeonName, questionCount }

  // game states
  const [phase, setPhase] = useState('upload'); // upload|generating|ready|lobby|question|result|gameover
  const [roomCode, setRoomCode] = useState('');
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
  const [leaderboard, setLeaderboard] = useState([]);
  const [midLeaderboard, setMidLeaderboard] = useState([]);

  const timerRef = useRef(null);
  const stepRef = useRef(null);
  const fileInputRef = useRef(null);
  const prevLbRef = useRef([]);

  // ── Socket setup ────────────────────────────────────────────────────────────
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

  // ── Countdown ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'question') return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(t => (t <= 1 ? (clearInterval(timerRef.current), 0) : t - 1));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, qIndex]);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleUpload = async () => {
    if (!pdfFile) return setUploadErr('請選擇 PDF 檔案');
    if (!materialName.trim()) return setUploadErr('請輸入教材名稱');
    setUploadErr('');
    setPhase('generating');
    setGenStep(0);

    // Simulate step progress (AI takes ~40s total)
    const stepDelay = [8000, 10000, 10000]; // cumulative delays for steps 1,2,3
    let idx = 0;
    stepRef.current = setInterval(() => {
      idx++;
      setGenStep(idx);
      if (idx >= GENERATING_STEPS.length - 1) clearInterval(stepRef.current);
    }, stepDelay[idx] || 10000);

    const form = new FormData();
    form.append('pdf', pdfFile);
    form.append('materialName', materialName.trim());
    form.append('questionCount', questionCount);

    try {
      const res = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      clearInterval(stepRef.current);

      if (!res.ok) {
        setUploadErr(data.error || '生成失敗');
        setPhase('upload');
        return;
      }

      setGenResult(data);
      setPhase('ready');
    } catch (err) {
      clearInterval(stepRef.current);
      setUploadErr('伺服器連線失敗：' + err.message);
      setPhase('upload');
    }
  };

  const createRoom = () => {
    socket.emit('create-room', { setId: genResult.setId }, (res) => {
      if (res.error) return alert(res.error);
      setRoomCode(res.code);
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

  // ── Render ──────────────────────────────────────────────────────────────────
  if (phase === 'generating') return <GeneratingScreen step={genStep} />;

  if (phase === 'upload') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <h1 className="text-white font-black text-2xl mb-1 text-center" style={{ fontFamily: 'monospace' }}>
          上傳教材
        </h1>
        <p className="text-purple-400 font-mono text-xs text-center mb-8">AI 自動生成 Kahoot 題庫</p>

        <div className="flex flex-col gap-4">
          {/* Material name */}
          <div>
            <label className="text-white/60 font-mono text-xs mb-1 block">教材名稱</label>
            <input
              value={materialName}
              onChange={e => setMaterialName(e.target.value)}
              placeholder="例：網路概論第三章"
              className="w-full px-4 py-3 font-mono bg-white"
              style={{ border: '4px solid #3b0764', boxShadow: '4px 4px 0 #3b0764', borderRadius: '4px', outline: 'none' }}
            />
          </div>

          {/* Question count */}
          <div>
            <label className="text-white/60 font-mono text-xs mb-1 block">出題數量</label>
            <select
              value={questionCount}
              onChange={e => setQuestionCount(e.target.value)}
              className="w-full px-4 py-3 font-mono font-bold bg-white cursor-pointer"
              style={{ border: '4px solid #3b0764', boxShadow: '4px 4px 0 #3b0764', borderRadius: '4px', outline: 'none' }}
            >
              <option value="10">10 題</option>
              <option value="20">20 題</option>
              <option value="30">30 題</option>
            </select>
          </div>

          {/* PDF file drop zone */}
          <div>
            <label className="text-white/60 font-mono text-xs mb-1 block">PDF 教材</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-8 flex flex-col items-center justify-center cursor-pointer transition-colors"
              style={{
                border: `3px dashed ${pdfFile ? '#a855f7' : 'rgba(255,255,255,0.2)'}`,
                borderRadius: '4px',
                backgroundColor: pdfFile ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.03)',
              }}
            >
              <span className="text-3xl mb-2">{pdfFile ? '📄' : '📂'}</span>
              <span className="font-mono text-sm" style={{ color: pdfFile ? '#a855f7' : 'rgba(255,255,255,0.4)' }}>
                {pdfFile ? pdfFile.name : '點擊選擇 PDF 檔案'}
              </span>
              {pdfFile && (
                <span className="font-mono text-xs text-white/30 mt-1">
                  {(pdfFile.size / 1024 / 1024).toFixed(1)} MB
                </span>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={e => { setPdfFile(e.target.files[0] || null); setUploadErr(''); }}
            />
          </div>

          {uploadErr && (
            <p className="text-red-400 font-mono text-sm text-center">{uploadErr}</p>
          )}

          <button
            onClick={handleUpload}
            className="w-full py-4 text-lg mt-2"
            style={pixelBtn('#9b59b6', '#7d3c98')}
          >
            ⚔️ 開始生成題庫
          </button>

          <button onClick={() => nav('/')} className="text-white/30 font-mono text-xs text-center hover:text-white/60">
            ← 返回首頁
          </button>
        </div>
      </div>
    </div>
  );

  if (phase === 'ready') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-8 p-6">
      <div className="w-full max-w-sm text-center">
        <p className="text-4xl mb-4">✅</p>
        <h2 className="text-white font-black text-xl mb-2" style={{ fontFamily: 'monospace' }}>
          題庫生成完成！
        </h2>
        <div className="bg-white p-5 mb-6" style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
          <p className="font-black text-lg" style={{ fontFamily: 'monospace' }}>{genResult.dungeonName}</p>
          <p className="text-gray-500 font-mono text-sm mt-1">共 {genResult.questionCount} 題</p>
        </div>
        <button onClick={createRoom} className="w-full py-4 text-lg" style={pixelBtn('#27ae60', '#1a6e3c')}>
          ▶ 創建房間
        </button>
      </div>
    </div>
  );

  if (phase === 'lobby') return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <p className="text-purple-400 font-mono text-sm mb-2">{genResult?.dungeonName}</p>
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

  // ── Gameover: monster + leaderboard side by side ─────────────────────────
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

  // ── Game phases ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center p-4 gap-4">
      <div className="w-full max-w-3xl flex justify-between items-center pt-1">
        <p className="text-white/50 font-mono text-xs">{genResult?.dungeonName}</p>
        <p className="text-white font-mono text-xs">{qIndex + 1} / {qTotal}</p>
      </div>

      <MonsterCanvas hp={monsterHp} maxHp={maxHp} monsterEvent={monsterEvent} />

      <div className="w-full max-w-3xl">
        {phase === 'question' && question && (
          <>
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

            <div className="bg-white p-5 mb-4"
                 style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
              <p className="font-bold text-center leading-relaxed" style={{ fontFamily: 'monospace' }}>
                {question.question}
              </p>
            </div>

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
          <div className="flex flex-col md:flex-row gap-3 items-stretch">
            {/* Left: result card */}
            <div className="flex-1 bg-white p-5" style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}>
              <p className="font-black text-lg mb-3" style={{ fontFamily: 'monospace' }}>
                ✓ 正確答案：{['A','B','C','D'][result.correctIndex]}
              </p>

              <div className="flex flex-col gap-1 mb-4">
                {BTN_CFG.map((b, i) => {
                  const count = result.answerCounts[i];
                  const pct = result.playerCount > 0 ? Math.round((count / result.playerCount) * 100) : 0;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-5 font-mono text-sm font-bold" style={{ color: b.bg }}>{b.icon}</span>
                      <div className="flex-1 h-5 bg-gray-100 overflow-hidden" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
                        <div className="h-full transition-all" style={{
                          width: `${pct}%`,
                          backgroundColor: i === result.correctIndex ? '#22c55e' : b.bg,
                        }} />
                      </div>
                      <span className="font-mono text-xs w-16 text-right">{count}人 {pct}%</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 mb-4 p-2 bg-gray-50" style={{ border: '2px solid #e5e7eb', borderRadius: '2px' }}>
                <span className="text-xl">💥</span>
                <span className="font-mono text-sm">
                  傷害 <strong className="text-red-600">{result.damage}</strong> 點 ·
                  答對率 <strong>{Math.round(result.correctRate * 100)}%</strong>
                </span>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed mb-4">{result.explanation}</p>

              <button onClick={nextQuestion} className="px-6 py-3 text-white font-black"
                      style={pixelBtn(result.isLast ? '#e74c3c' : '#9b59b6', result.isLast ? '#922b21' : '#7d3c98')}>
                {result.isLast ? '查看結果 →' : '下一題 →'}
              </button>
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
