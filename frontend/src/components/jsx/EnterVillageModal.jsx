import { useState, useEffect } from 'react';
import '../css/EnterVillageModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';

function EnterVillageModal({ account, onClose, onEnterSelf, onEnterOther }) {
  useEscToClose(onClose);
  const [inviteCode,    setInviteCode]    = useState('');
  const [savedVillages, setSavedVillages] = useState([]);
  const [selectedId,    setSelectedId]    = useState('');
  const [loading,       setLoading]       = useState(false);

  const fetchVillages = () => {
    if (!account) return;
    fetch(`${API_BASE}/api/student-villages?account=${encodeURIComponent(account)}`)
      .then(r => r.json())
      .then(data => { if (data.success) setSavedVillages(data.villages); })
      .catch(() => {});
  };

  useEffect(() => { fetchVillages(); }, [account]);

  const handleJoin = async () => {
    if (!inviteCode.trim()) { alert('請輸入邀請碼'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/village/join`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ account, inviteCode: inviteCode.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`成功加入「${data.village.village_name}」！`);
        setInviteCode('');
        fetchVillages();
      } else {
        alert(data.message);
      }
    } catch {
      alert('無法連線至伺服器');
    } finally {
      setLoading(false);
    }
  };

  const handleEnter = () => {
    if (!selectedId) { alert('請選擇一個村莊'); return; }
    const village = savedVillages.find(v => String(v.village_id) === String(selectedId));
    if (village) onEnterOther(village);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="teleport-card-container" style={{ width: 900 }} onClick={e => e.stopPropagation()}>

        <div className="modal-header">
          <span className="header-pixel-dot"></span>
          <h2 className="modal-title">VILLAGE PORTAL</h2>
          <button className="pixel-close-x" onClick={onClose}>×</button>
        </div>

        <div className="selection-wrapper">

          {/* 1. 我的村莊 */}
          <div className="choice-box">
            <div className="choice-info">
              <h3>我的村莊</h3>
              <p>HOME VILLAGE</p>
            </div>
            <button className="action-btn go-btn" onClick={onEnterSelf}>
              GO !
            </button>
          </div>

          <div className="vertical-pixel-divider"></div>

          {/* 2. 加入村莊 */}
          <div className="choice-box">
            <div className="choice-info">
              <h3>加入村莊</h3>
              <p>JOIN VILLAGE</p>
            </div>
            <div className="visit-form">
              <div className="pixel-field">
                <label>邀請碼 / INVITE CODE</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="CODE..."
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value.toUpperCase())}
                />
              </div>
            </div>
            <button
              className="action-btn join-btn"
              onClick={handleJoin}
              disabled={loading || !inviteCode.trim()}
            >
              {loading ? '...' : 'JOIN'}
            </button>
          </div>

          <div className="vertical-pixel-divider"></div>

          {/* 3. 進入村莊 */}
          <div className="choice-box">
            <div className="choice-info">
              <h3>進入村莊</h3>
              <p>ENTER VILLAGE</p>
            </div>
            <div className="visit-form">
              <div className="pixel-field">
                <label>已加入的村莊 / JOINED</label>
                <select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                  <option value="">CHOOSE ONE...</option>
                  {savedVillages.map(v => (
                    <option key={v.village_id} value={v.village_id}>
                      {v.village_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="action-btn visit-btn"
              onClick={handleEnter}
              disabled={!selectedId}
            >
              ENTER
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default EnterVillageModal;
