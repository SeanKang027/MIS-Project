import { useState, useEffect, useCallback } from 'react'
import './App.css'
import { useAudio } from './utils/AudioContext.jsx'
import bgImage from './assets/backgrounds/bg_start.png'
import titleImg from './assets/qbit_logo.png'
import { lsCharKey, DEFAULT_CHAR } from './utils/characterSprites.js'

// 引入零件
import StartScreen from './components/jsx/StartScreen.jsx'
import LoginModal from './components/jsx/LoginModal.jsx'
import RegisterModal from './components/jsx/RegisterModal.jsx'
import GameHub from './components/jsx/GameHub.jsx';
import TeacherGameHub from './components/jsx/TeacherGameHub.jsx';
import VillageScene from './components/jsx/VillageScene.jsx';
import TeacherVillageScene from './components/jsx/TeacherVillageScene.jsx';
import InfiniteVillageScene from './components/jsx/InfiniteVillageScene.jsx';
import CreateDungeon      from './components/jsx/CreateDungeon.jsx';
import DungeonScene       from './components/jsx/DungeonScene.jsx';
import HomeVillage        from './components/jsx/HomeVillage.jsx';
import HomeVillageScene   from './components/jsx/HomeVillageScene.jsx';
import CreateHomeDungeon  from './components/jsx/CreateHomeDungeon.jsx';
import JoinPage        from './components/jsx/Kahoot/JoinPage.jsx';
import KahootAnswerPage from './components/jsx/Kahoot/KahootAnswerPage.jsx';
import TeacherPage     from './components/jsx/Kahoot/TeacherPage.jsx';
import EditQuestions   from './components/jsx/EditQuestions.jsx';
import ShopScene       from './components/jsx/ShopScene.jsx';

import { API_BASE } from './config.js';
const API = API_BASE;

