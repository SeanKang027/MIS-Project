import { useState, useEffect } from 'react'
import './App.css'
import { useAudio } from './utils/AudioContext.jsx'
import bgImage from './assets/backgrounds/background1.jpg' 
import titleImg from './assets/qbit_logo.png'  

// 引入零件
import StartScreen from './components/jsx/StartScreen.jsx'
import LoginModal from './components/jsx/LoginModal.jsx'
import RegisterModal from './components/jsx/RegisterModal.jsx'
import GameHub from './components/jsx/GameHub.jsx';
import GameHubTeacher from './components/jsx/GameHubTeacher.jsx';
import VillageScene from './components/jsx/VillageScene.jsx';
import TeacherVillageScene from './components/jsx/TeacherVillageScene.jsx';
import InfiniteVillageScene from './components/jsx/InfiniteVillageScene.jsx';
import CreateDungeon   from './components/jsx/CreateDungeon.jsx';
import DungeonScene    from './components/jsx/DungeonScene.jsx';
import JoinPage        from './components/jsx/Kahoot/JoinPage.jsx';
import KahootAnswerPage from './components/jsx/Kahoot/KahootAnswerPage.jsx';
import TeacherPage     from './components/jsx/Kahoot/TeacherPage.jsx';
import ShopScene       from './components/jsx/ShopScene.jsx';

function App() {
  const { playBgm } = useAudio()
  const [scene, setScene]           = useState('START')

  useEffect(() => {
    playBgm('/audio/bgm/main.mp3')
  }, [playBgm])
  const [userAccount, setUserAccount] = useState('')
  const [userRole, setUserRole]     = useState('')
  const [userPassword, setUserPassword] = useState('')
  const [dungeons, setDungeons]           = useState([])
  const [activeDungeon, setActiveDungeon] = useState(null)
  const [kahootCode,    setKahootCode]    = useState('')
  const [activeVillage, setActiveVillage] = useState(null)

  return (
    <div className="game-screen">
    <div className="game-viewport" style={{ backgroundImage: `url(${bgImage})` }}>
      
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
          onPasswordChange={(newPw) => setUserPassword(newPw)}
          onEnterVillage={(village) => { setActiveVillage(village); setScene('VILLAGE'); }}
          onEnterShop={() => setScene('SHOP')}
        />
      )}

      {scene === 'VILLAGE' && (
        <VillageScene
          account={userAccount}
          village={activeVillage}
          onBack={() => setScene('GAME_HUB')}
          onEnterBuilding={(id) => { if (id === 'door') setScene('INFINITE_VILLAGE'); }}
        />
      )}

      {scene === 'INFINITE_VILLAGE' && (
        <InfiniteVillageScene
          account={userAccount}
          village={activeVillage}
          dungeons={dungeons}
          isTeacher={userRole === 'teacher'}
          onBack={() => setScene(userRole === 'teacher' ? 'TEACHER_VILLAGE' : 'VILLAGE')}
          onEnterDungeon={(dungeon) => {
            setActiveDungeon(dungeon);
            if (dungeon.type === 'BOSS') {
              setScene(userRole === 'teacher' ? 'KAHOOT_TEACHER' : 'KAHOOT_JOIN');
            } else {
              setScene('DUNGEON'); // MONSTER pipe
            }
          }}
        />
      )}

      {scene === 'TEACHER_VILLAGE' && (
        <TeacherVillageScene
          account={userAccount}
          village={activeVillage}
          onBack={() => setScene('GAME_HUB_TEACHER')}
          onEnterBuilding={(id) => {
            if (id === 'door')     setScene('INFINITE_VILLAGE');
            if (id === 'generate') setScene('CREATE_DUNGEON');
          }}
        />
      )}

      {scene === 'CREATE_DUNGEON' && (
        <CreateDungeon
          onBack={() => setScene('TEACHER_VILLAGE')}
          dungeons={dungeons}
          onCreateDungeon={(dungeon) => {
            setDungeons(prev => [...prev, dungeon]);
            setScene('TEACHER_VILLAGE');
          }}
        />
      )}

      {/* MONSTER 地下城（單人答題） */}
      {scene === 'DUNGEON' && (
        <DungeonScene
          dungeon={activeDungeon}
          account={userAccount}
          onBack={() => setScene('INFINITE_VILLAGE')}
          onComplete={() => setScene('INFINITE_VILLAGE')}
        />
      )}

      {/* 學生加入 Kahoot */}
      {scene === 'KAHOOT_JOIN' && (
        <JoinPage
          onJoin={(code) => { setKahootCode(code); setScene('KAHOOT'); }}
          onBack={() => setScene('INFINITE_VILLAGE')}
        />
      )}

      {/* 學生答題 */}
      {scene === 'KAHOOT' && (
        <KahootAnswerPage
          code={kahootCode}
          onBack={() => setScene('INFINITE_VILLAGE')}
        />
      )}

      {/* 教師主持 Kahoot */}
      {scene === 'KAHOOT_TEACHER' && (
        <TeacherPage
          setId={activeDungeon?.setId}
          onBack={() => setScene('INFINITE_VILLAGE')}
        />
      )}

      {scene === 'GAME_HUB_TEACHER' && (
        <GameHubTeacher
          account={userAccount}
          password={userPassword}
          onLogout={() => setScene('START')}
          onRename={(newAccount) => setUserAccount(newAccount)}
          onPasswordChange={(newPw) => setUserPassword(newPw)}
          onEnterVillage={(village) => { setActiveVillage(village); setScene('TEACHER_VILLAGE'); }}
          onEnterShop={() => setScene('SHOP')}
        />
      )}

      {scene === 'SHOP' && (
        <ShopScene
          isTeacher={userRole === 'teacher'}
          onBack={() => setScene(userRole === 'teacher' ? 'GAME_HUB_TEACHER' : 'GAME_HUB')}
        />
      )}

    </div>
    </div>
  )
}

export default App