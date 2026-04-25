import { useState } from 'react'
import './App.css'
import bgImage from './assets/background1.jpg' 
import titleImg from './assets/qbit_logo.png'  

// 引入零件
import StartScreen from './components/jsx/StartScreen.jsx'
import LoginModal from './components/jsx/LoginModal.jsx'
import RegisterModal from './components/jsx/RegisterModal.jsx'
import GameHub from './components/jsx/GameHub.jsx';
import GameHubTeacher from './components/jsx/GameHubTeacher.jsx';

function App() {
  const [scene, setScene] = useState('START')
  const [userAccount, setUserAccount] = useState('')
  const [userRole, setUserRole] = useState('')
  const [userPassword, setUserPassword] = useState('')

  return (
    <div className="game-screen" style={{ backgroundImage: `url(${bgImage})` }}>
      
      {/* 1. 標題畫面 */}
      {scene === 'START' && (
        <StartScreen 
          titleImg={titleImg} 
          onSignIn={() => setScene('LOGIN')} 
          onSignUp={() => setScene('REGISTER')} 
        />
      )}

      {/* 2. 登入畫面 */}
      {scene === 'LOGIN' && (
        <LoginModal
          onBack={() => setScene('START')}
          onConfirm={({ account, role, password }) => {
            setUserAccount(account);
            setUserRole(role);
            setUserPassword(password);
            setScene(role === 'teacher' ? 'GAME_HUB_TEACHER' : 'GAME_HUB');
          }}
        />
      )}

      {/* 3. 註冊畫面 */}
      {scene === 'REGISTER' && (
        <RegisterModal 
          onBack={() => setScene('START')} 
          onSignUpSuccess={() => setScene('START')} 
        />
      )}


      {scene === 'GAME_HUB' && (
        <GameHub
          account={userAccount}
          password={userPassword}
          onLogout={() => setScene('START')}
          onRename={(newAccount) => setUserAccount(newAccount)}
          onEnterVillage={() => alert('啟動 Phaser 遊戲！')}
        />
      )}

      {scene === 'GAME_HUB_TEACHER' && (
        <GameHubTeacher
          account={userAccount}
          password={userPassword}
          onLogout={() => setScene('START')}
          onRename={(newAccount) => setUserAccount(newAccount)}
        />
      )}

    </div>
  )
}

export default App