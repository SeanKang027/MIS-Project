import { useState, useCallback } from 'react';
import './css/VillageScene.css';
import PhaserGame from './PhaserGame.jsx';
import WrongQuestionsModal from './WrongQuestionsModal.jsx';

import background3  from '../../assets/tsaichi/backgrounds/background3.jpg';
import exitImg      from '../../assets/tsaichi/3_exit.PNG';
import doorImg      from '../../assets/tsaichi/3_door.PNG';
import memoryImg    from '../../assets/tsaichi/3_memory.PNG';
import generateImg  from '../../assets/tsaichi/4_generate.PNG';

function HomeVillage({ account, onBack, onEnterBuilding, onGenerate }) {
  const [nearBuilding,    setNearBuilding]    = useState(null);
  const [hoveredBuilding, setHoveredBuilding] = useState(null);
  const [showWrongQ,      setShowWrongQ]      = useState(false);

  const buildings = [
    { id: 'exit',     img: exitImg,     label: 'Exit',     left: '8%',  top: 'calc(60% + 20px)', width: '20%' },
    { id: 'door',     img: doorImg,     label: 'Door',     left: '38%', top: '9%',               width: '27%', ghost: true },
    { id: 'memory',   img: memoryImg,   label: 'Memory',   left: '6%',  top: 'calc(25% + 20px)', width: '24%' },
    { id: 'generate', img: generateImg, label: 'Generate', left: '78%', top: 'calc(28% + 20px)', width: '15%' },
  ];

  const handleNear  = useCallback((id) => setNearBuilding(id),  []);
  const handleLeave = useCallback(()   => setNearBuilding(null), []);

  const handleClick = (id) => {
    if (id === 'exit')     { onBack(); return; }
    if (id === 'generate') { onGenerate?.(); return; }
    if (id === 'memory')   { setShowWrongQ(true); return; }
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

      <PhaserGame
        buildings={buildings}
        onNearBuilding={handleNear}
        onLeaveBuilding={handleLeave}
        onActivateBuilding={handleClick}
        account={account}
      />

      <div className="village-account-badge">
        <span>{`${account || '冒險者'} 的村莊`}</span>
      </div>

      {showWrongQ && (
        <WrongQuestionsModal
          account={account}
          onClose={() => setShowWrongQ(false)}
        />
      )}
    </div>
  );
}

export default HomeVillage;
