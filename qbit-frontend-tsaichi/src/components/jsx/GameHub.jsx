import { useState } from 'react';
import SettingsModal from './SettingsModal.jsx';
import '../css/GameHub.css';
// 引入你的地圖圖片
import villageMap from '../../assets/phaser_mockup_map.jpg';

function GameHub({ account, onLogout }) {
  const [showSettings, setShowSettings] = useState(false);

  // 進入村莊的功能（例如：切換場景）
  const handleEnterVillage = () => {
    alert("正在加載村莊地圖...");
    // 這裡以後可以串接 Phaser 切換場景的邏輯
  };

  return (
    <div className="game-hub-layer">
      
      {/* --- ✨ 1. 精緻化的右上角狀態列 --- */}
      <div className="hub-status-bar">
        <div className="player-badge">
          <span className="player-icon">👤</span>
          <span className="player-name-text">{account || "冒險者"}</span>
        </div>
        <div className="status-divider"></div>
        {/* ✨ 設定按鈕，這裡我們加上精緻的樣式 */}
        <button 
          className="settings-icon-btn" 
          onClick={() => setShowSettings(true)}
          title="系統設定"
        >
          ⚙️
        </button>
      </div>

      {/* --- ✨ 2. 中央互動式地圖區域 --- */}
      <div id="phaser-village-container" className="village-interactive-map">
        <img src={villageMap} className="map-bg" alt="Village Map" />
        
        {/* ✨ 功能點擊區域 (隱形或半透明，精確覆蓋建築物) */}
        <div className="map-overlay">
          {/* 左一房子: 登出 */}
          <div 
            className="click-region house-logout" 
            onClick={onLogout}
            title="登出遊戲"
          >
            <span className="hover-hint">LogOut</span>
          </div>
          
          {/* 左二武器店: 進入村莊 */}
          <div 
            className="click-region house-village" 
            onClick={handleEnterVillage}
            title="進入村莊"
          >
            <span className="hover-hint">Enter</span>
          </div>
          
          {/* 左三公告欄: 通知 */}
          <div 
            className="click-region board-notice" 
            onClick={() => alert("公告欄：目前沒有新通知")}
            title="查看通知"
          >
            <span className="hover-hint">Notice</span>
          </div>
          
          {/* 最右商店: 商店 */}
          <div 
            className="click-region house-shop" 
            onClick={() => alert("商店介面正在加載...")}
            title="進入商店"
          >
            <span className="hover-hint">Shop</span>
          </div>
        </div>

        {/* 預留給 Phaser 掛載的 Layer */}
        <div id="phaser-canvas-layer"></div>
      </div>

      {/* --- 3. 設定彈窗 --- */}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}

export default GameHub;