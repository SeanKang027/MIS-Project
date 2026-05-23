import { useState } from 'react';
import './css/CreateDungeon.css';

import bgImg      from '../../assets/tsaichi/upload_background.png';
import pinkBtnImg from '../../assets/tsaichi/pink_button.png';
import uploadImg  from '../../assets/tsaichi/file_upload.png';
import pipe1Img   from '../../assets/tsaichi/pipe/greenPipe1.png';
import pipe2Img   from '../../assets/tsaichi/pipe/greenPipe2.png';
import pipe3Img   from '../../assets/tsaichi/pipe/greenPipe3.png';

const GREEN_PIPES = [
  { key: 'greenPipe1', img: pipe1Img },
  { key: 'greenPipe2', img: pipe2Img },
  { key: 'greenPipe3', img: pipe3Img },
];

function CreateHomeDungeon({ onBack, onCreateDungeon, account }) {
  const [dungeonName,    setDungeonName]    = useState('');
  const [questionCount,  setQuestionCount]  = useState(10);
  const [selectedFile,   setSelectedFile]   = useState(null);
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState('');

  const handleCreate = async () => {
    if (!dungeonName.trim()) { setError('請輸入地下城名稱'); return; }
    if (!selectedFile)       { setError('請先上傳 PDF 教材'); return; }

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

      // 只算學生自己的地下城 worldX，避免受教師地下城影響
      const dbRes = await fetch(`http://localhost:5001/api/dungeons?creator_account=${encodeURIComponent(account || '')}`);
      const dbData = await dbRes.json();
      const existing = dbData.dungeons ?? [];
      const maxX = existing.length > 0
        ? Math.max(...existing.map(d => d.worldX ?? 200).filter(x => !isNaN(x)))
        : 200;
      const nextX = maxX + 600;

      const pipe = GREEN_PIPES[Math.floor(Math.random() * GREEN_PIPES.length)];

      const dungeon = {
        id:              Date.now(),
        name:            dungeonName.trim(),
        type:            'MONSTER',
        questionCount:   Number(questionCount),
        setId:           data.setId,
        pipeImg:         pipe.img,
        pipeKey:         pipe.key,
        worldX:          nextX,
        creator_account: account || '',
      };

      await fetch('http://localhost:5001/api/dungeon', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(dungeon),
      });

      onCreateDungeon?.(dungeon);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const options = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <div className="container">
      <img src={bgImg} className="background" alt="bg" />

      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute', top: 20, left: 20, zIndex: 200,
            background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
            padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
            fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
            cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          }}
        >
          ← BACK
        </button>
      )}

      <div className="form-content">
        {/* 1. 地下城命名 */}
        <div className="input-item">
          <img src={pinkBtnImg} className="pink-frame" alt="frame" />
          <input
            type="text"
            placeholder="地下城名稱"
            value={dungeonName}
            onChange={(e) => setDungeonName(e.target.value)}
          />
        </div>

        {/* 2. 題數選擇 */}
        <div className="input-item">
          <img src={pinkBtnImg} className="pink-frame" alt="frame" />
          <select value={questionCount} onChange={(e) => setQuestionCount(e.target.value)}>
            {options.map((num) => (
              <option key={num} value={num}>題數：{num}</option>
            ))}
          </select>
        </div>

        {/* 3. 檔案上傳 */}
        <div className="upload-section">
          <label htmlFor="home-file-upload" className="upload-wrapper">
            <img src={uploadImg} className="upload-icon" alt="upload" />
            <div className="file-info-on-img">
              {selectedFile
                ? <p className="file-status selected">{selectedFile.name}</p>
                : <p className="file-status">點擊上傳教材</p>
              }
            </div>
          </label>
          <input
            id="home-file-upload"
            type="file"
            accept=".pdf"
            style={{ display: 'none' }}
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </div>

        {error   && <p className="create-error">{error}</p>}
        {loading && <p className="create-loading">AI 正在出題，請稍候...</p>}
      </div>

      <div
        className="create-area"
        onClick={!loading ? handleCreate : undefined}
        style={{ opacity: loading ? 0.5 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        <img src={pinkBtnImg} className="create-btn-img" alt="create" />
        <span className="create-text">{loading ? '...' : 'CREATE'}</span>
      </div>
    </div>
  );
}

export default CreateHomeDungeon;
