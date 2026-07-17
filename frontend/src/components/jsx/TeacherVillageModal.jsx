import { useState, useEffect } from 'react';
import TutorialCoach from './TutorialCoach.jsx';
import '../css/EnterVillageModal.css';
import { useEscToClose } from '../../utils/useEscToClose.js';
import { API_BASE } from '../../config.js';
import { checkTutorialSeen, markTutorialSeen } from '../../utils/tutorialSeen.js';

const villageTipSteps = [
  {
    target: null,
    title: '建立或加入村莊',
    body: '建立村莊（CREATE VILLAGE）來開設新班級，或從右側選取已建立的村莊並點擊 ENTER 進入。建立成功後會產生一個邀請碼，分享給學生即可加入！',
  },
];

function TeacherVillageModal({ account, onClose, onEnterVillage }) {
  useEscToClose(onClose);
  const [villageName,  setVillageName]  = useState('');
  const [createdVillage, setCreatedVillage] = useState(null); // { village_name, invite_code }
  const [villages,     setVillages]     = useState([]);
  const [selectedId,   setSelectedId]   = useState('');
  const [loading,      setLoading]      = useState(false);

  // ── 新手教學（單步提示，看過了狀態綁帳號存後端）─────────────
  const [showTip, setShowTip] = useState(false);
  useEffect(() => {
    let cancelled = false;
    checkTutorialSeen(account, 'villageModal').then(seen => {
      if (!cancelled && !seen) setShowTip(true);
    });
    return () => { cancelled = true; };
  }, [account]);
  const finishVillageTip = () => {
    markTutorialSeen(account, 'villageModal');
    setShowTip(false);
  };

  // 拉取該教師已建立的村莊
  const fetchVillages = () => {
    fetch(`${API_BASE}/api/villages?account=${encodeURIComponent(account)}`)
      .then(r => r.json())
      .then(data => { if (data.success) setVillages(data.villages); })
      .catch(() => {});
  };

  useEffect(() => { fetchVillages(); }, []);

  const handleCreate = async () => {
    if (!villageName.trim()) { alert('請輸入村莊名稱'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/village`, {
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

      {showTip && (
        <TutorialCoach
          steps={villageTipSteps}
          stepIndex={0}
          onStepChange={() => {}}
          onSkip={finishVillageTip}
          onDone={finishVillageTip}
        />
      )}
    </div>
  );
}

export default TeacherVillageModal;
