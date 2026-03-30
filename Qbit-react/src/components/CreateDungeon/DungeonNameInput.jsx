import React from 'react';

function DungeonNameInput({ value, onChange, pinkBtnImg }) {
  return (
    <div className="input-item">
      <img src={pinkBtnImg} className="pink-frame" alt="frame" />
      <input 
        type="text" 
        placeholder="地下城名稱" 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
      />
    </div>
  );
}

export default DungeonNameInput;