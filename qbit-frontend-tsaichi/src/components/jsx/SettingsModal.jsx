import React, { useState } from 'react';
import "../css/SettingsModal.css";

function SettingsModal({ account, onClose, onRename }) {
  const [showPassword, setShowPassword] = useState(false);
  const [newName, setNewName] = useState(account);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <h2 className="modal-title">SYSTEM SETTINGS</h2>
        
        <div className="settings-content">
          {/* --- 音效控制 --- */}
          <div className="setting-group">
            <h3>AUDIO</h3>
            <div className="setting-row">
              <label>背景音效 (BGM)</label>
              <input type="range" min="0" max="100" />
            </div>
            <div className="setting-row">
              <label>遊戲音效 (SFX)</label>
              <input type="range" min="0" max="100" />
            </div>
          </div>

          <hr className="retro-hr" />

          {/* --- 帳號管理 --- */}
          <div className="setting-group">
            <h3>ACCOUNT</h3>
            <div className="setting-row">
              <label>目前帳號</label>
              <span className="account-text">{account}</span>
            </div>
            
            <div className="setting-row">
              <label>登入密碼</label>
              <div className="password-box">
                <span className="password-text">
                  {showPassword ? "P@ssw0rd123" : "********"}
                </span>
                <button 
                  className="eye-btn" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️" : "🙈"}
                </button>
              </div>
            </div>

            <div className="setting-row column">
              <label>修改角色名稱</label>
              <div className="input-with-btn">
                <input 
                  type="text" 
                  value={newName} 
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="輸入新名稱..."
                />
                {/* ✨ 這裡改名為 sm-modal-btn */}
                <button className="sm-modal-btn" onClick={() => onRename(newName)}>
                  套用
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          {/* ✨ 這裡改名為 modal-btn */}
          <button className="modal-btn" onClick={onClose}>CLOSE</button>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;