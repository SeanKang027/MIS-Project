import { useState } from 'react'
import './App.css'
import bgImage from './assets/background1.jpg' 
import titleImg from './assets/qbit_logo.png'  

// 引入零件
import StartScreen from './components/jsx/StartScreen.jsx'
import LoginModal from './components/jsx/LoginModal.jsx'
import RegisterModal from './components/jsx/RegisterModal.jsx'
import GameHub from './components/jsx/GameHub.jsx';

function App() {
  const [scene, setScene] = useState('START')
  const [userAccount, setUserAccount] = useState('')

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
          onConfirm={(acc) => {
            setUserAccount(acc);
            setUserAccount(acc); // 存下帳號
            setScene('GAME_HUB'); // ✨ 關鍵：手動切換到 GameHub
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
          onLogout={() => setScene('START')} 
          onEnterVillage={() => alert('啟動 Phaser 遊戲！')}
        />
      )}  

    </div>
  )
}

export default App