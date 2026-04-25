import React, { useState } from 'react';
import '../css/EnterVillageModal.css';

// 引入妳找好的兩張像素建築圖
import homeImg from '../../assets/logout.png';
import worldImg from '../../assets/world_pixel_icon.png';

function EnterVillageModal({ onClose, onEnterSelf, onEnterOther }) {
  const [inviteCode, setInviteCode] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');

  const savedVillages = [
    { id: 'v1', name: '小明的技術村' },
    { id: 'v2', name: 'MIS 學霸特區' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="teleport-card-container" onClick={(e) => e.stopPropagation()}>
        
        <div className="modal-header">
          <span className="header-pixel-dot"></span>
          <h2 className="modal-title">SELECT DESTINATION</h2>
          <button className="pixel-close-x" onClick={onClose}>×</button>
        </div>

        <div className="selection-wrapper">
          {/* 左側：個人領地 */}
          <div className="choice-box self-box" onClick={onEnterSelf}>
            <div className="img-frame">
              <img 
                src={homeImg} 
                className="pixel-building-img" 
                alt="Home" 
                style={{ width: '220px' }} /* ✨ 改這裡：調整左邊圖片寬度 */
              />
            </div>
            <div className="choice-info">
              <h3>我的村莊</h3>
              <p>HOME VILLAGE</p>
            </div>
            <button className="action-btn go-btn">GO !</button>
          </div>

          <div className="vertical-pixel-divider"></div>

          {/* 右側：探訪他人 */}
          <div className="choice-box other-box">
            <div className="img-frame">
              <img 
                src={worldImg} 
                className="pixel-building-img" 
                alt="World" 
                style={{ width: '120px' }} /* ✨ 改這裡：調整右邊圖片寬度 */
              />
            </div>
            
            <div className="visit-form">
              <div className="pixel-field">
                <label>村莊邀請碼 / INVITE CODE</label>
                <input 
                  type="text" 
                  maxLength="8"
                  placeholder="CODE..." 
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                />
              </div>

              <div className="pixel-field">
                <label>選取村莊 / VILLAGE</label>
                <select 
                  value={selectedVillage} 
                  onChange={(e) => setSelectedVillage(e.target.value)}
                >
                  <option value="">CHOOSE ONE...</option>
                  {savedVillages.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              className="action-btn visit-btn" 
              onClick={() => onEnterOther(inviteCode || selectedVillage)}
              disabled={!inviteCode && !selectedVillage}
            >
              VISIT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnterVillageModal;