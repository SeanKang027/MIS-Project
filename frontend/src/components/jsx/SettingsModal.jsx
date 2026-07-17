import React, { useState, useEffect } from 'react';
import axios from 'axios';
import "../css/SettingsModal.css";
import { API_BASE } from '../../config.js';
import { useAudio } from '../../utils/AudioContext.jsx';
import { useEscToClose } from '../../utils/useEscToClose.js';

function SettingsModal({ account, password, onClose, onRename, onPasswordChange }) {
  useEscToClose(onClose);
  const [showPassword, setShowPassword] = useState(false);
  const [newName, setNewName]           = useState(account);
  const [currentPw, setCurrentPw]       = useState('');
  const [newPw, setNewPw]               = useState('');
  const [confirmPw, setConfirmPw]       = useState('');
  const { bgmVolume, setBgmVolume, sfxVolume, setSfxVolume } = useAudio();

  useEffect(() => { setNewName(account); }, [account]);

  const handleRename = async () => {
    if (!newName || newName.trim() === account) return;
    try {
      const response = await axios.post(`${API_BASE}/api/rename`, {
        account,
        newAccount: newName.trim(),
      });
      if (response.data.success) {
        alert('ID 修改成功！');
        onRename(newName.trim());
      }
    } catch (error) {
      alert(error.response?.data?.message || '無法連線至伺服器');
    }
  };

  const handleChangePassword = async () => {
    if (!currentPw || !newPw) { alert('請填寫所有欄位'); return; }
    if (newPw !== confirmPw)  { alert('新密碼與確認密碼不一致'); return; }
    if (newPw.length < 6)     { alert('新密碼至少 6 位數'); return; }
    try {
      const response = await axios.post(`${API_BASE}/api/change-password`, {
        account,
        currentPassword: currentPw,
        newPassword: newPw,
      });
      if (response.data.success) {
        alert('密碼修改成功！');
        onPasswordChange?.(newPw);
        setCurrentPw(''); setNewPw(''); setConfirmPw('');
      }
    } catch (error) {
      alert(error.response?.data?.message || '無法連線至伺服器');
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
              <label>背景音樂 (BGM) {bgmVolume}%</label>
              <input
                type="range" min="0" max="100"
                value={bgmVolume}
                onChange={(e) => setBgmVolume(Number(e.target.value))}
              />
            </div>
            <div className="setting-row">
              <label>遊戲音效 (SFX) {sfxVolume}%</label>
              <input
                type="range" min="0" max="100"
                value={sfxVolume}
                onChange={(e) => setSfxVolume(Number(e.target.value))}
              />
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
                  {showPassword ? password : '********'}
                </span>
                <button className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? '👁️' : '🙈'}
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
                <button className="sm-modal-btn" onClick={handleRename}>套用</button>
              </div>
            </div>
          </div>

          {/* --- 修改密碼 --- */}
          <div className="setting-group">
            <h3>CHANGE PASSWORD</h3>
            <div className="setting-row">
              <label>目前密碼</label>
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="輸入目前密碼..."
                className="pw-input"
              />
            </div>
            <div className="setting-row">
              <label>新密碼</label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="輸入新密碼（6位以上）..."
                className="pw-input"
              />
            </div>
            <div className="setting-row">
              <label>確認新密碼</label>
              <div className="input-with-btn">
                <input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="再輸入一次..."
                  className="pw-input"
                />
                <button className="sm-modal-btn" onClick={handleChangePassword}>套用</button>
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
