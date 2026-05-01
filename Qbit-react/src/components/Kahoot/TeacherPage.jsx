import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import socket from '../../socket';
import KahootBackground from '../../assets/Kahoot/KahootBackground.png';
import PanelImg from '../../assets/Kahoot/Enter.png';
import GrayBox from '../../assets/Kahoot/GrayBox.png';
import PinkButton from '../../assets/material_upload/pink_button.png';
import RedOption from '../../assets/Kahoot/RedOption.png';
import BlueOption from '../../assets/Kahoot/BlueOption.png';
import YellowOption from '../../assets/Kahoot/YelloOption.png';
import GreenOption from '../../assets/Kahoot/GreenOption.png';
import MonsterScene from './MonsterScene';
import './TeacherPage.css';

const OPTIONS = [
  { img: RedOption,    label: 'A', color: '#c0392b' },
  { img: BlueOption,   label: 'B', color: '#2980b9' },
  { img: YellowOption, label: 'C', color: '#d4a017' },
  { img: GreenOption,  label: 'D', color: '#27ae60' },
];

function TeacherPage() {
  const { state } = useLocation();
  const setId = state?.setId ?? 1;

  const [code, setCode] = useState(null);
  const [phase, setPhase] = useState('waiting');
  const [players, setPlayers] = useState([]);
  const [questionText, setQuestionText] = useState('');
  const [questionOptions, setQuestionOptions] = useState([]);
  const [resultData, setResultData] = useState(null);
  const [monsterHp, setMonsterHp] = useState(null);
  const [maxHp, setMaxHp] = useState(null);

  useEffect(() => {
    socket.emit('create-room', { setId }, (res) => {
      if (res.error) { alert(res.error); return; }
      setCode(res.code);
    });

    const onRoomUpdate = ({ players }) => setPlayers(players);

    const onQuestionStart = ({ question, options, monsterHp, maxHp }) => {
      setQuestionText(question);
      setQuestionOptions(options ?? []);
      setMonsterHp(monsterHp);
      setMaxHp(maxHp);
      setResultData(null);
      setPhase('question');
    };

    const onQuestionResult = (data) => {
      setMonsterHp(data.monsterHp);
      setResultData(data);
      setPhase('result');
    };

    socket.on('room-update', onRoomUpdate);
    socket.on('question-start', onQuestionStart);
    socket.on('question-result', onQuestionResult);

    return () => {
      socket.off('room-update', onRoomUpdate);
      socket.off('question-start', onQuestionStart);
      socket.off('question-result', onQuestionResult);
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

        <div className="teacher-panel">
          <img src={PanelImg} alt="panel" className="teacher-panel-img" />
          <div className="teacher-content">
            <p className="teacher-label">PASSWORD</p>
            <div className="teacher-box-wrapper">
              <img src={GrayBox} alt="code box" className="teacher-box-img" />
              <span className="teacher-code">{code ?? '...'}</span>
            </div>
            <button
              className="teacher-start-btn"
              onClick={handleStart}
              disabled={!code || players.length === 0}
            >
              <img src={PinkButton} alt="start" className="teacher-btn-img" />
              <span className="teacher-btn-text">START</span>
            </button>
          </div>
        </div>

        {/* 學生名單 */}
        <div className="teacher-player-list">
          {players.length === 0 ? (
            <p className="teacher-waiting-text">等待學生加入...</p>
          ) : (
            <div className="teacher-player-tags">
              {players.map((p, i) => (
                <span key={i} className="teacher-player-tag">{p.nickname}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── 遊戲畫面（題目 / 結果）── */
  return (
    <div className="teacher-game-page">
      <div className="teacher-game-top">
        <img src={KahootBackground} alt="background" className="teacher-game-bg" />

        <MonsterScene monsterHp={monsterHp} maxHp={maxHp} />

        {monsterHp !== null && maxHp !== null && (
          <div className="teacher-hp-bar">
            <div className="teacher-hp-track">
              <div className="teacher-hp-fill" style={{ width: `${Math.max(0, Math.round((monsterHp / maxHp) * 100))}%` }} />
            </div>
            <span className="teacher-hp-text">{Math.max(0, Math.round((monsterHp / maxHp) * 100))}%</span>
          </div>
        )}

        {phase === 'result' && resultData && (
          <div className="teacher-result-overlay">
            <p className="teacher-correct-rate">
              正確率 {Math.round(resultData.correctRate * 100)}%
            </p>
            <div className="teacher-bars">
              {OPTIONS.map((opt, i) => {
                const count = resultData.answerCounts?.[i] ?? 0;
                const max = Math.max(...(resultData.answerCounts ?? [1]));
                return (
                  <div key={i} className="teacher-bar-row">
                    <span className="teacher-bar-label" style={{ color: opt.color }}>
                      {opt.label}
                    </span>
                    <div className="teacher-bar-track">
                      <div className="teacher-bar-fill" style={{
                        width: max > 0 ? `${(count / max) * 100}%` : '0%',
                        background: opt.color,
                      }} />
                    </div>
                    <span className="teacher-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
            {resultData.explanation && (
              <p className="teacher-explanation">{resultData.explanation}</p>
            )}
          </div>
        )}
      </div>

      <div className="teacher-game-bottom">
        {questionText && (
          <p className="teacher-question-text">{questionText}</p>
        )}
        <div className="teacher-option-row">
          {OPTIONS.map((opt, i) => (
            <div key={i} className="teacher-option">
              <img src={opt.img} alt={opt.label} className="teacher-option-img" />
              {questionOptions[i] && (
                <span className="teacher-option-text">{questionOptions[i]}</span>
              )}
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
