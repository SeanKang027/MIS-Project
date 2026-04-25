import React, { useState, useEffect } from 'react';
import axios from 'axios';
import "../css/SettingsModal.css";

function SettingsModal({ account, password, onClose, onRename }) {
  const [showPassword, setShowPassword] = useState(false);
  const [newName, setNewName] = useState(account);

  useEffect(() => {
    setNewName(account);
  }, [account]);

  const handleRename = async () => {
    if (!newName || newName.trim() === account) return;
    try {
      const response = await axios.post('http://localhost:3001/api/rename', {
        account,
        newAccount: newName.trim(),
      });
      if (response.data.success) {
        alert("ID 修改成功！");
        onRename(newName.trim());
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "無法連線至伺服器";
      alert(errorMsg);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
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

          {/* --- 帳號管理 --- */}
          <div className="setting-group">
            <h3>ACCOUNT</h3>
            <div className="setting-row">
              <label>目前帳號 ID</label>
              <span className="account-text">{account}</span>
            </div>

            <div className="setting-row">
              <label>登入密碼</label>
              <div className="password-box">
                <span className="password-text">
                  {showPassword ? password : "********"}
                </span>
                <button
                  className="eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️" : "🙈"}
                </button>
              </div>
            </div>

            <div className="setting-row">
              <label>修改帳號 ID</label>
              <div className="input-with-btn">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="輸入新名稱..."
                />
                <button className="sm-modal-btn" onClick={handleRename}>
                  套用
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="modal-btn" onClick={onClose}>CLOSE</button>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
