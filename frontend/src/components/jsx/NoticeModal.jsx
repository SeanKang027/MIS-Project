import { useState, useEffect } from 'react';
import '../css/RetroModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

function NoticeModal({ account, villageId, isTeacher, onClose }) {
  useEscToClose(onClose);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [readIds, setReadIds] = useState(new Set());

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(`readNotices_${account}`) || '[]');
      setReadIds(new Set(stored));
    } catch {
      setReadIds(new Set());
    }
  }, [account]);

  const fetchNotices = () => {
    const url = villageId
      ? `${API_BASE}/api/notices/${villageId}`
      : isTeacher
        ? `${API_BASE}/api/notices/teacher/${encodeURIComponent(account)}`
        : `${API_BASE}/api/notices/student/${encodeURIComponent(account)}`;
    setLoading(true);
    fetch(url)
      .then(r => r.json())
      .then(data => { if (data.success) setNotices(data.notices); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotices(); }, [account, villageId, isTeacher]);

  const formatDate = (ts) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('確定刪除這則公告？')) return;
    await fetch(`${API_BASE}/api/notice/${noticeId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account }),
    });
    setNotices(prev => prev.filter(n => n.notice_id !== noticeId));
  };

  const handleMarkRead = (noticeId) => {
    const updated = new Set([...readIds, noticeId]);
    setReadIds(updated);
    localStorage.setItem(`readNotices_${account}`, JSON.stringify([...updated]));
  };

  return (
    <div className="retro-modal-overlay" onClick={onClose}>
      <div className="retro-modal" style={{ width: 540 }} onClick={e => e.stopPropagation()}>

        <div className="retro-modal-header">
          <h2 className="retro-modal-title">📢 村莊公告</h2>
          <button className="retro-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="retro-modal-body">
          {loading ? (
            <p className="retro-empty">載入中...</p>
          ) : notices.length === 0 ? (
            <p className="retro-empty">目前沒有公告</p>
          ) : (
            <ul className="retro-list">
              {notices.map(n => {
                const isRead = readIds.has(n.notice_id);
                return (
                  <li key={n.notice_id} className="retro-list-row"
                    style={{ flexDirection: 'column', alignItems: 'flex-start', opacity: isRead ? 0.6 : 1 }}>
                    <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontWeight: 'bold', fontSize: 12 }}>📌 {n.sender_account}</span>
                      {n.village_name && (
                        <span style={{ fontSize: 11, color: '#555' }}>【{n.village_name}】</span>
                      )}
                      <span style={{ fontSize: 11, color: '#888', marginLeft: 'auto' }}>{formatDate(n.created_at)}</span>
                      {isRead && <span style={{ fontSize: 10, color: '#5a5' }}>✓ 已讀</span>}
                    </div>
                    <p style={{ margin: '0 0 8px', fontSize: 13, lineHeight: 1.6 }}>{n.content}</p>
                    <div style={{ display: 'flex', gap: 6, alignSelf: 'flex-end' }}>
                      {isTeacher ? (
                        <button className="retro-action-btn danger" onClick={() => handleDelete(n.notice_id)}>
                          刪除
                        </button>
                      ) : (
                        !isRead && (
                          <button className="retro-action-btn read" onClick={() => handleMarkRead(n.notice_id)}>
                            標為已讀
                          </button>
                        )
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="retro-modal-footer">
          <span className="retro-count">共 {notices.length} 則公告</span>
          <button className="retro-btn gray-btn" onClick={onClose}>關閉</button>
        </div>

      </div>
    </div>
  );
}

export default NoticeModal;
