import React, { useState } from 'react';
import './components/CreateDungeon/CreateDungeon.css';

// 引入圖片 (路徑已根據你的需求設定)
import bgImg from './assets/material_upload/upload_background.png';
import pinkBtnImg from './assets/material_upload/pink_button.png';
import uploadImg from './assets/material_upload/file_upload.png';

function App() {
  // --- 狀態管理 (儲存使用者的輸入) ---
  const [dungeonName, setDungeonName] = useState('');
  const [type, setType] = useState('BOSS'); // 預設選 BOSS
  const [questionCount, setQuestionCount] = useState(10); // 預設 10 題
  const [selectedFile, setSelectedFile] = useState(null);

  // --- 處理按下 Create 的功能 ---
  const handleCreate = () => {
    // 這裡就是你要回傳給後端的資料包
    const formData = {
      name: dungeonName,
      type: type,
      count: questionCount,
      file: selectedFile
    };
    
    console.log("回傳給後端的資料：", formData);
    alert(`地下城「${dungeonName}」創建成功！(資料已印在 Console)`);
    // 實際開發時，這裡會寫 fetch(API_URL, { method: 'POST', body: formData })
  };

  return (
    <div className="container">
      {/* 背景圖層 */}
      <img src={bgImg} className="background" alt="bg" />

      <div className="form-content">
        
        {/* 1. 地下城名稱輸入 */}
        <div className="input-item">
          <img src={pinkBtnImg} className="pink-frame" alt="frame" />
          <input 
            type="text" 
            placeholder="地下城名稱" 
            value={dungeonName}
            onChange={(e) => setDungeonName(e.target.value)}
          />
        </div>

        {/* 2. BOSS / MONSTER 擇一按鈕 */}
        <div className="row">
          <div className={`btn-choice ${type === 'BOSS' ? 'active' : ''}`} onClick={() => setType('BOSS')}>
            <img src={pinkBtnImg} className="pink-frame-small" alt="frame" />
            <span>BOSS</span>
          </div>
          <div className={`btn-choice ${type === 'MONSTER' ? 'active' : ''}`} onClick={() => setType('MONSTER')}>
            <img src={pinkBtnImg} className="pink-frame-small" alt="frame" />
            <span>MONSTER</span>
          </div>
        </div>

        {/* 3. 題數下拉選單 */}
        <div className="input-item">
          <img src={pinkBtnImg} className="pink-frame" alt="frame" />
          <select value={questionCount} onChange={(e) => setQuestionCount(e.target.value)}>
            <option value="10">題數：10</option>
            <option value="20">題數：20</option>
            <option value="30">題數：30</option>
            <option value="40">題數：40</option>
            <option value="50">題數：50</option>
            <option value="60">題數：60</option>
            <option value="70">題數：70</option>
            <option value="80">題數：80</option>
            <option value="90">題數：90</option>
            <option value="100">題數：100</option>
          </select>
        </div>

        {/* 4. 檔案上傳區 */}
        <div className="upload-section">
          {/* 將 label 變成一個「箱子」 */}
          <label htmlFor="file-upload" className="upload-wrapper">
    
          {/* 底圖：電腦圖片 */}
          <img src={uploadImg} className="upload-icon" alt="upload" />
          
          {/* 文字層：浮在電腦上面 */}
          <div className="file-info-on-img">
            {selectedFile ? (
              <p className="file-status selected">{selectedFile.name}</p>
            ) : (
              <p className="file-status">點擊上傳教材</p>
            )}
          </div>
        </label>
          
          <input 
            id="file-upload" 
            type="file" 
            style={{ display: 'none' }} 
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </div>
      </div>

      {/* 5. CREATE 按鈕 */}
      <div className="create-area" onClick={handleCreate}>
        <img src={pinkBtnImg} className="create-btn-img" alt="create" />
        <span className="create-text">CREATE</span>
      </div>
    </div>
  );
}

export default App;