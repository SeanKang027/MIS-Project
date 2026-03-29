// src/components/jsx/NoticeModal.jsx
import React from 'react';
import '../css/NoticeModal.css';

function NoticeModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      
      {/* ✨ 1. 最底層容器：草地森林背景 */}
      <div className="notice-parchment-container" onClick={(e) => e.stopPropagation()}>
        
        {/* ✨ 2. 第二層容器：像素羊皮紙背景 */}
        <div className="parchment-content-layer">
          
          <button className="close-x-btn" onClick={onClose}>×</button>
          
          <h2 className="notice-title">公告：冒險者招募</h2>
          
          <div className="notice-content">
            <p>親愛的冒險者：</p>
            <p>村莊附近的哥布林最近越來越多，危及村莊安全！我們正在緊急招募勇者前去平定。</p>
            <p>有意者請前往⚔️副本區域。任務成功將獲得豐富獎勵：100g 和新興像素寶石 x5！</p>
            <p>—— 村長上</p>
          </div>
          
          <div className="modal-actions">
            {/* 使用我們在App.css裡定義過的帥氣黃色按鈕 */}
            <button className="retro-btn" onClick={onClose}>我知道了！</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NoticeModal;