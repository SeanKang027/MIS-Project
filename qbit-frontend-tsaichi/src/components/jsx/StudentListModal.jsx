import { useState, useEffect } from 'react';
import '../css/StudentListModal.css';

function StudentListModal({ account, villageId, villageName, isTeacher, onClose }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = () => {
    if (!villageId) return;
    setLoading(true);
    fetch(`http://localhost:5001/api/village/${villageId}/members`)
      .then(r => r.json())
      .then(data => { if (data.success) setMembers(data.members); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, [villageId]);

  const handleKick = async (studentAccount) => {
    if (!window.confirm(`確定要將 ${studentAccount} 移出村莊嗎？`)) return;
    try {
      const res = await fetch('http://localhost:5001/api/village/member', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ villageId, studentAccount }),
      });
      const data = await res.json();
      if (data.success) {
        setMembers(prev => prev.filter(m => m !== studentAccount));
      } else {
        alert(data.message);
      }
    } catch {
      alert('無法連線至伺服器');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="student-list-modal" onClick={e => e.stopPropagation()}>

        <div className="sl-header">
          <span className="header-pixel-dot"></span>
          <h2 className="sl-title">
            {isTeacher ? '學生管理' : '村莊同學'} — {villageName || '村莊'}
          </h2>
          <button className="pixel-close-x" onClick={onClose}>×</button>
        </div>

        <div className="sl-body">
          {loading ? (
            <p className="sl-empty">載入中...</p>
          ) : members.length === 0 ? (
            <p className="sl-empty">目前沒有學生在這個村莊</p>
          ) : (
            <ul className="sl-list">
              {members.map((m) => (
                <li key={m} className="sl-row">
                  <span className="sl-avatar">{m[0]?.toUpperCase()}</span>
                  <span className="sl-name">{m}</span>
                  {isTeacher && (
                    <button className="sl-kick-btn" onClick={() => handleKick(m)}>
                      踢除
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sl-footer">
          <span className="sl-count">共 {members.length} 位成員</span>
          <button className="retro-btn cancel-btn" onClick={onClose}>關閉</button>
        </div>

      </div>
    </div>
  );
}

export default StudentListModal;
