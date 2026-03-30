import React from 'react';

function CreationButtons({ onClick, pinkBtnImg }) {
  return (
    <div className="create-area" onClick={onClick}>
      <img src={pinkBtnImg} className="create-btn-img" alt="create" />
      <span className="create-text">CREATE</span>
    </div>
  );
}

export default CreationButtons;