import React, { useState } from 'react';
import './DungeonCreation.css'; // 你們要寫的 CSS
import bgImg from '.\src\assets\教材上傳\教材上傳背景.png';
import FileUploadArea from './FileUploadArea'; // 你們要寫的上傳組件
import CreationButtons from './CreationButtons'; // 你們要寫的按鈕組件

function DungeonCreationPage() {
  // 3.1 管理「活的數據」 (State)
  const [dungeonName, setDungeonName] = useState(''); // 地下城名稱
  const [selectedType, setSelectedType] = useState('BOSS'); // 默認選擇 BOSS

  return (
    <div className="creation-screen">
      {/* 2.1 背景圖層 */}
      <img src={bgImg} className="creation-bg" alt="dungeon bg" />

    {/* 這就是你們最難處理的按鈕區域 */}
    <div className="buttons-group">
        {/* 6.1 輸入框組件 */}
        <input 
            type="text" 
            className="pixel-input dungeon-name-input"
            placeholder="地下城名稱"
            value={dungeonName}
            onChange={(e) => setDungeonName(e.target.value)}
        />

        {/* 3.1 選項按鈕組件：BOSS / MONSTER */}
        <div className="option-buttons">
            <CreationButtons 
                label="BOSS" 
                isSelected={selectedType === 'BOSS'}
                onClick={() => setSelectedType('BOSS')} 
            />
            <CreationButtons 
                label="MONSTER" 
                isSelected={selectedType === 'MONSTER'}
                onClick={() => setSelectedType('MONSTER')} 
            />
        </div>

        {/* 3.1 題數下拉選單組件 */}
        <div className="questions-input">
            {/* 這裡你們可以先用一個粉紅按鈕框住一個單純的數字 */}
            <input type="number" min="1" max="100" placeholder="題數" className="pixel-input" />
        </div>
    </div>

      {/* 下方的檔案上傳區 */}
      <FileUploadArea />

      {/* 6.1 創建按鈕組件 */}
      <button className="pixel-btn create-final-btn" onClick={() => alert('地下城已創建')}>
        CREATE
      </button>
    </div>
  );
}

export default DungeonCreationPage;