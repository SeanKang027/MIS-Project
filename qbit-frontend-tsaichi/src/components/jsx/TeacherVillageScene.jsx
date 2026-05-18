import { useState } from 'react';
import '../css/VillageScene.css';
import StudentListModal from './StudentListModal.jsx';
import SendNoticeModal from './SendNoticeModal.jsx';
import AnalysisModal from './AnalysisModal.jsx';

import background3   from '../../assets/backgrounds/background3.jpg';
import doorImg       from '../../assets/3_door.PNG';
import analysisImg   from '../../assets/4_analysis.PNG';
import generateImg   from '../../assets/4_generate.PNG';
import publishImg    from '../../assets/4_publish.PNG';
import studentImg    from '../../assets/4_student.PNG';

function TeacherVillageScene({ account, village, onBack, onEnterBuilding }) {
  const [hoveredBuilding, setHoveredBuilding] = useState(null);
  const [showStudents,    setShowStudents]    = useState(false);
  const [showNotice,      setShowNotice]      = useState(false);
  const [showAnalysis,    setShowAnalysis]    = useState(false);

  const buildings = [
    { id: 'door',     img: doorImg,      label: 'Door',     left: '38%', top: '9%',  width: '27%', ghost: true },
    { id: 'analysis', img: analysisImg,  label: 'Analysis', left: '7%',  top: '60%', width: '18%' },
    { id: 'generate', img: generateImg,  label: 'Generate', left: '7%', top: '24%',  width: '17%' },
    { id: 'publish',  img: publishImg,   label: 'Publish',  left: '77%', top: '24%', width: '17%' },
    { id: 'student',  img: studentImg,   label: 'Student',  left: '76%', top: '60%', width: '19%' },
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
    </div>
  );
}

export default TeacherVillageScene;
