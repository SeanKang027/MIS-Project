import { useState, useEffect } from 'react';
import '../css/RetroModal.css';
import '../css/AnalysisModal.css';
import QuestionDetailModal from './QuestionDetailModal.jsx';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

function formatSetLabel(s) {
  const d = new Date(Number(s.dungeon_ts));
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd} ${s.dungeon_name}`;
}

function AnalysisModal({ villageId, onClose }) {
  const [sets,          setSets]          = useState([]);
  const [selectedSet,   setSelectedSet]   = useState('');
  const [data,          setData]          = useState(null);
  const [loading,       setLoading]       = useState(false);
  const [detailQuestion, setDetailQuestion] = useState(null); // { setId, villageId, questionIdx }

  // ESC: close detail first, then close analysis
  useEscToClose(detailQuestion ? () => setDetailQuestion(null) : onClose);

  useEffect(() => {
    if (!villageId) return;
    fetch(`${API_BASE}/api/analysis/sets?villageId=${encodeURIComponent(villageId)}`)
      .then(r => r.json())
      .then(d => { if (d.success) setSets(d.sets); })
      .catch(() => {});
  }, [villageId]);

  useEffect(() => {
    if (!villageId || !selectedSet) return;
    queueMicrotask(() => setLoading(true));
    fetch(`${API_BASE}/api/analysis/village/${villageId}/set/${selectedSet}`)
      .then(r => r.json())
      .then(d => { if (d.success) setData(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [villageId, selectedSet]);

  const avgRate = data && data.questions.length > 0
    ? data.questions.reduce((s, q) => s + q.correctRate, 0) / data.questions.length
    : null;

  const barColor = (rate) => {
    if (rate >= 0.6) return 'good';
    if (rate >= 0.3) return 'mid';
    return 'bad';
  };

  return (
    <>
      <div className="retro-modal-overlay" onClick={onClose}>
        <div className="retro-modal analysis-modal" onClick={e => e.stopPropagation()}>

          <div className="retro-modal-header">
            <h2 className="retro-modal-title">📊 成績分析</h2>
            <button className="retro-modal-close" onClick={onClose}>×</button>
          </div>

          <div className="analysis-selectors">
            <select
              className="analysis-select"
              value={selectedSet}
              onChange={e => { setSelectedSet(e.target.value); setData(null); }}
            >
              <option value="">選擇教材題組...</option>
              {sets.map(s => (
                <option key={s.set_id} value={s.set_id}>
                  {formatSetLabel(s)}
                </option>
              ))}
            </select>
          </div>

          <div className="retro-modal-body analysis-body">
            {!selectedSet ? (
              <p className="retro-empty">請選擇教材題組以查看分析</p>
            ) : loading ? (
              <p className="retro-empty">載入中...</p>
            ) : !data ? (
              <p className="retro-empty">無法載入資料</p>
            ) : data.totalMembers === 0 ? (
              <p className="retro-empty">此村莊尚無學生</p>
            ) : (
              <div className="analysis-columns">

                {/* ─── 左欄：每題答對率 ─── */}
                <div className="analysis-left">
                  <div className="analysis-section-title">每題答對率（點題目看詳情）</div>
                  <div className="analysis-questions">
                    {data.questions.map(q => (
                      <div
                        key={q.idx}
                        className="analysis-q-row clickable"
                        onClick={() => setDetailQuestion({ setId: selectedSet, villageId, questionIdx: q.idx })}
                        title="點擊查看選項分布"
                      >
                        <div className="analysis-q-label">Q{q.idx + 1}</div>
                        <div className="analysis-bar-track">
                          <div
                            className={`analysis-bar-fill ${barColor(q.correctRate)}`}
                            style={{ width: `${Math.round(q.correctRate * 100)}%` }}
                          />
                        </div>
                        <div className="analysis-q-pct">{Math.round(q.correctRate * 100)}%</div>
                        <div className="analysis-q-attempted">({q.attempted}人)</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ─── 右欄：學生成績排行 ─── */}
                <div className="analysis-right">
                  <div className="analysis-section-title">學生成績排行</div>
                  <div className="analysis-students">
                    {data.students.map((s, i) => (
                      <div key={s.account} className="analysis-student-row">
                        <div className="analysis-rank">
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </div>
                        <div className="analysis-student-name" title={s.account}>{s.account}</div>
                        <div className="analysis-student-bar-track">
                          <div
                            className="analysis-student-bar"
                            style={{
                              width: data.totalQuestions > 0
                                ? `${Math.round((s.firstCorrectCount / data.totalQuestions) * 100)}%`
                                : '0%',
                            }}
                          />
                        </div>
                        <div className="analysis-student-score">{s.firstCorrectCount}/{data.totalQuestions}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

          <div className="retro-modal-footer">
            {data && avgRate !== null ? (
              <span className="retro-count">
                全班首次答對率：{Math.round(avgRate * 100)}%&nbsp;&nbsp;|&nbsp;&nbsp;
                學生 {data.totalMembers} 人&nbsp;&nbsp;|&nbsp;&nbsp;
                共 {data.totalQuestions} 題
              </span>
            ) : (
              <span className="retro-count">選擇教材題組以開始分析</span>
            )}
            <button className="retro-btn gray-btn" onClick={onClose}>關閉</button>
          </div>

        </div>
      </div>

      {detailQuestion && (
        <QuestionDetailModal
          setId={detailQuestion.setId}
          villageId={detailQuestion.villageId}
          questionIdx={detailQuestion.questionIdx}
          onClose={() => setDetailQuestion(null)}
        />
      )}
    </>
  );
}

export default AnalysisModal;
