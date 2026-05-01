import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import socket from '../../socket';
import KahootBackground from '../../assets/Kahoot/KahootBackground.png';
import RedOption from '../../assets/Kahoot/RedOption.png';
import BlueOption from '../../assets/Kahoot/BlueOption.png';
import YellowOption from '../../assets/Kahoot/YelloOption.png';
import GreenOption from '../../assets/Kahoot/GreenOption.png';
import MonsterScene from './MonsterScene';
import './KahootAnswerPage.css';

const OPTIONS = [
  { img: RedOption,    label: 'A', color: '#c0392b' },
  { img: BlueOption,   label: 'B', color: '#2980b9' },
  { img: YellowOption, label: 'C', color: '#d4a017' },
  { img: GreenOption,  label: 'D', color: '#27ae60' },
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

function KahootAnswerPage() {
  const { state } = useLocation();
  const code = state?.code;

  const [phase, setPhase] = useState('idle');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [monsterHp, setMonsterHp] = useState(null);
  const [maxHp, setMaxHp] = useState(null);

  useEffect(() => {
    const onQuestionStart = ({ question, options, monsterHp, maxHp }) => {
      setQuestionText(question);
      setOptions(options ?? []);
      setSelectedIndex(null);
      setResultData(null);
      setMonsterHp(monsterHp);
      setMaxHp(maxHp);
      setPhase('question');
    };

    const onQuestionResult = (data) => {
      setMonsterHp(data.monsterHp);
      setResultData(data);
      setPhase('result');
    };

    socket.on('question-start', onQuestionStart);
    socket.on('question-result', onQuestionResult);

    return () => {
      socket.off('question-start', onQuestionStart);
      socket.off('question-result', onQuestionResult);
    };
  }, []);

  const handleAnswer = (index) => {
    if (phase !== 'question') return;
    setSelectedIndex(index);
    setPhase('answered');
    socket.emit('submit-answer', { code, answerIndex: index });
  };

  const getButtonClass = (index) => {
    if (phase === 'question') return 'kahoot-option';
    if (phase === 'answered') {
      return index === selectedIndex ? 'kahoot-option selected' : 'kahoot-option dimmed';
    }
    if (phase === 'result') {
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

        {/* 怪物 Phaser 場景 */}
        <MonsterScene monsterHp={monsterHp} maxHp={maxHp} />

        {/* 血條 */}
        <HpBar hp={monsterHp} maxHp={maxHp} />

        {phase === 'idle' && (
          <div className="kahoot-waiting-overlay">
            <p className="kahoot-waiting-text">等待老師開始...</p>
          </div>
        )}

        {phase === 'result' && resultData && (
          <div className="kahoot-result-overlay">
            <p className={`kahoot-personal-result ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
              {isCorrect ? '✓ 答對了！' : '✗ 答錯了'}
            </p>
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
            {resultData.explanation && (
              <p className="kahoot-explanation">{resultData.explanation}</p>
            )}
          </div>
        )}
      </div>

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
