import { useState } from 'react';
import "../css/LoginModal.css";

function RegisterModal({ onSignUpSuccess, onBack }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSignUp = () => {
    if (!account || !password) return alert("請填寫完整資訊");
    if (password !== confirmPw) return alert("兩次密碼不一致");
    
    alert('註冊成功！請重新登入');
    onSignUpSuccess();
  };

  return (
    <div className="login-modal">
      <h2 className="modal-title">CREATE ACCOUNT</h2>
      <div className="login-inputs">
        <div className="input-row">
          <label>帳號</label>
          <input type="text" placeholder="New ID..." onChange={(e) => setAccount(e.target.value)} />
        </div>
        <div className="input-row">
          <label>密碼</label>
          <input type="password" placeholder="New PW..." onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="input-row">
          <label>再次輸入密碼</label>
          <input type="password" placeholder="Confirm PW..." onChange={(e) => setConfirmPw(e.target.value)} />
        </div>
      </div>
      <div className="modal-actions">
        <button className="retro-btn" onClick={handleSignUp}>SIGN UP</button>
        <button className="retro-btn cancel" onClick={onBack}>BACK</button>
      </div>
    </div>
  );
}

export default RegisterModal;