import { useState } from 'react';
import '../css/VillageScene.css';

import background3   from '../../assets/backgrounds/background3.jpg';
import doorImg       from '../../assets/3_door.PNG';
import analysisImg   from '../../assets/4_analysis.PNG';
import generateImg   from '../../assets/4_generate.PNG';
import publishImg    from '../../assets/4_publish.PNG';
import studentImg    from '../../assets/4_student.PNG';

function TeacherVillageScene({ account, village, onBack, onEnterBuilding }) {
  const [hoveredBuilding, setHoveredBuilding] = useState(null);

  const buildings = [
    { id: 'door',     img: doorImg,      label: 'Door',     left: '38%', top: '9%',  width: '384px', ghost: true },
    { id: 'analysis', img: analysisImg,  label: 'Analysis', left: '7%',  top: '60%', width: '260px' },
    { id: 'generate', img: generateImg,  label: 'Generate', left: '7%', top: '24%', width: '250px' },
    { id: 'publish',  img: publishImg,   label: 'Publish',  left: '77%', top: '24%', width: '250px' },
    { id: 'student',  img: studentImg,   label: 'Student',  left: '76%',  top: '60%', width: '270px' },
  ];

  const handleClick = (id) => {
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
              style={{ left: b.left, top: b.top }}
              onMouseEnter={() => setHoveredBuilding(b.id)}
              onMouseLeave={() => setHoveredBuilding(null)}
              onClick={() => handleClick(b.id)}
            >
              <img
                src={b.img}
                className="building-sprite"
                style={{
                  width: b.width,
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
    </div>
  );
}

export default TeacherVillageScene;