function App() {
  const { playBgm } = useAudio()
  const [scene, setScene]           = useState('START')

  // 根據視窗大小計算縮放比例，維持 1280×720 設計解析度
  useEffect(() => {
    const update = () => {
      const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
      document.documentElement.style.setProperty('--game-scale', s);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    playBgm('/audio/bgm/main.mp3')
  }, [playBgm])

  const [userAccount, setUserAccount] = useState('')
  const [userRole, setUserRole]       = useState('')
  const [userPassword, setUserPassword] = useState('')
  const [dungeons, setDungeons]           = useState([])
  const [activeDungeon,  setActiveDungeon]  = useState(null)
  const [dungeonReturn,  setDungeonReturn]  = useState('INFINITE_VILLAGE') // 地下城結束後回哪個 scene
  const [kahootCode,     setKahootCode]     = useState('')
  const [kahootNickname, setKahootNickname] = useState('')  // Kahoot 暱稱，用於結算排名
  const [activeVillage, setActiveVillage] = useState(null)

  // ── 裝備角色（跨場景同步）────────────────────────────────────
  const [equippedChar, setEquippedChar] = useState(DEFAULT_CHAR)
  const syncEquippedChar = useCallback((account) => {
    setEquippedChar(localStorage.getItem(lsCharKey(account)) || DEFAULT_CHAR)
  }, [])

  // ── 金幣系統 ──────────────────────────────────────────────
  const [userCoins,  setUserCoins]  = useState(0)
  const [ownedItems, setOwnedItems] = useState([]) // ["char:player1", "hub:default", ...]

  // 拉取金幣餘額與已購物品
  const fetchCoins = useCallback((account) => {
    if (!account) return;
    fetch(`${API}/api/coins?account=${encodeURIComponent(account)}`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setUserCoins(data.coins);
          setOwnedItems(data.ownedItems ?? []);
        }
      })
      .catch(() => {});
  }, []);

  const handleCoinsChange = useCallback((newCoins) => {
    setUserCoins(newCoins);
  }, []);

  const handleOwnItem = useCallback((itemKey) => {
    setOwnedItems(prev => prev.includes(itemKey) ? prev : [...prev, itemKey]);
  }, []);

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
            fetchCoins(account);
            syncEquippedChar(account);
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
          coins={userCoins}
          equippedChar={equippedChar}
          onLogout={() => setScene('START')}
          onRename={(newAccount) => setUserAccount(newAccount)}
          onPasswordChange={(newPw) => setUserPassword(newPw)}
          onEnterVillage={(village) => { setActiveVillage(village); setScene('VILLAGE'); }}
          onEnterShop={() => setScene('SHOP')}
          onEnterSelf={() => setScene('HOME_VILLAGE')}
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

      {(scene === 'INFINITE_VILLAGE' || scene === 'KAHOOT_JOIN' || scene === 'KAHOOT_TEACHER') && (
        <InfiniteVillageScene
          account={userAccount}
          village={activeVillage}
          dungeons={dungeons}
          isTeacher={userRole === 'teacher'}
          hideNav={scene === 'KAHOOT_TEACHER'}
          onBack={() => setScene(userRole === 'teacher' ? 'TEACHER_VILLAGE' : 'VILLAGE')}
          onEnterDungeon={(dungeon) => {
            setActiveDungeon(dungeon);
            setDungeonReturn('INFINITE_VILLAGE');
            if (userRole === 'teacher') {
              setScene('EDIT_DUNGEON');
            } else if (dungeon.type === 'BOSS') {
              setScene('KAHOOT_JOIN');
            } else {
              setScene('DUNGEON');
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
          account={userAccount}
          onBack={() => setScene('TEACHER_VILLAGE')}
          villageId={activeVillage?.village_id}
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
          onBack={() => setScene(dungeonReturn)}
          onComplete={() => setScene(dungeonReturn)}
          onCoinsChange={handleCoinsChange}
        />
      )}

      {/* ── 個人村莊系統 ────────────────────────────────── */}
      {scene === 'HOME_VILLAGE' && (
        <HomeVillage
          account={userAccount}
          onBack={() => setScene('GAME_HUB')}
          onEnterBuilding={(id) => { if (id === 'door') setScene('HOME_VILLAGE_SCENE'); }}
          onGenerate={() => setScene('CREATE_HOME_DUNGEON')}
        />
      )}

      {scene === 'HOME_VILLAGE_SCENE' && (
        <HomeVillageScene
          account={userAccount}
          onBack={() => setScene('HOME_VILLAGE')}
          onEnterDungeon={(dungeon) => {
            setActiveDungeon(dungeon);
            setDungeonReturn('HOME_VILLAGE_SCENE');
            setScene('DUNGEON');
          }}
        />
      )}

      {scene === 'CREATE_HOME_DUNGEON' && (
        <CreateHomeDungeon
          account={userAccount}
          onBack={() => setScene('HOME_VILLAGE')}
          onCreateDungeon={() => setScene('HOME_VILLAGE')}
        />
      )}

      {/* 學生加入 Kahoot（overlay，保留 InfiniteVillage 背景） */}
      {scene === 'KAHOOT_JOIN' && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
          <JoinPage
            onJoin={(code, nickname) => {
              setKahootCode(code);
              setKahootNickname(nickname);
              setScene('KAHOOT');
            }}
            onBack={() => setScene('INFINITE_VILLAGE')}
          />
        </div>
      )}

      {/* 學生答題 */}
      {scene === 'KAHOOT' && (
        <KahootAnswerPage
          code={kahootCode}
          account={userAccount}
          myNickname={kahootNickname}
          onBack={() => setScene('INFINITE_VILLAGE')}
          onCoinsChange={handleCoinsChange}
        />
      )}

      {/* 教師編輯題目 */}
      {scene === 'EDIT_DUNGEON' && activeDungeon && (
        <EditQuestions
          dungeon={activeDungeon}
          onBack={() => setScene('INFINITE_VILLAGE')}
          onStartKahoot={() => setScene('KAHOOT_TEACHER')}
        />
      )}

      {/* 教師主持 Kahoot（overlay，保留 InfiniteVillage 背景） */}
      {scene === 'KAHOOT_TEACHER' && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
          <TeacherPage
            setId={activeDungeon?.setId}
            account={userAccount}
            onBack={() => setScene('INFINITE_VILLAGE')}
          />
        </div>
      )}

      {scene === 'GAME_HUB_TEACHER' && (
        <TeacherGameHub
          account={userAccount}
          password={userPassword}
          equippedChar={equippedChar}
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
          account={userAccount}
          coins={userCoins}
          ownedItems={ownedItems}
          onCoinsChange={handleCoinsChange}
          onOwnItem={handleOwnItem}
          onBack={() => { syncEquippedChar(userAccount); setScene(userRole === 'teacher' ? 'GAME_HUB_TEACHER' : 'GAME_HUB'); }}
        />
      )}

    </div>
    </div>
  )
}

export default App
