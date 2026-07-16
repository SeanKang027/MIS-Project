import { useState } from 'react';
import axios from 'axios';
import "../css/LoginModal.css";
import { API_BASE } from '../../config.js';

function RegisterModal({ onSignUpSuccess, onBack }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [role, setRole] = useState('student');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const handleSignUp = async () => {
    if (!account || !password) return alert("請填寫完整資訊");
    if (!/^\d{6,}$/.test(password)) return alert("密碼須為 6 位以上數字");
    if (password !== confirmPw) return alert("兩次密碼不一致");

    try {
      // 2. 發送 POST 請求到後端 API (Node.js/Express)
      const response = await axios.post(`${API_BASE}/api/register`, {
        account: account.trim().toLowerCase(),
        password: password,
        role: role
      });

      // 3. 處理成功回應
      if (response.data.success) {
        alert(`註冊成功！身分為：${role === 'student' ? '學生' : '教師'}。請重新登入`);
        onSignUpSuccess(); // 執行成功回呼（關閉 Modal 或跳轉）
      }
    } catch (error) {
      // 4. 處理錯誤回應 (例如帳號重複、伺服器未開啟等)
      const errorMsg = error.response?.data?.message || "無法連線至伺服器";
      alert(errorMsg);
      console.error("Registration error:", error);
    }
  };

  return (
    <div className="login-modal">

      {/* 角色選擇區域 */}
      <div className="role-selector">
        <button 
          className={`role-btn ${role === 'student' ? 'active' : ''}`} 
          onClick={() => setRole('student')}
        >
          STUDENT
        </button>
        <button 
          className={`role-btn ${role === 'teacher' ? 'active' : ''}`} 
          onClick={() => setRole('teacher')}
        >
          TEACHER
        </button>
      </div>

      <div className="login-inputs">
        <div className="input-row">
          <label>ID</label>
          <input
            type="text"
            placeholder="New ID..."
            onChange={(e) => setAccount(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
          />
        </div>
        <div className="input-row">
          <label>密碼</label>
          <div className="password-input-wrapper">
            <input
              type={showPw ? "text" : "password"}
              placeholder="New PW..."
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="toggle-pw-btn" onClick={() => setShowPw(v => !v)}>
              {showPw ? "🙈" : "👁"}
            </button>
          </div>
        </div>
        <div className="input-row">
          <label className="long-label">再次輸入密碼</label>
          <div className="password-input-wrapper">
            <input
              type={showConfirmPw ? "text" : "password"}
              placeholder="Confirm PW..."
              onChange={(e) => setConfirmPw(e.target.value)}
            />
            <button className="toggle-pw-btn" onClick={() => setShowConfirmPw(v => !v)}>
              {showConfirmPw ? "🙈" : "👁"}
            </button>
          </div>
        </div>
      </div>

      <div className="modal-actions">
        {/* SIGN UP 按鈕使用 signup-btn (黃色) */}
        <button className="retro-btn signup-btn" onClick={handleSignUp}>SIGN UP</button>
        {/* BACK 按鈕使用 cancel-btn (白色) */}
        <button className="retro-btn cancel-btn" onClick={onBack}>BACK</button>
      </div>
    </div>
  );
}

export default RegisterModal;