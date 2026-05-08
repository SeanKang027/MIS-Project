import { useState, useEffect } from 'react';
import '../css/NoticeModal.css';

// account  → 從 GameHub 開啟時傳入，撈學生所有村莊的公告
// villageId → 從 VillageScene 開啟時傳入，撈特定村莊的公告
function NoticeModal({ account, villageId, onClose }) {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = villageId
      ? `http://localhost:5001/api/notices/${villageId}`
      : `http://localhost:5001/api/notices/student/${encodeURIComponent(account)}`;

    fetch(url)
      .then(r => r.json())
      .then(data => { if (data.success) setNotices(data.notices); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [account, villageId]);

  const formatDate = (ts) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="notice-parchment-container" onClick={e => e.stopPropagation()}>
        <div className="parchment-content-layer">

          <button className="close-x-btn" onClick={onClose}>×</button>

          <h2 className="notice-title">📢 村莊公告</h2>

          <div className="notice-content">
            {loading ? (
              <p style={{ textAlign: 'center', color: '#555' }}>載入中...</p>
            ) : notices.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#555' }}>目前沒有公告</p>
            ) : (
              notices.map((n) => (
                <div key={n.notice_id} className="notice-item">
                  <div className="notice-meta">
                    <span className="notice-sender">📌 {n.sender_account}</span>
                    {n.village_name && (
                      <span className="notice-village">【{n.village_name}】</span>
                    )}
                    <span className="notice-date">{formatDate(n.created_at)}</span>
                  </div>
                  <p className="notice-text">{n.content}</p>
                </div>
              ))
            )}
          </div>

          <div className="modal-actions">
            <button className="retro-btn" onClick={onClose}>我知道了！</button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default NoticeModal;
