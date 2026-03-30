import { useState } from 'react';
import "../css/LoginModal.css";

function LoginModal({ onConfirm, onBack }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="login-modal">
      <h2 className="modal-title">ACCOUNT LOGIN</h2>
      <div className="login-inputs">
        <div className="input-row">
          <label>帳號</label>
          <input 
            type="text" 
            value={account} 
            onChange={(e) => setAccount(e.target.value)} 
            placeholder="Enter ID..."
          />
        </div>
        <div className="input-row">
          <label>密碼</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Enter PW..."
          />
        </div>
      </div>
      <div className="modal-actions">
        <button className="retro-btn" onClick={() => onConfirm(account)}>
          CONFIRM
        </button>
        <button className="retro-btn cancel" onClick={onBack}>
          BACK
        </button>
      </div>
    </div>
  );
}

export default LoginModal;