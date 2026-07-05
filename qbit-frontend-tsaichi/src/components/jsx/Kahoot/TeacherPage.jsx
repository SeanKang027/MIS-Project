import { useState, useEffect, useRef } from 'react';
import socket from '../../../socket';
import TutorialCoach from '../TutorialCoach.jsx';
import KahootBackground from '../../../assets/Kahoot/KahootBackground.png';
import PanelImg from '../../../assets/Kahoot/Enter.png';
import GrayBox from '../../../assets/Kahoot/GrayBox.png';
import PinkButton from '../../../assets/pink_button.png';
import TimerImg from '../../../assets/Kahoot/timer.png';
import AwardImg from '../../../assets/Kahoot/award.png';
import RedOption from '../../../assets/Kahoot/RedOption.png';
import BlueOption from '../../../assets/Kahoot/BlueOption.png';
import YellowOption from '../../../assets/Kahoot/YellowOption.png';
import GreenOption from '../../../assets/Kahoot/GreenOption.png';
import MonsterScene from './MonsterScene';
import GameOverPage from './GameOverPage';
import './TeacherPage.css';

const OPTIONS = [
  { img: RedOption,    label: 'A', color: '#c0392b' },
  { img: BlueOption,   label: 'B', color: '#2980b9' },
  { img: YellowOption, label: 'C', color: '#d4a017' },
  { img: GreenOption,  label: 'D', color: '#27ae60' },
];

const RANK_COLORS = [
  { bg: '#ca8a04', icon: '👑' },
  { bg: '#64748b', icon: '🥈' },
  { bg: '#92400e', icon: '🥉' },
  { bg: '#312e81', icon: null },
  { bg: '#312e81', icon: null },
];

function TimerDisplay({ timeLeft }) {
  if (timeLeft === null) return null;
  return (
    <div className="teacher-timer">
      <img src={TimerImg} alt="timer" className="teacher-timer-img" />
      <span className="teacher-timer-text">{timeLeft}</span>
    </div>
  );
}

function LeaderboardPanel({ players = [] }) {
  return (
    <div className="lb-panel">
      <div className="lb-header">
        <img src={AwardImg} alt="award" className="lb-award-img" />
        <span className="lb-title-text">即時排行</span>
      </div>
      {players.length === 0 ? (
        <p className="lb-empty">尚無資料</p>
      ) : (
        players.map((p, i) => {
          const r = RANK_COLORS[i] ?? RANK_COLORS[3];
          return (
            <div key={p.nickname} className="lb-row" style={{ background: r.bg }}>
              <span className="lb-rank">{r.icon ?? (i + 1)}</span>
              <span className="lb-name">{p.nickname}</span>
              <span className="lb-score">{p.score} ⚔️</span>
            </div>
          );
        })
      )}
    </div>
  );
}

const kahootHostTipSteps = [
  {
    target: null,
    title: '即時主持畫面',
    body: '這是即時主持畫面。你可以看到目前題目、倒數計時，以及學生即時作答的排行榜。準備好就可以開始競賽！',
  },
];

