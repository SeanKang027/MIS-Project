import { useState, useEffect } from 'react';
import { API_BASE } from '../../config.js';

const LABELS = ['A', 'B', 'C', 'D'];
const COLORS = ['#c0392b', '#2980b9', '#d4a017', '#27ae60'];
const FONT = "'Cubic 11', 'Courier New', monospace";

function EditQuestions({ dungeon, onBack, onStartKahoot }) {
  const [questions, setQuestions] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [toast,     setToast]     = useState('');

  useEffect(() => {
    if (!dungeon?.setId) return;
    fetch(`${API_BASE}/api/quiz/sets/${dungeon.setId}`)
      .then(r => r.json())
      .then(data => { setQuestions(data.questions || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [dungeon?.setId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/quiz/sets/${dungeon.setId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions }),
      });
      const data = await res.json();
      showToast(data.ok ? '✅ 儲存成功！' : '❌ 儲存失敗');
    } catch {
      showToast('❌ 儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  const updateQ   = (qi, field, val) =>
    setQuestions(prev => prev.map((q, i) => i === qi ? { ...q, [field]: val } : q));

  const updateOpt = (qi, oi, val) =>
    setQuestions(prev => prev.map((q, i) =>
      i === qi ? { ...q, options: q.options.map((o, j) => j === oi ? val : o) } : q
    ));

  const btnBase = {
    fontFamily: FONT, fontSize: 13, borderRadius: 8,
    padding: '6px 16px', cursor: 'pointer', border: 'none',
  };

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      background: '#12122a', display: 'flex', flexDirection: 'column',
      overflow: 'hidden', fontFamily: FONT,
    }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 20px', background: '#0a0a1a',
        borderBottom: '3px solid #2a2a4a', flexShrink: 0,
      }}>
        <button onClick={onBack} style={{
          ...btnBase, background: 'rgba(255,255,255,0.08)',
          border: '2px solid rgba(255,255,255,0.2)', color: '#ccc',
        }}>← 返回</button>

        <span style={{ color: '#c4b5fd', fontSize: 15, fontWeight: 'bold', flex: 1 }}>
          ✏️&nbsp;{dungeon?.name || '題目編輯'}
        </span>

        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
          {questions.length} 題
        </span>

        <button onClick={handleSave} disabled={saving} style={{
          ...btnBase,
          background: saving ? '#444' : '#27ae60',
          border: '2px solid #1aac6a', color: '#fff',
          opacity: saving ? 0.6 : 1,
          cursor: saving ? 'default' : 'pointer',
        }}>
          {saving ? '儲存中…' : '💾 儲存'}
        </button>

        {dungeon?.type === 'BOSS' && (
          <button onClick={onStartKahoot} style={{
            ...btnBase,
            background: '#c0392b', border: '2px solid #e74c3c', color: '#fff',
          }}>
            ⚔️ 開始 Kahoot
          </button>
        )}
      </div>

      {/* ── Question list (scrollable) ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 28px 24px' }}>
        {loading ? (
          <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 80, fontSize: 14 }}>
            載入題目中…
          </p>
        ) : questions.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 80, fontSize: 13 }}>
            此題組沒有題目
          </p>
        ) : (
          questions.map((q, qi) => (
            <div key={qi} style={{
              background: '#1e1e3c', border: '2px solid #2e2e52',
              borderRadius: 10, padding: '14px 16px', marginBottom: 14,
            }}>
              {/* Question text */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                <span style={{ color: '#a78bfa', fontWeight: 'bold', fontSize: 14, paddingTop: 6, flexShrink: 0 }}>
                  Q{qi + 1}.
                </span>
                <textarea
                  value={q.question || ''}
                  onChange={e => updateQ(qi, 'question', e.target.value)}
                  rows={2}
                  style={{
                    flex: 1, background: '#12122a', border: '2px solid #3a3a5e',
                    borderRadius: 6, padding: '6px 10px', color: '#fff',
                    fontFamily: FONT, fontSize: 13, resize: 'none',
                    outline: 'none', lineHeight: 1.6,
                  }}
                />
              </div>

              {/* Options grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {LABELS.map((label, oi) => {
                  const isCorrect = q.answer_index === oi;
                  return (
                    <div
                      key={oi}
                      onClick={() => updateQ(qi, 'answer_index', oi)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        background: isCorrect ? 'rgba(39,174,96,0.18)' : 'rgba(0,0,0,0.25)',
                        border: `2px solid ${isCorrect ? '#27ae60' : '#3a3a5e'}`,
                        borderRadius: 8, padding: '6px 10px', cursor: 'pointer',
                        transition: 'border-color 0.15s',
                      }}
                    >
                      <span style={{ color: COLORS[oi], fontWeight: 'bold', fontSize: 15, width: 18, flexShrink: 0 }}>
                        {label}
                      </span>
                      <input
                        value={q.options?.[oi] ?? ''}
                        onChange={e => { e.stopPropagation(); updateOpt(qi, oi, e.target.value); }}
                        onClick={e => e.stopPropagation()}
                        style={{
                          flex: 1, background: 'transparent', border: 'none',
                          outline: 'none', color: '#e0e0e0', fontFamily: FONT,
                          fontSize: 12, padding: 0,
                        }}
                      />
                      {isCorrect && (
                        <span style={{ color: '#27ae60', fontSize: 14, flexShrink: 0 }}>✓</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, flexShrink: 0 }}>解析：</span>
                <input
                  value={q.explanation || ''}
                  onChange={e => updateQ(qi, 'explanation', e.target.value)}
                  placeholder="（可選填）"
                  style={{
                    flex: 1, background: '#12122a', border: '2px solid #2e2e52',
                    borderRadius: 6, padding: '4px 10px', color: '#888',
                    fontFamily: FONT, fontSize: 11, outline: 'none',
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Save toast ── */}
      {toast && (
        <div style={{
          position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(10,10,30,0.92)', border: '2px solid rgba(255,255,255,0.15)',
          borderRadius: 10, padding: '10px 28px', color: '#fff',
          fontFamily: FONT, fontSize: 14, pointerEvents: 'none', zIndex: 999,
          whiteSpace: 'nowrap',
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}

export default EditQuestions;
