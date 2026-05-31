import { useState } from 'react';
import socket from '../../../socket';
import PanelImg  from '../../../assets/Kahoot/Enter.png';
import GrayButton from '../../../assets/Kahoot/GrayBotton.png';
import PinkButton from '../../../assets/pink_button.png';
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
      <div className="join-panel-wrapper">
        <div className="join-panel">
          {onBack && (
            <button className="join-back-btn" onClick={onBack}>← BACK</button>
          )}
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
    </div>
  );
}

export default JoinPage;