function TeacherPage({ setId, onBack, account }) {

  const [code, setCode] = useState(null);
  const [phase, setPhase] = useState('waiting');
  const [players, setPlayers] = useState([]);
  const [questionText, setQuestionText] = useState('');
  const [questionOptions, setQuestionOptions] = useState([]);
  const [resultData, setResultData] = useState(null);
  const [monsterHp, setMonsterHp] = useState(null);
  const [maxHp, setMaxHp] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameOver, setGameOver] = useState(null);
  const countdownRef = useRef(null);

  // ── 新手教學（單步提示）──────────────────────────────────
  const [showTutorialTip, setShowTutorialTip] = useState(
    () => !!account && !localStorage.getItem(`tutorialDone_kahootHost_${account}`)
  );
  const finishKahootHostTip = () => {
    if (account) localStorage.setItem(`tutorialDone_kahootHost_${account}`, '1');
    setShowTutorialTip(false);
  };

  useEffect(() => {
    socket.emit('create-room', { setId }, (res) => {
      if (res.error) { alert(res.error); return; }
      setCode(res.code);
    });

    const start = (seconds) => {
      clearInterval(countdownRef.current);
      setTimeLeft(seconds);
      countdownRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { clearInterval(countdownRef.current); return 0; }
          return prev - 1;
        });
      }, 1000);
    };

    const stop = () => {
      clearInterval(countdownRef.current);
      setTimeLeft(null);
    };

    const onRoomUpdate = ({ players }) => setPlayers(players);

    const onQuestionStart = ({ question, options, monsterHp, maxHp, timeLimit }) => {
      setQuestionText(question);
      setQuestionOptions(options ?? []);
      setMonsterHp(monsterHp);
      setMaxHp(maxHp);
      setResultData(null);
      setPhase('question');
      start(timeLimit ?? 20);
    };

    const onQuestionResult = (data) => {
      stop();
      setMonsterHp(data.monsterHp);
      setLeaderboard(data.leaderboard ?? []);
      setResultData(data);
      setPhase('result');
    };

    const onGameOver = (data) => {
      stop();
      setLeaderboard(data.leaderboard ?? []);
      setGameOver(data);
      setPhase('gameover');
    };

    socket.on('room-update', onRoomUpdate);
    socket.on('question-start', onQuestionStart);
    socket.on('question-result', onQuestionResult);
    socket.on('game-over', onGameOver);

    return () => {
      socket.off('room-update', onRoomUpdate);
      socket.off('question-start', onQuestionStart);
      socket.off('question-result', onQuestionResult);
      socket.off('game-over', onGameOver);
      clearInterval(countdownRef.current);
    };
  }, [setId]);

  const handleStart = () => {
    if (!code || players.length === 0) return;
    socket.emit('start-game', { code });
  };

  const handleNextQuestion = () => {
    socket.emit('next-question', { code });
  };

  /* ── 等待畫面 ── */
  if (phase === 'waiting') {
    return (
      <div className="teacher-page">
        <img src={KahootBackground} alt="background" className="teacher-bg" />
        {onBack && (
          <button onClick={() => {
            if (code) socket.emit('close-room', { code });
            onBack();
          }} style={{
            position: 'absolute', top: 16, left: 16, zIndex: 100,
            background: 'rgba(255,255,255,0.85)', border: '3px solid #000',
            boxShadow: '3px 3px 0 #000', padding: '8px 18px',
            fontFamily: "'Courier New', monospace", fontWeight: 'bold',
            fontSize: 13, cursor: 'pointer', color: '#000',
          }}>
            ← BACK
          </button>
        )}
        <div className="teacher-panel">
          <img src={PanelImg} alt="panel" className="teacher-panel-img" />
          <div className="teacher-content">
            <p className="teacher-label">PASSWORD</p>
            <div className="teacher-box-wrapper">
              <img src={GrayBox} alt="code box" className="teacher-box-img" />
              <span className="teacher-code">{code ?? '...'}</span>
            </div>
            <button className="teacher-start-btn" onClick={handleStart} disabled={!code || players.length === 0}>
              <img src={PinkButton} alt="start" className="teacher-btn-img" />
              <span className="teacher-btn-text">START</span>
            </button>
          </div>
        </div>
        <div className="teacher-player-list">
          {players.length === 0 ? (
            <p className="teacher-waiting-text">等待學生加入...</p>
          ) : (
            <div className="teacher-player-tags">
              {players.map((p, i) => (
                <span key={i} className="teacher-player-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {p.nickname}
                  <button
                    onClick={() => socket.emit('kick-player', { code, nickname: p.nickname })}
                    style={{
                      background: '#c0392b', color: '#fff', border: 'none',
                      borderRadius: 3, padding: '1px 5px', fontSize: 10,
                      cursor: 'pointer', fontWeight: 'bold', lineHeight: 1.4,
                    }}
                    title="踢出"
                  >✕</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {showTutorialTip && (
          <TutorialCoach
            steps={kahootHostTipSteps}
            stepIndex={0}
            onStepChange={() => {}}
            onSkip={finishKahootHostTip}
            onDone={finishKahootHostTip}
          />
        )}
      </div>
    );
  }

  /* ── 遊戲畫面 ── */
  return (
    <div className="teacher-game-page">
      <div className="teacher-game-top">
        <img src={KahootBackground} alt="background" className="teacher-game-bg" />
        <MonsterScene monsterHp={monsterHp} maxHp={maxHp} code={code} />

        {monsterHp !== null && maxHp !== null && (
          <div className="teacher-hp-bar">
            <div className="teacher-hp-track">
              <div className="teacher-hp-fill" style={{ width: `${Math.max(0, Math.round((monsterHp / maxHp) * 100))}%` }} />
            </div>
            <span className="teacher-hp-text">{Math.max(0, Math.round((monsterHp / maxHp) * 100))}%</span>
          </div>
        )}

        {phase === 'question' && <TimerDisplay timeLeft={timeLeft} />}

        {phase === 'result' && resultData?.damage > 0 && (
          <div className="teacher-damage-float" key={resultData.questionIndex}>
            -{resultData.damage}
          </div>
        )}

        {phase === 'result' && resultData && (
          <div className="teacher-result-overlay">
            {/* 左：正確率 + 長條圖 */}
            <div className="teacher-result-stats">
              <p className="teacher-correct-rate">正確率 {Math.round(resultData.correctRate * 100)}%</p>
              <div className="teacher-bars">
                {OPTIONS.map((opt, i) => {
                  const count = resultData.answerCounts?.[i] ?? 0;
                  const max = Math.max(...(resultData.answerCounts ?? [1]));
                  return (
                    <div key={i} className="teacher-bar-row">
                      <span className="teacher-bar-label" style={{ color: opt.color }}>{opt.label}</span>
                      <div className="teacher-bar-track">
                        <div className="teacher-bar-fill" style={{ width: max > 0 ? `${(count / max) * 100}%` : '0%', background: opt.color }} />
                      </div>
                      <span className="teacher-bar-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* 右：排行榜 */}
            <LeaderboardPanel players={leaderboard} />
            {/* 中下：傷害 + 詳解 */}
            <div className="teacher-result-bottom">
              <p className="teacher-damage-info">
               本題傷害 <span className="teacher-damage-num">{resultData.damage}</span>
                <span className="teacher-damage-hint">）</span>
              </p>
              {resultData.explanation && (
                <p className="teacher-explanation">{resultData.explanation}</p>
              )}
            </div>
          </div>
        )}

      </div>

      {phase === 'gameover' && gameOver && (
        <GameOverPage
          win={gameOver.win}
          leaderboard={leaderboard}
          monsterHp={monsterHp}
          maxHp={maxHp}
          code={code}
          onBack={onBack}
        />
      )}

      <div className="teacher-game-bottom">
        {questionText && phase !== 'gameover' && (
          <p className="teacher-question-text">{questionText}</p>
        )}
        <div className="teacher-option-row">
          {OPTIONS.map((opt, i) => (
            <div key={i} className="teacher-option">
              <img src={opt.img} alt={opt.label} className="teacher-option-img" />
              {questionOptions[i] && <span className="teacher-option-text">{questionOptions[i]}</span>}
            </div>
          ))}
        </div>
        {phase === 'result' && (
          <button className="teacher-next-btn" onClick={handleNextQuestion}>
            <img src={PinkButton} alt="next" className="teacher-next-img" />
            <span className="teacher-next-text">下一題</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default TeacherPage;
