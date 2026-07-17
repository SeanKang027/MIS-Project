import { useState, useEffect } from 'react';
import '../css/RetroModal.css';
import '../css/QuestionDetailModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_COLORS = ['#c0392b', '#2980b9', '#d4a017', '#27ae60'];

function QuestionDetailModal({ setId, villageId, questionIdx, onClose }) {
  useEscToClose(onClose);
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/analysis/village/${villageId}/set/${setId}/question/${questionIdx}`)
      .then(r => r.json())
      .then(d => { if (d.success) setData(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [setId, villageId, questionIdx]);

  const maxCount = data ? Math.max(...data.option_counts, 1) : 1;

  return (
    <div className="retro-modal-overlay qd-overlay" onClick={onClose}>
      <div className="retro-modal qd-modal" onClick={e => e.stopPropagation()}>

        <div className="retro-modal-header">
          <h2 className="retro-modal-title">Q{questionIdx + 1} 選項分布</h2>
          <button className="retro-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="retro-modal-body qd-body">
          {loading ? (
            <p className="retro-empty">載入中...</p>
          ) : !data ? (
            <p className="retro-empty">無法載入資料</p>
          ) : (
            <>
              <div className="qd-question-text">{data.question}</div>

              <div className="qd-options">
                {OPTION_LABELS.map((label, i) => {
                  const count   = data.option_counts[i] ?? 0;
                  const pct     = data.attempted > 0 ? Math.round((count / data.attempted) * 100) : 0;
                  const isCorrect = i === data.correct_idx;
                  return (
                    <div key={i} className={`qd-option-row ${isCorrect ? 'correct' : ''}`}>
                      <div
                        className="qd-opt-label"
                        style={{ background: isCorrect ? '#27ae60' : OPTION_COLORS[i] }}
                      >
                        {label}
                      </div>
                      <div className="qd-opt-text">{data.options[i]}</div>
                      {isCorrect && <span className="qd-correct-badge">✓ 正確答案</span>}
                      <div className="qd-opt-bar-track">
                        <div
                          className="qd-opt-bar-fill"
                          style={{
                            width: `${(count / maxCount) * 100}%`,
                            background: isCorrect ? '#27ae60' : '#aaa',
                          }}
                        />
                      </div>
                      <div className="qd-opt-count">{count} 人 ({pct}%)</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="retro-modal-footer">
          {data && (
            <span className="retro-count">
              共 {data.attempted} 人作答&nbsp;&nbsp;|&nbsp;&nbsp;
              首次答對 {data.first_correct_count} 人（{data.attempted > 0 ? Math.round((data.first_correct_count / data.attempted) * 100) : 0}%）
            </span>
          )}
          <button className="retro-btn gray-btn" onClick={onClose}>關閉</button>
        </div>

      </div>
    </div>
  );
}

export default QuestionDetailModal;
