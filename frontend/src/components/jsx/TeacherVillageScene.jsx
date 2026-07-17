import { useState, useEffect } from 'react';
import '../css/VillageScene.css';
import StudentListModal from './StudentListModal.jsx';
import SendNoticeModal from './SendNoticeModal.jsx';
import AnalysisModal from './AnalysisModal.jsx';
import TutorialCoach from './TutorialCoach.jsx';
import HelpButton from './HelpButton.jsx';
import { checkTutorialSeen, markTutorialSeen } from '../../utils/tutorialSeen.js';

import background3   from '../../assets/backgrounds/village/bg_village.png';
import doorImg       from '../../assets/village_door.png';
import analysisImg   from '../../assets/teacher_analysis.png';
import generateImg   from '../../assets/teacher_generate.png';
import publishImg    from '../../assets/teacher_publish.png';
import studentImg    from '../../assets/teacher_students.png';

function TeacherVillageScene({ account, village, onBack, onEnterBuilding }) {
  const [hoveredBuilding, setHoveredBuilding] = useState(null);
  const [showStudents,    setShowStudents]    = useState(false);
  const [showNotice,      setShowNotice]      = useState(false);
  const [showAnalysis,    setShowAnalysis]    = useState(false);

  // ── 新手教學（看過了狀態綁帳號存後端，不受瀏覽器/伺服器重開影響）───
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    checkTutorialSeen(account, 'village').then(seen => {
      if (!cancelled && !seen) setShowTutorial(true);
    });
    return () => { cancelled = true; };
  }, [account]);

  const finishVillageTutorial = () => {
    markTutorialSeen(account, 'village');
    setShowTutorial(false);
  };

  const buildings = [
    { id: 'door',     img: doorImg,      label: 'Door',     left: '38%', top: '9%',  width: '27%', ghost: true },
    { id: 'analysis', img: analysisImg,  label: 'Analysis', left: '7%',  top: '60%', width: '18%' },
    { id: 'generate', img: generateImg,  label: 'Generate', left: '7%', top: '24%',  width: '17%' },
    { id: 'publish',  img: publishImg,   label: 'Publish',  left: '77%', top: '24%', width: '17%' },
    { id: 'student',  img: studentImg,   label: 'Student',  left: '76%', top: '60%', width: '19%' },
  ];

  const villageTutorialSteps = [
    {
      target: null,
      title: '你的村莊地圖',
      body: '這是你的村莊地圖，以下建築物是教學管理的核心功能。',
    },
    {
      target: buildings.find(b => b.id === 'generate'),
      title: '出題 Generate',
      body: '上傳 PDF 教材，AI 會自動為你產生題目並建立地下城。',
    },
    {
      target: buildings.find(b => b.id === 'analysis'),
      title: '成績分析 Analysis',
      body: '查看學生的作答狀況與學習成效報告。',
      placement: 'top',
    },
    {
      target: buildings.find(b => b.id === 'publish'),
      title: '發布公告 Publish',
      body: '發送公告通知村莊內所有學生。',
    },
    {
      target: buildings.find(b => b.id === 'student'),
      title: '學生名單 Student',
      body: '管理村莊中的學生成員。',
      placement: 'top',
    },
    {
      target: buildings.find(b => b.id === 'door'),
      title: '傳送門 Door',
      body: '帶你前往開放世界地圖，你建立的地下城都在那裡，BOSS 地下城可以即時主持 Kahoot 競賽！',
    },
  ];

  const handleClick = (id) => {
    if (id === 'student')  { setShowStudents(true);  return; }
    if (id === 'publish')  { setShowNotice(true);    return; }
    if (id === 'analysis') { setShowAnalysis(true);  return; }
    if (onEnterBuilding) onEnterBuilding(id);
  };

  return (
    <div className="village-scene-layer">
      <img src={background3} className="village-bg" alt="Village" />

      <div className="village-objects-layer">
        {buildings.map((b) => {
          const active = hoveredBuilding === b.id;
          return (
            <div
              key={b.id}
              className={`interactive-building ${!b.ghost && active ? 'is-scaling' : ''}`}
              style={{ left: b.left, top: b.top, width: b.width }}
              onMouseEnter={() => setHoveredBuilding(b.id)}
              onMouseLeave={() => setHoveredBuilding(null)}
              onClick={() => handleClick(b.id)}
            >
              <img
                src={b.img}
                className="building-sprite"
                style={{
                  width: '100%',
                  opacity: b.ghost ? (active ? 1 : 0) : 1,
                  transition: b.ghost ? 'opacity 0.25s ease' : 'none',
                  cursor: 'pointer',
                }}
                alt={b.label}
              />
            </div>
          );
        })}
      </div>

      <button className="teacher-village-back-btn" onClick={onBack}>← BACK</button>

      <HelpButton onClick={() => { setTutorialStep(0); setShowTutorial(true); }} />

      <div className="village-account-badge">
        <span>{village?.village_name || `${account || '老師'} 的村莊`}</span>
      </div>

      {showStudents && (
        <StudentListModal
          account={account}
          villageId={village?.village_id}
          villageName={village?.village_name}
          isTeacher={true}
          onClose={() => setShowStudents(false)}
        />
      )}

      {showNotice && (
        <SendNoticeModal
          account={account}
          villageId={village?.village_id}
          villageName={village?.village_name}
          onClose={() => setShowNotice(false)}
        />
      )}

      {showAnalysis && (
        <AnalysisModal
          account={account}
          villageId={village?.village_id}
          onClose={() => setShowAnalysis(false)}
        />
      )}

      {showTutorial && (
        <TutorialCoach
          steps={villageTutorialSteps}
          stepIndex={tutorialStep}
          onStepChange={setTutorialStep}
          onSkip={finishVillageTutorial}
          onDone={finishVillageTutorial}
        />
      )}
    </div>
  );
}

export default TeacherVillageScene;
