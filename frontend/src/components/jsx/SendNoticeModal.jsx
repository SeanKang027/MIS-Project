import { useState } from 'react';
import '../css/RetroModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

function SendNoticeModal({ account, villageId, villageName, onClose }) {
  useEscToClose(onClose);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  const handleSend = async () => {
    if (!content.trim()) { alert('請輸入公告內容'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/notice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ villageId, account, content }),
      });
      const data = await res.json();
      if (data.success) { setSent(true); setContent(''); }
      else alert(data.message);
    } catch {
      alert('無法連線至伺服器');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="retro-modal-overlay" onClick={onClose}>
      <div className="retro-modal" style={{ width: 460 }} onClick={e => e.stopPropagation()}>

        <div className="retro-modal-header">
          <h2 className="retro-modal-title">📣 發送公告 — {villageName || '村莊'}</h2>
          <button className="retro-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="retro-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sent && (
            <div style={{
              padding: '8px 12px', border: '3px solid #000', background: '#b0f0b0',
              fontWeight: 'bold', fontSize: 13, boxShadow: '3px 3px 0 #000',
            }}>
              ✅ 公告已送出！
            </div>
          )}
          <label style={{ fontWeight: 'bold', fontSize: 13 }}>公告內容</label>
          <textarea
            rows={6}
            maxLength={300}
            placeholder="輸入要傳達給所有學生的訊息..."
            value={content}
            onChange={e => { setContent(e.target.value); setSent(false); }}
            style={{
              width: '100%', border: '3px solid #000', padding: 10,
              fontFamily: 'Courier New, monospace', fontSize: 13,
              resize: 'none', boxSizing: 'border-box', boxShadow: '3px 3px 0 #000',
            }}
          />
          <div style={{ textAlign: 'right', fontSize: 11, color: '#888' }}>{content.length} / 300</div>
        </div>

        <div className="retro-modal-footer">
          <div />
          <div className="retro-modal-footer-right">
            <button className="retro-btn gray-btn" onClick={onClose}>取消</button>
            <button
              className="retro-btn signup-btn"
              onClick={handleSend}
              disabled={loading || !content.trim()}
            >
              {loading ? '傳送中...' : '發送公告'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default SendNoticeModal;
