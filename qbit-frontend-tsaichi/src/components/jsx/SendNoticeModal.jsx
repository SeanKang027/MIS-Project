import { useState } from 'react';
import '../css/SendNoticeModal.css';

function SendNoticeModal({ account, villageId, villageName, onClose }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  const handleSend = async () => {
    if (!content.trim()) { alert('請輸入公告內容'); return; }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5001/api/notice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ villageId, account, content }),
      });
      const data = await res.json();
      if (data.success) {
        setSent(true);
        setContent('');
      } else {
        alert(data.message);
      }
    } catch {
      alert('無法連線至伺服器');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="send-notice-modal" onClick={e => e.stopPropagation()}>

        <div className="sn-header">
          <span className="header-pixel-dot"></span>
          <h2 className="sn-title">發送公告 — {villageName || '村莊'}</h2>
          <button className="pixel-close-x" onClick={onClose}>×</button>
        </div>

        <div className="sn-body">
          {sent && (
            <div className="sn-success">✅ 公告已送出！</div>
          )}
          <label className="sn-label">公告內容</label>
          <textarea
            className="sn-textarea"
            rows={6}
            maxLength={300}
            placeholder="輸入要傳達給所有學生的訊息..."
            value={content}
            onChange={e => { setContent(e.target.value); setSent(false); }}
          />
          <div className="sn-char-count">{content.length} / 300</div>
        </div>

        <div className="sn-footer">
          <button className="retro-btn cancel-btn" onClick={onClose}>取消</button>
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
  );
}

export default SendNoticeModal;
