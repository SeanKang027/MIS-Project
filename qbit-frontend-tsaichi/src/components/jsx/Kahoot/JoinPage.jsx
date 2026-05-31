import { useState } from 'react';
import socket from '../../../socket';
import KahootBackground from '../../../assets/Kahoot/KahootBackground.png';
import PanelImg        from '../../../assets/Kahoot/Enter.png';
import GrayButton      from '../../../assets/Kahoot/GrayBotton.png';
import PinkButton      from '../../../assets/pink_button.png';
import './JoinPage.css';

function JoinPage({ onJoin, onBack }) {
  const [code,     setCode]     = useState('');
  const [nickname, setNickname] = useState('');

  const handleJoin = () => {
    const trimmedCode = code.trim().toUpperCase();
    const trimmedNick = nickname.trim();
    if (!trimmedCode || !trimmedNick) return;

    socket.emit('join-room', { code: trimmedCode, nickname: trimmedNick }, (res) => {
      if (res.error) { alert(res.error); return; }
      onJoin(trimmedCode, trimmedNick);
    });
  };

  return (
    <div className="join-page">
      <img src={KahootBackground} alt="background" className="join-bg" />

      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute', top: 20, left: 20, zIndex: 200,
            background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
            padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
            fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
            cursor: 'pointer',
          }}
        >
          ← BACK
        </button>
      )}

      <div className="join-panel">
        <img src={PanelImg} alt="panel" className="join-panel-img" />
        <div className="join-content">
          <div className="join-input-wrapper">
            <img src={GrayButton} alt="" className="join-input-bg" />
            <input
              className="join-input"
              placeholder="輸入密碼"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
          </div>
          <div className="join-input-wrapper">
            <img src={GrayButton} alt="" className="join-input-bg" />
            <input
              className="join-input"
              placeholder="輸入暱稱"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              maxLength={16}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
          </div>
          <button className="join-enter-btn" onClick={handleJoin}>
            <img src={PinkButton} alt="enter" className="join-enter-img" />
            <span className="join-enter-text">ENTER</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default JoinPage;
