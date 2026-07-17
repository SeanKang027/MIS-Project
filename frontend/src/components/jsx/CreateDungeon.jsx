import { useState, useEffect } from 'react';
import TutorialCoach from './TutorialCoach.jsx';
import '../css/CreateDungeon.css';
import { API_BASE } from '../../config.js';
import { checkTutorialSeen, markTutorialSeen } from '../../utils/tutorialSeen.js';

import bgImg      from '../../assets/upload_background.png';
import pinkBtnImg from '../../assets/pink_button.png';
import uploadImg  from '../../assets/file_upload.png';
import pipe1Img    from '../../assets/pipe/greenPipe1.png';
import pipe2Img    from '../../assets/pipe/greenPipe2.png';
import pipe3Img    from '../../assets/pipe/greenPipe3.png';
import redPipe1Img from '../../assets/pipe/redPipe1.png';
import redPipe2Img from '../../assets/pipe/redPipe2.png';

const GREEN_PIPES = [
  { key: 'greenPipe1', img: pipe1Img },
  { key: 'greenPipe2', img: pipe2Img },
  { key: 'greenPipe3', img: pipe3Img },
];
const RED_PIPES = [
  { key: 'redPipe1', img: redPipe1Img },
  { key: 'redPipe2', img: redPipe2Img },
];

const createDungeonTutorialSteps = [
  {
    target: null,
    title: '建立地下城：命名',
    body: '在『地下城名稱』欄位輸入這個關卡的名稱。',
  },
  {
    target: null,
    title: '選擇類型',
    body: '選擇地下城類型：BOSS（即時 Kahoot 競賽用）或 MONSTER（學生自行闖關）。',
  },
  {
    target: null,
    title: '選擇題數',
    body: '選擇要產生的題數：10 / 20 / 30 題。',
  },
  {
    target: null,
    title: '上傳教材並送出',
    body: '點擊上傳區塊選擇 PDF 教材，AI 會自動依內容出題，完成後點擊 CREATE 送出！',
  },
];

function CreateDungeon({ onBack, onCreateDungeon, villageId, account }) {
  const [dungeonName, setDungeonName]     = useState('');
  const [type, setType]                   = useState('BOSS');
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedFile, setSelectedFile]   = useState(null);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState('');
  const [success, setSuccess]             = useState(false);

  // ── 新手教學（看過了狀態綁帳號存後端，不受瀏覽器/伺服器重開影響）───
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    checkTutorialSeen(account, 'createDungeon').then(seen => {
      if (!cancelled && !seen) setShowTutorial(true);
    });
    return () => { cancelled = true; };
  }, [account]);

  const finishCreateDungeonTutorial = () => {
    markTutorialSeen(account, 'createDungeon');
    setShowTutorial(false);
  };

  const handleCreate = async () => {
    if (!dungeonName.trim())  { setError('請輸入地下城名稱'); return; }
    if (!selectedFile)        { setError('請先上傳 PDF 教材'); return; }

    setError('');
    setLoading(true);

    try {
      // 上傳 PDF → AI 出題
      const formData = new FormData();
      formData.append('pdf', selectedFile);
      formData.append('materialName', dungeonName.trim());
      formData.append('questionCount', String(questionCount));

      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '出題失敗');

      // 從 DB 抓同村莊最大 worldX，確保不重疊
      const villageParam = villageId ? `?village_id=${villageId}` : '';
      const dbRes  = await fetch(`${API_BASE}/api/dungeons${villageParam}`);
      const dbData = await dbRes.json();
      const existing = dbData.dungeons ?? [];
      const maxX = existing.length > 0
        ? Math.max(...existing.map(d => d.worldX ?? 200).filter(x => !isNaN(x)))
        : 200;
      const nextX = maxX + 800;   // BOSS 管比較大，間距拉到 800

      // 選隨機 pipe
      const pool = type === 'BOSS' ? RED_PIPES : GREEN_PIPES;
      const pipe = pool[Math.floor(Math.random() * pool.length)];

      const dungeon = {
        id:            Date.now(),
        name:          dungeonName.trim(),
        type,
        questionCount: Number(questionCount),
        setId:         data.setId,
        pipeImg:       pipe.img,
        pipeKey:       pipe.key,
        worldX:        nextX,
        village_id:    villageId || null,
      };

      // 存到後端
      await fetch(`${API_BASE}/api/dungeon`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(dungeon),
      });

      setSuccess(true);
      setTimeout(() => onCreateDungeon?.(dungeon), 1800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const options = [10, 20, 30];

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

        {/* 2. BOSS / MONSTER 類型選擇 */}
        <div className="row">
          {['BOSS', 'MONSTER'].map((label) => (
            <div
              key={label}
              className={`btn-choice ${type === label ? 'active' : ''}`}
              onClick={() => setType(label)}
            >
              <img src={pinkBtnImg} className="pink-frame-small" alt="frame" />
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* 3. 題數選擇 */}
        <div className="input-item">
          <img src={pinkBtnImg} className="pink-frame" alt="frame" />
          <select value={questionCount} onChange={(e) => setQuestionCount(e.target.value)}>
            {options.map((num) => (
              <option key={num} value={num}>題數：{num}</option>
            ))}
          </select>
        </div>

        {/* 4. 檔案上傳 */}
        <div className="upload-section">
          <label htmlFor="file-upload" className="upload-wrapper">
            <img src={uploadImg} className="upload-icon" alt="upload" />
            <div className="file-info-on-img">
              {selectedFile
                ? <p className="file-status selected">{selectedFile.name}</p>
                : <p className="file-status">點擊上傳教材</p>
              }
            </div>
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            style={{ display: 'none' }}
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </div>

        {error   && <p className="create-error">{error}</p>}
        {loading && <p className="create-loading">AI 正在出題，請稍候...</p>}
      </div>

      {success && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 300,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.55)',
        }}>
          <div style={{
            background: 'rgba(39,174,96,0.95)', border: '3px solid #1aac6a',
            borderRadius: 20, padding: '36px 56px', textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
            <p style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 22, fontWeight: 'bold', color: '#fff' }}>
              建立成功！
            </p>
            <p style={{ margin: '8px 0 0', fontFamily: 'monospace', fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
              即將返回地圖…
            </p>
          </div>
        </div>
      )}

      {/* 5. CREATE 按鈕 */}
      <div
        className="create-area"
        onClick={!loading ? handleCreate : undefined}
        style={{ opacity: loading ? 0.5 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        <img src={pinkBtnImg} className="create-btn-img" alt="create" />
        <span className="create-text">{loading ? '...' : 'CREATE'}</span>
      </div>

      {showTutorial && (
        <TutorialCoach
          steps={createDungeonTutorialSteps}
          stepIndex={tutorialStep}
          onStepChange={setTutorialStep}
          onSkip={finishCreateDungeonTutorial}
          onDone={finishCreateDungeonTutorial}
        />
      )}
    </div>
  );
}

export default CreateDungeon;
