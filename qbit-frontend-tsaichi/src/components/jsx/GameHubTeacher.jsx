import { useState } from 'react';
import SettingsModal from './SettingsModal.jsx';
import NoticeModal from './NoticeModal.jsx';
import '../css/GameHub.css';

// 引入與學生端相同的素材
import background2 from '../../assets/background2.jpg';
import logoutImg from '../../assets/logout.png';
import enterImg from '../../assets/enter.png'; // 對應 Training
import notifyImg from '../../assets/notify.png'; // 對應 Notice

function GameHubTeacher({ account, password, onLogout, onRename }) {
  const [showSettings, setShowSettings] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [hoveredBuilding, setHoveredBuilding] = useState(null);

  // 教師端：僅保留左側三個核心物件
  const buildings = [
    { 
      id: 'logout', 
      img: logoutImg, 
      label: 'LogOut', 
      action: onLogout, 
      left: '-5%', 
      top: '42%', 
      width: '400px' 
    },
    { 
      id: 'training', 
      img: enterImg, 
      label: 'Training Manager', // 教師端標籤改為管理導向
      action: () => alert("進入 AI 題目生成與題庫管理系統"), 
      left: '30%', 
      top: '21%', 
      width: '200px' 
    },
    { 
      id: 'notice', 
      img: notifyImg, 
      label: 'Notice Board', 
      action: () => setShowNotice(true), 
      left: '58%', 
      top: '30%', 
      width: '250px' 
    },
  ];

  return (
    <div className="game-hub-layer teacher-mode">
      {/* 頂部狀態欄：顯示教師身分 */}
      <div className="hub-status-bar">
        <div className="avatar-placeholder" style={{ background: '#7b68ee' }}>
          {account ? account[0].toUpperCase() : "?"}
        </div>
        <div className="player-info">
          <span className="player-name-text">{account || "老師"}</span>
          <span className="player-role-tag">TEACHER</span>
        </div>
        <div className="status-divider"></div>
        <button className="settings-icon-btn" onClick={() => setShowSettings(true)}>⚙️</button>
      </div>

      <div className="village-interactive-map">
        <img src={background2} className="map-bg-fixed" alt="Teacher Map" />
        <div className="objects-layer">
          {buildings.map((b) => (
            <div 
              key={b.id}
              className={`interactive-building ${hoveredBuilding === b.id ? 'is-scaling' : ''}`}
              style={{ left: b.left, top: b.top }}
              onMouseEnter={() => setHoveredBuilding(b.id)}
              onMouseLeave={() => setHoveredBuilding(null)}
              onClick={b.action}
            >
              <img 
                src={b.img} 
                className="building-sprite" 
                style={{ width: b.width }} 
                alt={b.label} 
              />
              {hoveredBuilding === b.id && (
                <div className="building-tooltip">{b.label}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 彈窗組件 */}
      {showNotice && <NoticeModal onClose={() => setShowNotice(false)} isTeacher={true} />}
      {showSettings && <SettingsModal account={account} password={password} onClose={() => setShowSettings(false)} onRename={onRename} />}
    </div>
  );
}

export default GameHubTeacher;