import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MonsterButtons from './MonsterButtons.jsx';
import FileUploadArea from './FileUploadArea.jsx';
import DungeonNameInput from './DungeonNameInput.jsx';
import QuestionSelect from './QuestionSelect.jsx';
import CreationButtons from './CreationButtons.jsx';
import './CreateDungeon.css';

import bgImg from '../../assets/material_upload/upload_background.png';
import pinkBtnImg from '../../assets/material_upload/pink_button.png';
import uploadImg from '../../assets/material_upload/file_upload.png';

function DungeonCreationPage() {
  const navigate = useNavigate();

  const [dungeonName, setDungeonName] = useState('');
  const [type, setType] = useState('BOSS');
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!selectedFile) { setError('請先上傳 PDF 教材'); return; }
    if (!dungeonName.trim()) { setError('請輸入地下城名稱'); return; }

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('pdf', selectedFile);
      formData.append('materialName', dungeonName.trim());
      formData.append('questionCount', String(questionCount));

      const res = await fetch('http://localhost:5001/api/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '出題失敗');

      // 出題成功 → 前往教師端建立房間
      navigate('/teacher', { state: { setId: data.setId } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <img src={bgImg} className="background" alt="bg" />

      <div className="form-content">
        <DungeonNameInput value={dungeonName} onChange={setDungeonName} pinkBtnImg={pinkBtnImg} />

        <div className="row">
          <MonsterButtons label="BOSS"    isSelected={type === 'BOSS'}    onClick={() => setType('BOSS')}    btnImage={pinkBtnImg} />
          <MonsterButtons label="MONSTER" isSelected={type === 'MONSTER'} onClick={() => setType('MONSTER')} btnImage={pinkBtnImg} />
        </div>

        <QuestionSelect value={questionCount} onChange={v => setQuestionCount(Number(v))} pinkBtnImg={pinkBtnImg} />

        <FileUploadArea uploadImg={uploadImg} selectedFile={selectedFile} onFileChange={setSelectedFile} />

        {error && <p className="create-error">{error}</p>}
        {loading && <p className="create-loading">AI 正在出題，請稍候...</p>}
      </div>

      <CreationButtons onClick={handleCreate} pinkBtnImg={pinkBtnImg} disabled={loading} />
    </div>
  );
}

export default DungeonCreationPage;
