import { useState, useEffect } from 'react';
import SettingsModal from './SettingsModal.jsx';
import NoticeModal from './NoticeModal.jsx';
import TeacherVillageModal from './TeacherVillageModal.jsx';
import TutorialCoach from './TutorialCoach.jsx';
import HelpButton from './HelpButton.jsx';
import '../css/GameHub.css';

// 引入與學生端相同的素材
import { getHubBg } from '../../utils/backgroundSprites.js';
import { HUB_BUILDING_POSITIONS } from '../../utils/hubConfig.js';
import { checkTutorialSeen, markTutorialSeen } from '../../utils/tutorialSeen.js';
import { getCharSprites, CHARACTER_SETS } from '../../utils/characterSprites.js';
import { LS_AVATAR_COLOR, DEFAULT_AVATAR_COLOR } from './ShopScene.jsx';
import logoutImg from '../../assets/logout.png';
import enterImg from '../../assets/hub_tower.png';
import notifyImg from '../../assets/notify.png';
import shopImg from '../../assets/shop.png';

function TeacherGameHub({ account, password, equippedChar, onLogout, onRename, onPasswordChange, onEnterVillage, onEnterShop }) {
  const hubBgEntry  = getHubBg(account);
  const charPreview = (equippedChar ? CHARACTER_SETS[equippedChar] : null)?.preview ?? getCharSprites(account).preview;
  const avatarColor = localStorage.getItem(LS_AVATAR_COLOR) || DEFAULT_AVATAR_COLOR;
  const [showSettings,     setShowSettings]     = useState(false);
  const [showNotice,       setShowNotice]       = useState(false);
  const [showVillageModal, setShowVillageModal] = useState(false);
  const [hoveredBuilding,  setHoveredBuilding]  = useState(null);

  // ── 新手教學（看過了狀態綁帳號存後端，不受瀏覽器/伺服器重開影響）───
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    checkTutorialSeen(account, 'hub').then(seen => {
      if (!cancelled && !seen) setShowTutorial(true);
    });
    return () => { cancelled = true; };
  }, [account]);

  const finishHubTutorial = () => {
    markTutorialSeen(account, 'hub');
    setShowTutorial(false);
  };

  const buildings = [
    { id: 'logout',   img: logoutImg, label: 'LogOut',           action: onLogout,                        ...HUB_BUILDING_POSITIONS.logout },
    { id: 'training', img: enterImg,  label: 'Training Manager', action: () => setShowVillageModal(true), ...HUB_BUILDING_POSITIONS.tower  },
    { id: 'notice',   img: notifyImg, label: 'Notice Board',     action: () => setShowNotice(true),       ...HUB_BUILDING_POSITIONS.notice },
    { id: 'shop',     img: shopImg,   label: 'Shop',             action: () => onEnterShop?.(),          ...HUB_BUILDING_POSITIONS.shop   },
  ];

  const hubTutorialSteps = [
    {
      target: null,
      title: '歡迎使用 Qbit 教師後台！',
      body: '讓我們快速了解一下這裡的功能。',
    },
    {
      target: buildings.find(b => b.id === 'training'),
      title: '訓練管理室 Training Manager',
      body: '點擊這裡建立或進入你的村莊，開始管理班級。',
    },
    {
      target: buildings.find(b => b.id === 'notice'),
      title: '公告欄 Notice Board',
      body: '在這裡查看與發布給學生的公告。',
    },
    {
      target: buildings.find(b => b.id === 'shop'),
      title: '商店 Shop',
      body: '使用金幣購買角色造型與裝飾。',
    },
    {
      target: null,
      title: '準備好了嗎？',
      body: '點擊『訓練管理室』開始建立你的第一個村莊吧！',
    },
  ];

  return (
    <div className="game-hub-layer teacher-mode">
      <HelpButton
        style={{ left: 20, top: 20, right: 'auto' }}
        onClick={() => { setTutorialStep(0); setShowTutorial(true); }}
      />

      {/* 頂部狀態欄：顯示教師身分 */}
      <div className="hub-status-bar">
        <div className="avatar-placeholder" style={{ background: avatarColor, overflow: 'hidden', padding: 0 }}>
          {charPreview
            ? <img src={charPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', imageRendering: 'pixelated' }} />
            : account ? account[0].toUpperCase() : "?"}
        </div>
        <div className="player-info">
          <span className="player-name-text">{account || "老師"}</span>
          <span className="player-role-tag">TEACHER</span>
        </div>
        <div className="status-divider"></div>
        <button className="settings-icon-btn" onClick={() => setShowSettings(true)}>⚙️</button>
      </div>

      <div className="village-interactive-map">
        {hubBgEntry.isVideo
          ? <video key={hubBgEntry.src} src={hubBgEntry.src} autoPlay loop muted playsInline className="map-bg-fixed" />
          : <img src={hubBgEntry.src} className="map-bg-fixed" alt="Teacher Map" />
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

      {/* 彈窗組件 */}
      {showNotice && <NoticeModal account={account} isTeacher onClose={() => setShowNotice(false)} />}
      {showSettings && <SettingsModal account={account} password={password} onClose={() => setShowSettings(false)} onRename={onRename} onPasswordChange={onPasswordChange} />}
      {showVillageModal && (
        <TeacherVillageModal
          account={account}
          onClose={() => setShowVillageModal(false)}
          onEnterVillage={(village) => { setShowVillageModal(false); onEnterVillage(village); }}
        />
      )}

      {showTutorial && (
        <TutorialCoach
          steps={hubTutorialSteps}
          stepIndex={tutorialStep}
          onStepChange={setTutorialStep}
          onSkip={finishHubTutorial}
          onDone={finishHubTutorial}
        />
      )}
    </div>
  );
}

export default TeacherGameHub;