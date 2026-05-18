import { useState } from 'react';
import './AppGame.css';

// UI / 登入流程
import StartScreen        from './components/UI/StartScreen.jsx';
import LoginModal         from './components/UI/LoginModal.jsx';
import RegisterModal      from './components/UI/RegisterModal.jsx';
import GameHub            from './components/UI/GameHub.jsx';
import GameHubTeacher     from './components/UI/GameHubTeacher.jsx';
import VillageScene       from './components/UI/VillageScene.jsx';
import TeacherVillageScene from './components/UI/TeacherVillageScene.jsx';
import InfiniteVillageScene from './components/UI/InfiniteVillageScene.jsx';
import CreateDungeon      from './components/UI/CreateDungeon.jsx';
import DungeonScene       from './components/UI/DungeonScene.jsx';

// Kahoot（使用 Qbit-react 自己的版本）
import JoinPage           from './components/Kahoot/JoinPage.jsx';
import KahootAnswerPage   from './components/Kahoot/KahootAnswerPage.jsx';
import TeacherPage        from './components/Kahoot/TeacherPage.jsx';

import bgImage  from './assets/tsaichi/background1.jpg';
import titleImg from './assets/tsaichi/qbit_logo.png';

function App() {
  const [scene, setScene]               = useState('START');
  const [userAccount, setUserAccount]   = useState('');
  const [userRole, setUserRole]         = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [dungeons, setDungeons]         = useState([]);
  const [activeDungeon, setActiveDungeon] = useState(null);
  const [kahootCode, setKahootCode]     = useState('');
  const [activeVillage, setActiveVillage] = useState(null);

  return (
    <div className="game-screen">
      <div className="game-viewport" style={{ backgroundImage: `url(${bgImage})` }}>

        {scene === 'START' && (
          <StartScreen
            titleImg={titleImg}
            onSignIn={() => setScene('LOGIN')}
            onSignUp={() => setScene('REGISTER')}
          />
        )}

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
                setScene('DUNGEON');
              }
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

        {scene === 'DUNGEON' && (
          <DungeonScene
            dungeon={activeDungeon}
            account={userAccount}
            onBack={() => setScene('INFINITE_VILLAGE')}
            onComplete={() => setScene('INFINITE_VILLAGE')}
          />
        )}

        {/* Kahoot 學生端 */}
        {scene === 'KAHOOT_JOIN' && (
          <JoinPage
            onJoin={(code) => { setKahootCode(code); setScene('KAHOOT'); }}
            onBack={() => setScene('INFINITE_VILLAGE')}
          />
        )}

        {scene === 'KAHOOT' && (
          <KahootAnswerPage code={kahootCode} onBack={() => setScene('INFINITE_VILLAGE')} />
        )}

        {/* Kahoot 教師端 */}
        {scene === 'KAHOOT_TEACHER' && (
          <TeacherPage setId={activeDungeon?.setId} onBack={() => setScene('INFINITE_VILLAGE')} />
        )}

      </div>
    </div>
  );
}

export default App;
