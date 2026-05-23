import { useState } from 'react';
import SettingsModal from './SettingsModal.jsx';
import NoticeModal from './NoticeModal.jsx';
import EnterVillageModal from './EnterVillageModal.jsx'; // ✨ 新增引入
import './css/GameHub.css';

import { getHubBg } from './backgroundSprites.js';
import { getCharSprites } from './characterSprites.js';
import { LS_AVATAR_COLOR, DEFAULT_AVATAR_COLOR } from './ShopScene.jsx';
import logoutImg from '../../assets/tsaichi/logout.png';
import enterImg from '../../assets/tsaichi/enter.png';
import notifyImg from '../../assets/tsaichi/notify.png';
import shopImg from '../../assets/tsaichi/shop.png';

function GameHub({ account, password, onLogout, onRename, onPasswordChange, onEnterVillage, onEnterShop, onEnterSelf }) {
  const background2   = getHubBg(account).src;
  const charPreview   = getCharSprites(account).preview;
  const avatarColor   = localStorage.getItem(LS_AVATAR_COLOR) || DEFAULT_AVATAR_COLOR;
  const [showSettings, setShowSettings] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [showEnterModal, setShowEnterModal] = useState(false); // ✨ 狀態控制
  const [hoveredBuilding, setHoveredBuilding] = useState(null);

  const buildings = [
    { id: 'logout', img: logoutImg, label: 'LogOut', action: onLogout, left: '-5%', top: '42%', width: '28%' },
    { id: 'enter',  img: enterImg,  label: 'Enter',  action: () => setShowEnterModal(true), left: '30%', top: '21%', width: '14%' },
    { id: 'notify', img: notifyImg, label: 'Notice', action: () => setShowNotice(true), left: '58%', top: '30%', width: '17%' },
    { id: 'shop',   img: shopImg,   label: 'Shop',   action: () => onEnterShop?.(), left: '80%', top: '42%', width: '17%' },
  ];

  return (
    <div className="game-hub-layer">
      <div className="hub-status-bar">
        <div className="avatar-placeholder" style={{ background: avatarColor, overflow: 'hidden', padding: 0 }}>
          {charPreview
            ? <img src={charPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', imageRendering: 'pixelated' }} />
            : account ? account[0].toUpperCase() : "?"}
        </div>
        <div className="player-info">
          <span className="player-name-text">{account || "冒險者"}</span>
          <span className="player-role-tag">STUDENT</span>
        </div>
        <div className="status-divider"></div>
        <button className="settings-icon-btn" onClick={() => setShowSettings(true)}>⚙️</button>
      </div>

      <div className="village-interactive-map">
        <img src={background2} className="map-bg-fixed" alt="Village Background" />
        <div className="objects-layer">
          {buildings.map((b) => (
            <div 
              key={b.id}
              className={`interactive-building ${hoveredBuilding === b.id ? 'is-scaling' : ''}`}
              style={{ left: b.left, top: b.top, width: b.width }}
              onMouseEnter={() => setHoveredBuilding(b.id)}
              onMouseLeave={() => setHoveredBuilding(null)}
              onClick={b.action}
            >
              <img
                src={b.img}
                className="building-sprite"
                style={{ width: '100%' }}
                alt={b.label}
              />
              {hoveredBuilding === b.id && (
                <div className="building-tooltip">{b.label}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 彈窗組件掛載 */}
      {showNotice && <NoticeModal account={account} onClose={() => setShowNotice(false)} />}
      {showSettings && <SettingsModal account={account} password={password} onClose={() => setShowSettings(false)} onRename={onRename} onPasswordChange={onPasswordChange} />}
      
      {/* ✨ Enter 彈窗 */}
      {showEnterModal && (
        <EnterVillageModal
          account={account}
          onClose={() => setShowEnterModal(false)}
          onEnterSelf={() => { setShowEnterModal(false); onEnterSelf?.(); }}
          onEnterOther={(village) => { setShowEnterModal(false); onEnterVillage(village); }}
        />
      )}
    </div>
  );
}

export default GameHub;