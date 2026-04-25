import { useState, useEffect } from 'react';

const BTN = [
  { icon: '▲', bg: '#e74c3c', shadow: '#922b21', label: 'A' },
  { icon: '◆', bg: '#2980b9', shadow: '#1a5276', label: 'B' },
  { icon: '●', bg: '#f39c12', shadow: '#9a6005', label: 'C' },
  { icon: '■', bg: '#27ae60', shadow: '#1a6e3c', label: 'D' },
];

function pixelBtn(bg, shadow, pressed) {
  return {
    backgroundColor: bg,
    border: '4px solid rgba(0,0,0,0.35)',
    boxShadow: pressed ? `0 2px 0 ${shadow}` : `0 8px 0 ${shadow}`,
    transform: pressed ? 'translateY(6px)' : 'translateY(0)',
    borderRadius: '4px',
    transition: 'transform 0.08s, box-shadow 0.08s',
    imageRendering: 'pixelated',
  };
}

export default function QuizGame({ setId }) {
  const [quizData, setQuizData] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`http://localhost:5000/api/quiz/sets/${setId}`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => { setQuizData(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [setId]);

  const reset = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
      <p className="text-white text-2xl font-bold animate-pulse">載入中...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-400 text-xl font-bold mb-2">連線失敗</p>
        <p className="text-white/60 text-sm">{error}</p>
      </div>
    </div>
  );

  if (!quizData) return null;

  const questions = quizData.questions;
  const q = questions[current];

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === q.answer_index) setScore(s => s + 1);
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
    }
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center p-6 gap-6">
        <div
          className="w-full max-w-lg bg-white p-8 text-center"
          style={{ border: '4px solid #000', boxShadow: '8px 8px 0 #000', borderRadius: '4px' }}
        >
          <p className="text-5xl mb-2">{pct >= 80 ? '🏆' : pct >= 50 ? '⚔️' : '💀'}</p>
          <h2 className="text-2xl font-black mb-1" style={{ fontFamily: 'monospace' }}>
            {quizData.dungeon_name}
          </h2>
          <p className="text-gray-500 mb-6">迷宮通關結果</p>
          <p className="text-6xl font-black mb-1" style={{ fontFamily: 'monospace' }}>
            {score}<span className="text-2xl text-gray-400">/{questions.length}</span>
          </p>
          <p className="text-gray-500 mb-8">正確率 {pct}%</p>
          <button
            onClick={reset}
            className="px-8 py-3 text-white font-black text-lg"
            style={pixelBtn('#9b59b6', '#7d3c98', false)}
          >
            再挑戰一次
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center p-4 gap-4">

      {/* 頂部資訊列 */}
      <div className="w-full max-w-3xl flex justify-between items-center pt-2">
        <p className="text-white/50 text-sm font-mono">{quizData.dungeon_name}</p>
        <p className="text-white font-black font-mono text-sm">
          {current + 1} / {questions.length}
        </p>
      </div>

      {/* 進度條 */}
      <div className="w-full max-w-3xl h-2 bg-white/10 rounded-none"
           style={{ border: '2px solid rgba(255,255,255,0.15)' }}>
        <div
          className="h-full bg-[#9b59b6] transition-all duration-500"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* 題目卡片 */}
      <div
        className="w-full max-w-3xl bg-white p-6 min-h-[120px] flex items-center justify-center"
        style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}
      >
        <p className="text-lg font-bold text-center leading-relaxed" style={{ fontFamily: 'monospace' }}>
          {q.question}
        </p>
      </div>

      {/* 四個答案按鈕 — 2×2 格 */}
      <div className="w-full max-w-3xl grid grid-cols-2 gap-4">
        {BTN.map(({ icon, bg, shadow, label }, idx) => {
          const revealed = selected !== null;
          const isCorrect = idx === q.answer_index;
          const isSelected = selected === idx;

          let btnBg = bg;
          let btnShadow = shadow;
          if (revealed) {
            if (isCorrect)       { btnBg = '#27ae60'; btnShadow = '#1a6e3c'; }
            else if (isSelected) { btnBg = '#e74c3c'; btnShadow = '#922b21'; }
            else                 { btnBg = '#5d6d7e'; btnShadow = '#34495e'; }
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={revealed}
              className="flex items-center gap-3 p-4 text-white font-bold text-base text-left w-full cursor-pointer disabled:cursor-default"
              style={pixelBtn(btnBg, btnShadow, isSelected && revealed)}
            >
              <span className="text-2xl shrink-0 w-8 text-center">{icon}</span>
              <span className="leading-snug" style={{ fontFamily: 'monospace' }}>
                {q.options[idx]}
              </span>
            </button>
          );
        })}
      </div>

      {/* 解析區 + 下一題 */}
      {selected !== null && (
        <div
          className="w-full max-w-3xl bg-white p-5"
          style={{ border: '4px solid #000', boxShadow: '6px 6px 0 #000', borderRadius: '4px' }}
        >
          <p className="font-black text-lg mb-2" style={{ fontFamily: 'monospace' }}>
            {selected === q.answer_index ? '✓ 正確！' : `✗ 答錯了！正確答案是 ${BTN[q.answer_index].label}`}
          </p>
          <p className="text-gray-600 text-sm leading-relaxed mb-4">
            {q.explanation}
          </p>
          <button
            onClick={handleNext}
            className="px-6 py-2 text-white font-black"
            style={pixelBtn('#9b59b6', '#7d3c98', false)}
          >
            {current + 1 >= questions.length ? '查看結果 →' : '下一題 →'}
          </button>
        </div>
      )}
    </div>
  );
}
