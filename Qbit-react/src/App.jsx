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
import ShopScene          from './components/UI/ShopScene.jsx';
import HomeVillage        from './components/UI/HomeVillage.jsx';
import HomeVillageScene   from './components/UI/HomeVillageScene.jsx';
import CreateHomeDungeon  from './components/UI/CreateHomeDungeon.jsx';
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
  const [dungeonReturn, setDungeonReturn] = useState('INFINITE_VILLAGE');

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
            onEnterShop={() => setScene('SHOP')}
            onEnterSelf={() => setScene('HOME_VILLAGE')}
          />
        )}

        {scene === 'HOME_VILLAGE' && (
          <HomeVillage
            account={userAccount}
            village={activeVillage}
            onBack={() => setScene('GAME_HUB')}
            onEnterBuilding={(id) => { if (id === 'door') setScene('HOME_VILLAGE_SCENE'); }}
            onGenerate={() => setScene('CREATE_HOME_DUNGEON')}
          />
        )}

        {scene === 'CREATE_HOME_DUNGEON' && (
          <CreateHomeDungeon
            account={userAccount}
            onBack={() => setScene('HOME_VILLAGE')}
            onCreateDungeon={(dungeon) => {
              setDungeons(prev => [...prev, dungeon]);
              setScene('HOME_VILLAGE');
            }}
          />
        )}

        {scene === 'HOME_VILLAGE_SCENE' && (
          <HomeVillageScene
            account={userAccount}
            village={activeVillage}
            onBack={() => setScene('HOME_VILLAGE')}
            onEnterDungeon={(dungeon) => {
              setActiveDungeon(dungeon);
              setDungeonReturn('HOME_VILLAGE_SCENE');
              setScene('DUNGEON');
            }}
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
            account={userAccount}
            isTeacher={userRole === 'teacher'}
            onBack={() => setScene(userRole === 'teacher' ? 'GAME_HUB_TEACHER' : 'GAME_HUB')}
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

        {(scene === 'INFINITE_VILLAGE' || scene === 'KAHOOT_JOIN' || scene === 'KAHOOT_TEACHER') && (
          <InfiniteVillageScene
            account={userAccount}
            village={activeVillage}
            dungeons={dungeons}
            isTeacher={userRole === 'teacher'}
            onBack={() => setScene(userRole === 'teacher' ? 'TEACHER_VILLAGE' : 'VILLAGE')}
            onEnterDungeon={(dungeon) => {
              setActiveDungeon(dungeon);
              setDungeonReturn('INFINITE_VILLAGE');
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
            villageId={activeVillage?.village_id}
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
            onBack={() => setScene(dungeonReturn)}
            onComplete={() => setScene(dungeonReturn)}
          />
        )}

        {/* Kahoot 學生端 */}
        {scene === 'KAHOOT_JOIN' && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
            <JoinPage
              onJoin={(code) => { setKahootCode(code); setScene('KAHOOT'); }}
              onBack={() => setScene('INFINITE_VILLAGE')}
            />
          </div>
        )}

        {scene === 'KAHOOT' && (
          <KahootAnswerPage code={kahootCode} onBack={() => setScene('INFINITE_VILLAGE')} />
        )}

        {/* Kahoot 教師端 */}
        {scene === 'KAHOOT_TEACHER' && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
            <TeacherPage setId={activeDungeon?.setId} onBack={() => setScene('INFINITE_VILLAGE')} />
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
