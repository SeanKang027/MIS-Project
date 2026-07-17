import { useState } from 'react';
import SettingsModal from './SettingsModal.jsx';
import NoticeModal from './NoticeModal.jsx';
import EnterVillageModal from './EnterVillageModal.jsx'; // ✨ 新增引入
import '../css/GameHub.css';

import { getHubBg } from '../../utils/backgroundSprites.js';
import { HUB_BUILDING_POSITIONS } from '../../utils/hubConfig.js';
import { getCharSprites, CHARACTER_SETS } from '../../utils/characterSprites.js';
import { LS_AVATAR_COLOR, DEFAULT_AVATAR_COLOR } from './ShopScene.jsx';
import logoutImg from '../../assets/logout.png';
import enterImg from '../../assets/hub_tower.png';
import notifyImg from '../../assets/notify.png';
import shopImg from '../../assets/shop.png';

function GameHub({ account, password, coins = 0, equippedChar, onLogout, onRename, onPasswordChange, onEnterVillage, onEnterShop, onEnterSelf }) {
  const hubBgEntry    = getHubBg(account);
  const charPreview   = (equippedChar ? CHARACTER_SETS[equippedChar] : null)?.preview ?? getCharSprites(account).preview;
  const avatarColor   = localStorage.getItem(LS_AVATAR_COLOR) || DEFAULT_AVATAR_COLOR;
  const [showSettings, setShowSettings] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [showEnterModal, setShowEnterModal] = useState(false); // ✨ 狀態控制
  const [hoveredBuilding, setHoveredBuilding] = useState(null);

  const buildings = [
    { id: 'logout', img: logoutImg, label: 'LogOut', action: onLogout,                       ...HUB_BUILDING_POSITIONS.logout },
    { id: 'enter',  img: enterImg,  label: 'Enter',  action: () => setShowEnterModal(true),  ...HUB_BUILDING_POSITIONS.tower  },
    { id: 'notify', img: notifyImg, label: 'Notice', action: () => setShowNotice(true),       ...HUB_BUILDING_POSITIONS.notice },
    { id: 'shop',   img: shopImg,   label: 'Shop',   action: () => onEnterShop?.(),          ...HUB_BUILDING_POSITIONS.shop   },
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
        {/* 金幣餘額 */}
        <div className="coin-badge">
          <span className="coin-icon">🪙</span>
          <span className="coin-amount">{coins.toLocaleString()}</span>
        </div>
        <div className="status-divider"></div>
        <button className="settings-icon-btn" onClick={() => setShowSettings(true)}>⚙️</button>
      </div>

      <div className="village-interactive-map">
        {hubBgEntry.isVideo
          ? <video key={hubBgEntry.src} src={hubBgEntry.src} autoPlay loop muted playsInline className="map-bg-fixed" />
          : <img src={hubBgEntry.src} className="map-bg-fixed" alt="Village Background" />
        }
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