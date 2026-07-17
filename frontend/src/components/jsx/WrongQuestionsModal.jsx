import { useState, useEffect } from 'react';
import '../css/RetroModal.css';
import '../css/WrongQuestionsModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_COLORS = ['#e74c3c', '#2980b9', '#d4a017', '#27ae60'];

function WrongQuestionsModal({ account, onClose }) {
  useEscToClose(onClose);
  const [records,  setRecords]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null); // 展開的 record id
  const [filter,   setFilter]   = useState('all'); // 'all' | 'starred'

  useEffect(() => {
    fetch(`${API_BASE}/api/wrong-answers/${encodeURIComponent(account)}`)
      .then(r => r.json())
      .then(data => { if (data.success) setRecords(data.records); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [account]);

  const handleStar = async (id) => {
    const res = await fetch(`${API_BASE}/api/wrong-answer/${id}/star`, { method: 'PATCH' });
    const data = await res.json();
    if (data.success) {
      setRecords(prev => prev.map(r => r.id === id ? { ...r, is_starred: data.is_starred } : r));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('確定刪除這筆錯題紀錄？')) return;
    const res = await fetch(`${API_BASE}/api/wrong-answer/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) setRecords(prev => prev.filter(r => r.id !== id));
  };

  const displayed = filter === 'starred' ? records.filter(r => r.is_starred) : records;
  const starredCount = records.filter(r => r.is_starred).length;

  return (
    <div className="retro-modal-overlay" onClick={onClose}>
      <div className="retro-modal wq-modal" onClick={e => e.stopPropagation()}>

        <div className="retro-modal-header">
          <h2 className="retro-modal-title">📖 錯題記錄</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className={`retro-action-btn ${filter === 'starred' ? 'star active' : ''}`}
              onClick={() => setFilter(f => f === 'starred' ? 'all' : 'starred')}
              title="只看收藏"
            >
              ★ {starredCount}
            </button>
            <button className="retro-modal-close" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="retro-modal-body">
          {loading ? (
            <p className="retro-empty">載入中...</p>
          ) : displayed.length === 0 ? (
            <p className="retro-empty">{filter === 'starred' ? '沒有收藏的題目' : '目前沒有錯題紀錄'}</p>
          ) : (
            <ul className="retro-list">
              {displayed.map(r => {
                const opts = Array.isArray(r.options) ? r.options : JSON.parse(r.options || '[]');
                const isOpen = expanded === r.id;
                return (
                  <li key={r.id} className="retro-list-row wq-row">
                    {/* 題目行 */}
                    <div className="wq-top">
                      <button className="wq-expand" onClick={() => setExpanded(isOpen ? null : r.id)}>
                        {isOpen ? '▲' : '▼'}
                      </button>
                      <span className="wq-q-text">{r.question_text}</span>
                      <div className="wq-actions">
                        <button
                          className={`retro-action-btn star ${r.is_starred ? 'active' : ''}`}
                          onClick={() => handleStar(r.id)}
                          title={r.is_starred ? '取消收藏' : '加入收藏'}
                        >
                          {r.is_starred ? '★' : '☆'}
                        </button>
                        <button
                          className="retro-action-btn danger"
                          onClick={() => handleDelete(r.id)}
                          title="刪除記錄"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {/* 展開詳解 */}
                    {isOpen && (
                      <div className="wq-detail">
                        <div className="wq-options">
                          {opts.map((opt, i) => {
                            const isCorrect = i === r.correct_idx;
                            const isWrong   = i === r.student_idx && !isCorrect;
                            return (
                              <div key={i} className={`wq-option ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}>
                                <span className="wq-opt-label" style={{ background: OPTION_COLORS[i] }}>
                                  {OPTION_LABELS[i]}
                                </span>
                                <span className="wq-opt-text">{opt}</span>
                                {isCorrect && <span className="wq-badge correct-badge">✓ 正確</span>}
                                {isWrong   && <span className="wq-badge wrong-badge">✗ 你的答案</span>}
                              </div>
                            );
                          })}
                        </div>
                        {r.explanation && (
                          <div className="wq-explanation">
                            <strong>詳解：</strong>{r.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="retro-modal-footer">
          <span className="retro-count">共 {records.length} 筆錯題 | 收藏 {starredCount} 筆</span>
          <button className="retro-btn gray-btn" onClick={onClose}>關閉</button>
        </div>

      </div>
    </div>
  );
}

export default WrongQuestionsModal;
