import { useState, useEffect, useRef } from 'react';
import socket from '../../../socket';

import { API_BASE } from '../../../config.js';
const API = API_BASE;

// 排名獎勵：第1名80、第2名50、第3名30、其餘15
const RANK_COIN_AWARDS = [80, 50, 30, 15];

import KahootBackground from '../../../assets/Kahoot/KahootBackground.png';
import TimerImg from '../../../assets/Kahoot/timer.png';
import RedOption from '../../../assets/Kahoot/RedOption.png';
import BlueOption from '../../../assets/Kahoot/BlueOption.png';
import YellowOption from '../../../assets/Kahoot/YellowOption.png';
import GreenOption from '../../../assets/Kahoot/GreenOption.png';
import AwardImg from '../../../assets/Kahoot/award.png';
import MonsterScene from './MonsterScene';
import GameOverPage from './GameOverPage';
import './KahootAnswerPage.css';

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

function HpBar({ hp, maxHp }) {
  if (hp === null || maxHp === null) return null;
  const pct = maxHp > 0 ? Math.max(0, Math.round((hp / maxHp) * 100)) : 0;
  return (
    <div className="kahoot-hp-bar">
      <div className="kahoot-hp-track">
        <div className="kahoot-hp-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="kahoot-hp-text">{pct}%</span>
    </div>
  );
}

