import { useState } from 'react';
import axios from 'axios';
import "../css/LoginModal.css";
import { API_BASE } from '../../config.js';

function LoginModal({ onConfirm, onBack }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');

  const handleConfirm = async () => {
    if (!account || !password) return alert("請填寫完整資訊");
    try {
      const response = await axios.post(`${API_BASE}/api/login`, { account: account.trim().toLowerCase(), password });
      if (response.data.success) {
        onConfirm({ account: response.data.account, role: response.data.role, password });
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "無法連線至伺服器";
      alert(errorMsg);
    }
  };

  return (
    <div className="login-modal">
      <div className="login-inputs">
        <div className="input-row">
          <label>ID</label>
          <input
            type="text"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            placeholder="Enter ID..."
            autoCapitalize="none"
            autoCorrect="off"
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
        <button className="retro-btn signup-btn" onClick={handleConfirm}>
          CONFIRM
        </button>
        <button className="retro-btn cancel-btn" onClick={onBack}>
          BACK
        </button>
      </div>
    </div>
  );
}

export default LoginModal;