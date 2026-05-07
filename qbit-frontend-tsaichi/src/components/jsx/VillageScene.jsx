import { useState, useCallback } from 'react';
import '../css/VillageScene.css';
import PhaserGame from './PhaserGame.jsx';

import background3 from '../../assets/backgrounds/background3.jpg';
import exitImg    from '../../assets/3_exit.PNG';
import doorImg    from '../../assets/3_door.PNG';
import memoryImg  from '../../assets/3_memory.PNG';
import notifyImg  from '../../assets/3_notify.PNG';
import studentImg from '../../assets/3_student.PNG';

function VillageScene({ account, village, onBack, onEnterBuilding }) {
  const [nearBuilding,    setNearBuilding]    = useState(null);
  const [hoveredBuilding, setHoveredBuilding] = useState(null);

  const buildings = [
    { id: 'exit',    img: exitImg,    label: 'Exit',    left: '8%',  top: '60%', width: '300px' },
    { id: 'door',    img: doorImg,    label: 'Door',    left: '38%', top: '9%',  width: '384px', ghost: true },
    { id: 'memory',  img: memoryImg,  label: 'Memory',  left: '6%',  top: '25%', width: '350px' },
    { id: 'notify',  img: notifyImg,  label: 'Notice',  left: '74%', top: '20%', width: '350px' },
    { id: 'student', img: studentImg, label: 'Student', left: '74%', top: '65%', width: '370px' },
  ];

  const handleNear  = useCallback((id) => setNearBuilding(id),  []);
  const handleLeave = useCallback(()   => setNearBuilding(null), []);

  const handleClick = (id) => {
    if (id === 'exit') { onBack(); return; }
    if (onEnterBuilding) onEnterBuilding(id);
  };

  return (
    <div className="village-scene-layer">
      <img src={background3} className="village-bg" alt="Village" />

      <div className="village-objects-layer">
        {buildings.map((b) => {
          const active = nearBuilding === b.id || hoveredBuilding === b.id;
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

      <PhaserGame
        buildings={buildings}
        onNearBuilding={handleNear}
        onLeaveBuilding={handleLeave}
      />

      <div className="village-account-badge">
        <span>{village?.village_name || `${account || '冒險者'} 的村莊`}</span>
      </div>
    </div>
  );
}

export default VillageScene;
