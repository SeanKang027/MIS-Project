import React, { useState } from 'react';
// 引入所有零件
import MonsterButtons from './MonsterButtons.jsx'; 
import FileUploadArea from './FileUploadArea.jsx';
import DungeonNameInput from './DungeonNameInput.jsx';
import QuestionSelect from './QuestionSelect.jsx';
import CreationButtons from './CreationButtons.jsx';

import './CreateDungeon.css'; 

// 圖片路徑
import bgImg from '../../assets/material_upload/upload_background.png';
import pinkBtnImg from '../../assets/material_upload/pink_button.png';
import uploadImg from '../../assets/material_upload/file_upload.png';

function DungeonCreationPage() {
  const [dungeonName, setDungeonName] = useState('');
  const [type, setType] = useState('BOSS');
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleCreate = () => {
    console.log("送出的數據：", { dungeonName, type, questionCount, selectedFile });
    alert(`地下城「${dungeonName}」已創建！`);
  };

  return (
    <div className="container">
      <img src={bgImg} className="background" alt="bg" />
      
      <div className="form-content">
        {/* 1. 命名 */}
        <DungeonNameInput value={dungeonName} onChange={setDungeonName} pinkBtnImg={pinkBtnImg} />

        {/* 2. 類型選擇：這裡應該要用 MonsterButtons */}
        <div className="row">
          <MonsterButtons label="BOSS" isSelected={type === 'BOSS'} onClick={()=>setType('BOSS')} btnImage={pinkBtnImg} />
          <MonsterButtons label="MONSTER" isSelected={type === 'MONSTER'} onClick={()=>setType('MONSTER')} btnImage={pinkBtnImg} />
        </div>

        {/* 3. 題數選擇 */}
        <QuestionSelect value={questionCount} onChange={setQuestionCount} pinkBtnImg={pinkBtnImg} />

        {/* 4. 檔案上傳 */}
        <FileUploadArea uploadImg={uploadImg} selectedFile={selectedFile} onFileChange={setSelectedFile} />
      </div>

      {/* 5. 送出按鈕：這裡應該要用 CreationButtons */}
      <CreationButtons onClick={handleCreate} pinkBtnImg={pinkBtnImg} />
    </div>
  );
}

export default DungeonCreationPage;