function TimerDisplay({ timeLeft }) {
  if (timeLeft === null) return null;
  return (
    <div className="kahoot-timer">
      <img src={TimerImg} alt="timer" className="kahoot-timer-img" />
      <span className="kahoot-timer-text">{timeLeft}</span>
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

function KahootAnswerPage({ code, account, myNickname, onBack, onCoinsChange }) {

  const [phase, setPhase] = useState('idle');
  const [earnedCoins, setEarnedCoins] = useState(0); // 本場獲得金幣（傳給 GameOverPage）
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [monsterHp, setMonsterHp] = useState(null);
  const [maxHp, setMaxHp] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameOver, setGameOver] = useState(null);
  const countdownRef = useRef(null);

  useEffect(() => {
    const start = (seconds) => {
      clearInterval(countdownRef.current);
      setTimeLeft(seconds);
      countdownRef.current = setInterval(() => {
        setTimeLeft(prev => {
          const next = prev <= 1 ? 0 : prev - 1;
          if (next === 0) {
            clearInterval(countdownRef.current);
            queueMicrotask(() => setPhase(p => p === 'question' ? 'answered' : p));
          }
          return next;
        });
      }, 1000);
    };

    const stop = () => {
      clearInterval(countdownRef.current);
      setTimeLeft(null);
    };

    const onQuestionStart = ({ question, options, monsterHp, maxHp, timeLimit }) => {
      setQuestionText(question);
      setOptions(options ?? []);
      setSelectedIndex(null);
      setResultData(null);
      setMonsterHp(monsterHp);
      setMaxHp(maxHp);
      setPhase('question');
      start(timeLimit ?? 20);
    };

    const onQuestionResult = (data) => {
      console.log('[question-result]', data);
      stop();
      setMonsterHp(data.monsterHp);
      setLeaderboard(data.leaderboard ?? []);
      setResultData(data);
      setPhase('result');
    };

    const onGameOver = (data) => {
      stop();
      setGameOver(data);
      setLeaderboard(data.leaderboard ?? []);
      setPhase('gameover');

      // ── 金幣結算 ──────────────────────────────────────
      if (account && myNickname) {
        const lb = data.leaderboard ?? [];
        const myRank = lb.findIndex(p => p.nickname === myNickname);
        const rankReward = RANK_COIN_AWARDS[myRank] ?? RANK_COIN_AWARDS[RANK_COIN_AWARDS.length - 1];
        const winReward  = data.win ? 50 : 0;
        const total      = rankReward + winReward;

        fetch(`${API}/api/coins/earn`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ account, amount: total }),
        })
          .then(r => r.json())
          .then(d => {
            if (d.success) {
              onCoinsChange?.(d.coins);
              setEarnedCoins(total);
            }
          })
          .catch(() => {});
      }
    };

    const onRoomClosed = ({ reason } = {}) => {
      if (reason === 'teacher-disconnected') alert('老師已斷線，遊戲結束');
      onBack?.();
    };
    const onKicked = () => { alert('你已被老師踢出房間'); onBack?.(); };

    socket.on('question-start', onQuestionStart);
    socket.on('question-result', onQuestionResult);
    socket.on('game-over', onGameOver);
    socket.on('room-closed', onRoomClosed);
    socket.on('kicked', onKicked);

    return () => {
      socket.off('question-start', onQuestionStart);
      socket.off('question-result', onQuestionResult);
      socket.off('game-over', onGameOver);
      socket.off('room-closed', onRoomClosed);
      socket.off('kicked', onKicked);
      clearInterval(countdownRef.current);
    };
  }, []);

  const handleAnswer = (index) => {
    if (phase !== 'question') return;
    setSelectedIndex(index);
    setPhase('answered');
    clearInterval(countdownRef.current);
    setTimeLeft(null);
    socket.emit('submit-answer', { code, answerIndex: index });
  };

  const getButtonClass = (index) => {
    if (phase === 'question') return 'kahoot-option';
    if (phase === 'answered') {
      return index === selectedIndex ? 'kahoot-option selected' : 'kahoot-option dimmed';
    }
    if (phase === 'result' || phase === 'gameover') {
      if (index === resultData?.correctIndex) return 'kahoot-option correct';
      if (index === selectedIndex) return 'kahoot-option wrong';
      return 'kahoot-option dimmed';
    }
    return 'kahoot-option dimmed';
  };

  const isCorrect = resultData && selectedIndex === resultData.correctIndex;

  return (
    <div className="kahoot-page">
      <div className="kahoot-top">
        <img src={KahootBackground} alt="background" className="kahoot-bg" />

        <MonsterScene monsterHp={monsterHp} maxHp={maxHp} code={code} />
        <HpBar hp={monsterHp} maxHp={maxHp} />

        {(phase === 'question' || phase === 'answered') && (
          <TimerDisplay timeLeft={timeLeft} />
        )}

        {phase === 'idle' && (
          <div className="kahoot-waiting-overlay">
            <p className="kahoot-waiting-text">等待老師開始...</p>
            {onBack && (
              <button onClick={() => { socket.emit('leave-room', { code }); onBack(); }} style={{
                marginTop: 20, padding: '8px 24px',
                background: 'rgba(255,255,255,0.85)', border: '3px solid #000',
                boxShadow: '3px 3px 0 #000', fontFamily: "'Courier New', monospace",
                fontWeight: 'bold', fontSize: 13, cursor: 'pointer', color: '#000',
              }}>
                ← 離開房間
              </button>
            )}
          </div>
        )}

        {/* 傷害飄字 */}
        {phase === 'result' && resultData?.damage > 0 && (
          <div className="kahoot-damage-float" key={resultData.questionIndex}>
            -{resultData.damage}
          </div>
        )}

        {phase === 'result' && resultData && (
          <div className="kahoot-result-overlay">
            {/* 左：正確率 + 長條圖 */}
            <div className="kahoot-result-stats">
              <p className="kahoot-correct-rate">
                正確率 {Math.round(resultData.correctRate * 100)}%
              </p>
              <div className="kahoot-bars">
                {OPTIONS.map((opt, i) => {
                  const count = resultData.answerCounts?.[i] ?? 0;
                  const max = Math.max(...(resultData.answerCounts ?? [1]));
                  return (
                    <div key={i} className="kahoot-bar-row">
                      <span className="kahoot-bar-label" style={{ color: opt.color }}>{opt.label}</span>
                      <div className="kahoot-bar-track">
                        <div className="kahoot-bar-fill" style={{
                          width: max > 0 ? `${(count / max) * 100}%` : '0%',
                          background: opt.color,
                        }} />
                      </div>
                      <span className="kahoot-bar-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* 右：排行榜 */}
            <LeaderboardPanel players={leaderboard} />
            {/* 中下：對錯 + 傷害 + 詳解 */}
            <div className="kahoot-result-bottom">
              <p className={`kahoot-personal-result ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
                {isCorrect ? '✓ 答對了！' : '✗ 答錯了'}
              </p>
              <p className="kahoot-damage-info">
                 本題傷害 <span className="kahoot-damage-num">{resultData.damage}</span>
                <span className="kahoot-damage-hint">
                
                </span>
              </p>
              {resultData.explanation && (
                <p className="kahoot-explanation">{resultData.explanation}</p>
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
          earnedCoins={earnedCoins}
          myNickname={myNickname}
        />
      )}

      <div className="kahoot-bottom">
        {questionText && (phase === 'question' || phase === 'answered' || phase === 'result') && (
          <p className="kahoot-question-text">{questionText}</p>
        )}
        <div className="kahoot-row">
          {OPTIONS.map((opt, i) => (
            <button
              key={i}
              className={getButtonClass(i)}
              onClick={() => handleAnswer(i)}
              disabled={phase !== 'question'}
            >
              <img src={opt.img} alt={opt.label} className="kahoot-option-img" />
              {options[i] && <span className="kahoot-option-text">{options[i]}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default KahootAnswerPage;
