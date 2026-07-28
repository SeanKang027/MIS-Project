import { useState, useEffect } from 'react';
import '../css/RetroModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

function StudentListModal({ villageId, villageName, isTeacher, onClose }) {
  useEscToClose(onClose);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = () => {
    if (!villageId) return;
    queueMicrotask(() => setLoading(true));
    fetch(`${API_BASE}/api/village/${villageId}/members`)
      .then(r => r.json())
      .then(data => { if (data.success) setMembers(data.members); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, [villageId]);

  const handleKick = async (studentAccount) => {
    if (!window.confirm(`確定要將 ${studentAccount} 移出村莊嗎？`)) return;
    const res = await fetch(`${API_BASE}/api/village/member`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ villageId, studentAccount }),
    });
    const data = await res.json();
    if (data.success) setMembers(prev => prev.filter(m => m !== studentAccount));
    else alert(data.message);
  };

  return (
    <div className="retro-modal-overlay" onClick={onClose}>
      <div className="retro-modal" onClick={e => e.stopPropagation()}>

        <div className="retro-modal-header">
          <h2 className="retro-modal-title">
            {isTeacher ? '👥 學生管理' : '👥 村莊同學'} — {villageName || '村莊'}
          </h2>
          <button className="retro-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="retro-modal-body">
          {loading ? (
            <p className="retro-empty">載入中...</p>
          ) : members.length === 0 ? (
            <p className="retro-empty">目前沒有學生在這個村莊</p>
          ) : (
            <ul className="retro-list">
              {members.map(m => (
                <li key={m} className="retro-list-row">
                  <div style={{
                    width: 32, height: 32, background: '#000', color: '#ffcc00',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 'bold', fontSize: 14, border: '2px solid #000', flexShrink: 0,
                  }}>
                    {m[0]?.toUpperCase()}
                  </div>
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 'bold' }}>{m}</span>
                  {isTeacher && (
                    <button className="retro-action-btn danger" onClick={() => handleKick(m)}>
                      踢除
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="retro-modal-footer">
          <span className="retro-count">共 {members.length} 位成員</span>
          <button className="retro-btn gray-btn" onClick={onClose}>關閉</button>
        </div>

      </div>
    </div>
  );
}

export default StudentListModal;
