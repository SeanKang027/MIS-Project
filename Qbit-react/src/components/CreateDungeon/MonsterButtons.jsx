import React from 'react';

// 接收父層傳來的 label (文字), isSelected (是否被選中), onClick (點擊動作)
function MonsterButtons({ label, isSelected, onClick, btnImage }) {
  return (
    <div className={`btn-choice ${isSelected ? 'active' : ''}`} onClick={onClick}>
      <img src={btnImage} className="pink-frame-small" alt="frame" />
      <span>{label}</span>
    </div>
  );
}

export default MonsterButtons;