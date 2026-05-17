import { useState, useEffect } from 'react';
import '../css/EnterVillageModal.css';

function TeacherVillageModal({ account, onClose, onEnterVillage }) {
  const [villageName,  setVillageName]  = useState('');
  const [createdVillage, setCreatedVillage] = useState(null); // { village_name, invite_code }
  const [villages,     setVillages]     = useState([]);
  const [selectedId,   setSelectedId]   = useState('');
  const [loading,      setLoading]      = useState(false);

  // 拉取該教師已建立的村莊
  const fetchVillages = () => {
    fetch(`http://localhost:5001/api/villages?account=${encodeURIComponent(account)}`)
      .then(r => r.json())
      .then(data => { if (data.success) setVillages(data.villages); })
      .catch(() => {});
  };

  useEffect(() => { fetchVillages(); }, []);

  const handleCreate = async () => {
    if (!villageName.trim()) { alert('請輸入村莊名稱'); return; }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5001/api/village', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ account, villageName }),
      });
      const data = await res.json();
      if (data.success) {
        setCreatedVillage(data.village);
        setVillageName('');
        fetchVillages(); // 刷新下拉選單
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
    const village = villages.find(v => String(v.village_id) === String(selectedId));
    if (village) onEnterVillage(village);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="teleport-card-container" onClick={e => e.stopPropagation()}>

        <div className="modal-header">
          <span className="header-pixel-dot"></span>
          <h2 className="modal-title">VILLAGE PORTAL</h2>
          <button className="pixel-close-x" onClick={onClose}>×</button>
        </div>

        <div className="selection-wrapper">

          {/* 左側：建立村莊 */}
          <div className="choice-box">
            <div className="choice-info">
              <h3>建立村莊</h3>
              <p>CREATE VILLAGE</p>
            </div>

            <div className="visit-form">
              <div className="pixel-field">
                <label>村莊名稱 / VILLAGE NAME</label>
                <input
                  type="text"
                  placeholder="NAME..."
                  value={villageName}
                  onChange={e => setVillageName(e.target.value)}
                  maxLength={50}
                />
              </div>
            </div>

            {createdVillage && (
              <div style={{
                margin: '10px 0', padding: '10px',
                background: '#1a1a1a', border: '2px solid #4caf50',
                color: '#4caf50', textAlign: 'center', fontSize: 12,
                fontFamily: 'monospace', width: '100%',
              }}>
                <div>✅ 建立成功！</div>
                <div style={{ marginTop: 6, fontSize: 18, letterSpacing: 4 }}>
                  {createdVillage.invite_code}
                </div>
                <div style={{ fontSize: 10, color: '#888', marginTop: 4 }}>邀請碼</div>
              </div>
            )}

            <button
              className="action-btn go-btn"
              onClick={handleCreate}
              disabled={loading}
            >
              {loading ? '...' : 'CREATE'}
            </button>
          </div>

          <div className="vertical-pixel-divider"></div>

          {/* 右側：進入村莊 */}
          <div className="choice-box">
            <div className="choice-info">
              <h3>進入村莊</h3>
              <p>ENTER VILLAGE</p>
            </div>

            <div className="visit-form">
              <div className="pixel-field">
                <label>選取村莊 / SELECT VILLAGE</label>
                <select
                  value={selectedId}
                  onChange={e => setSelectedId(e.target.value)}
                >
                  <option value="">CHOOSE ONE...</option>
                  {villages.map(v => (
                    <option key={v.village_id} value={v.village_id}>
                      {v.village_name}（{v.invite_code}）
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

export default TeacherVillageModal;
