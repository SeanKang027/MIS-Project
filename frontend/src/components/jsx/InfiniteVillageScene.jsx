import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from '../../utils/viewportSize';
import TutorialCoach from './TutorialCoach.jsx';
import { API_BASE } from '../../config.js';

import bgLayer1 from '../../assets/backgrounds/village/bg_village_layer1.png';
import bgLayer2 from '../../assets/backgrounds/village/bg_village_layer2.png';
import bgLayer3 from '../../assets/backgrounds/village/bg_village_layer3.png';
import bgLayer4 from '../../assets/backgrounds/village/bg_village_layer4.png';
import startImg     from '../../assets/start.png';
import pipe1Img     from '../../assets/pipe/greenPipe1.png';
import pipe2Img     from '../../assets/pipe/greenPipe2.png';
import pipe3Img     from '../../assets/pipe/greenPipe3.png';
import redPipe1Img  from '../../assets/pipe/redPipe1.png';
import redPipe2Img  from '../../assets/pipe/redPipe2.png';

import { getCharSprites } from '../../utils/characterSprites.js';
import { getVillageBg } from '../../utils/backgroundSprites.js';
import { checkTutorialSeen, markTutorialSeen } from '../../utils/tutorialSeen.js';

// ── 調整區 ──────────────────────────────────────────────
const PLAYER_SPEED   = 300;
const CAM_SPEED      = 500;   // 教師模式 camera 捲動速度
const DOOR_X         = 180;
const PLAYER_START_X = 400;
const GROUND_RATIO   = 0.55;
const PIPE_PROXIMITY = 150;
// ────────────────────────────────────────────────────────

function InfiniteVillageScene({ account, village, dungeons = [], isTeacher = false, hideNav = false, onBack, onEnterDungeon }) {
  const containerRef  = useRef(null);
  const gameRef       = useRef(null);
  const callbackRef   = useRef({ onBack, onNearPipe: null, onEnterDungeon });
  const dungeonsRef   = useRef(dungeons);
  // 4 個視差背景 div 的 refs，由 Phaser update loop 更新 backgroundPositionX
  const parallaxRefs  = useRef([null, null, null, null]);
  // 捲動速率：layer 1 最遠最慢，layer 3 = 0.7 與水管/起始點同步，layer 4 最近最快
  const PARALLAX_FACTORS = [0.10, 0.3, 0.7, 1.0];

  const [nearDungeon,     setNearDungeon]     = useState(null);
  const [menuDungeons,    setMenuDungeons]    = useState([]);
  const [showMenu,        setShowMenu]        = useState(false);

  // ── 新手教學（教師單步提示，看過了狀態綁帳號存後端）─────────────
  const [showTutorialTip, setShowTutorialTip] = useState(false);
  useEffect(() => {
    let cancelled = false;
    if (!isTeacher) return;
    checkTutorialSeen(account, 'infiniteVillage').then(seen => {
      if (!cancelled && !seen) setShowTutorialTip(true);
    });
    return () => { cancelled = true; };
  }, [account, isTeacher]);
  const finishInfiniteVillageTip = () => {
    markTutorialSeen(account, 'infiniteVillage');
    setShowTutorialTip(false);
  };
  const infiniteVillageTipSteps = [
    {
      target: null,
      title: '開放世界地圖',
      body: '紅色水管是 BOSS 地下城，靠近並進入即可開啟即時 Kahoot 競賽；綠色水管則是學生可自行闖關的 MONSTER 地下城。',
    },
  ];
  useEffect(() => {
    callbackRef.current.onBack           = onBack;
    callbackRef.current.onNearPipe       = setNearDungeon;
    callbackRef.current.onEnterDungeon   = onEnterDungeon;
    callbackRef.current.onTeacherPipeClick = (dungeon) => {
      onEnterDungeon(dungeon);
    };
    callbackRef.current.teleport = (worldX) => {
      const scene = callbackRef.current.scene;
      const W     = callbackRef.current.W || getViewportSize().W;
      if (!scene) return;
      if (!isTeacher && callbackRef.current.player) {
        // pipe scrollFactor=0.7: place player so pipe appears at 70% screen, player at 30%
        // pipe at W*0.7 → scrollX = worldX/0.7 - W; player at W*0.3 → playerX = scrollX + W*0.3 = worldX/0.7 - W*0.7
        const playerX = Math.max(DOOR_X + 100, worldX / 0.7 - W * 0.7);
        callbackRef.current.player.setX(playerX);
        scene.cameras.main.scrollX = Math.max(0, worldX / 0.7 - W);
      } else {
        scene.cameras.main.scrollX = Math.max(0, (worldX - W / 2) / 0.7);
      }
    };
  }, [onBack, onEnterDungeon]);

  useEffect(() => { dungeonsRef.current = dungeons; }, [dungeons]);

  // 進場時從後端拉最新地下城列表，並強制最小間距防止重疊
  useEffect(() => {
    const villageParam = village?.village_id ? `?village_id=${village.village_id}` : '';
    fetch(`${API_BASE}/api/dungeons${villageParam}`)
      .then(r => r.json())
      .then(data => {
        if (!data.success) return;

        if (!data.dungeons || data.dungeons.length === 0) {
          dungeonsRef.current = [];
          setMenuDungeons([]);
          return;
        }

        const MIN_GAP = 700;
        const sorted = [...data.dungeons].sort((a, b) => a.worldX - b.worldX);
        let nextX = 800;
        const spaced = sorted.map((d) => {
          const x = nextX;
          nextX += MIN_GAP;
          return { ...d, worldX: x };
        });

        dungeonsRef.current = spaced;
        setMenuDungeons(spaced);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const _cs = getCharSprites(account); // 每次 mount 重新讀 localStorage
    const frontStatic = _cs.frontStatic, frontMoving = _cs.frontMoving;
    const backStatic  = _cs.backStatic,  backMoving  = _cs.backMoving;
    const leftStatic  = _cs.leftStatic,  leftMoving  = _cs.leftMoving;
    const rightStatic = _cs.rightStatic, rightMoving = _cs.rightMoving;
    const { W, H }  = getViewportSize();
    const GROUND_Y  = H * GROUND_RATIO;
    const WORLD_W   = 999999;
    const DESIGN_H  = 810;                  // 設計基準高度
    const SR        = H / DESIGN_H;         // scaleRatio：所有 px 偏移與 scale 乘上此值

    let lastDir    = 'Right';
    let stepTimer  = 0;
    let stepToggle = false;

    function preload() {
      this.load.image('start',       startImg);
      this.load.image('greenPipe1',  pipe1Img);
      this.load.image('greenPipe2',  pipe2Img);
      this.load.image('greenPipe3',  pipe3Img);
      this.load.image('redPipe1',    redPipe1Img);
      this.load.image('redPipe2',    redPipe2Img);
      if (!isTeacher) {
        this.load.image('frontStatic', frontStatic);
        this.load.image('frontMoving', frontMoving);
        this.load.image('backStatic',  backStatic);
        this.load.image('backMoving',  backMoving);
        this.load.image('leftStatic',  leftStatic);
        this.load.image('leftMoving',  leftMoving);
        this.load.image('rightStatic', rightStatic);
        this.load.image('rightMoving', rightMoving);
      }
    }

    function addPipeSprite(d) {
      if (!d.pipeKey || !this.textures.exists(d.pipeKey)) return null;
      const isBoss = d.type === 'BOSS';
      const scale  = isBoss ? 0.65 : 0.28;   // red 大、green 小
      const sprite = this.add.image(d.worldX, GROUND_Y + 80 * SR + 10, d.pipeKey);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(scale * 1.5 * SR);
      sprite.setDepth(0);
      sprite.setScrollFactor(0.7);

      if (isTeacher) {
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          callbackRef.current.onTeacherPipeClick?.(d);
        });
      }
      return sprite;
    }

    function create() {
      const start = this.add.image(DOOR_X, GROUND_Y + 130 * SR + 10, 'start');
      start.setOrigin(0.5, 1);
      start.setScale((260 / 880) * SR);
      start.setScrollFactor(0.7);

      this.cameras.main.setBounds(0, 0, WORLD_W + W, H);

      if (!isTeacher) {
        this.physics.world.setBounds(DOOR_X + 80, -99999, WORLD_W, 999999);
        this.player = this.physics.add.sprite(PLAYER_START_X, GROUND_Y + 5 * SR + 10 + H * 0.11, 'rightStatic');
        const normScale = (H * 0.22) / this.player.height;
        this.player.setScale(normScale).setOrigin(0.5, 1).setCollideWorldBounds(true).setDepth(10);
        this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      }

      this.cursors  = this.input.keyboard.createCursorKeys();
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.input.keyboard.addCapture([37, 38, 39, 40, 13]);

      callbackRef.current.scene  = this;
      callbackRef.current.W      = W;
      if (!isTeacher) callbackRef.current.player = this.player;

      this.pipeSprites = new Map();
      dungeonsRef.current.forEach((d) => {
        this.pipeSprites.set(d.id, addPipeSprite.call(this, d));
      });
    }

    function update(_, delta) {
      const { cursors } = this;

      if (isTeacher) {
        // 教師：鍵盤左右捲動 camera
        const move = CAM_SPEED * delta / 1000;
        if (cursors.left.isDown)
          this.cameras.main.scrollX = Math.max(0, this.cameras.main.scrollX - move);
        if (cursors.right.isDown)
          this.cameras.main.scrollX += move;

      } else {
        // 學生：player 左右移動
        const player = this.player;
        let vx = 0;
        let dir = lastDir;

        if (cursors.left.isDown)       { vx = -PLAYER_SPEED; dir = 'Left'; }
        else if (cursors.right.isDown) { vx =  PLAYER_SPEED; dir = 'Right'; }

        const moving = vx !== 0;
        lastDir = dir;
        player.setVelocity(vx, 0);

        if (moving) {
          stepTimer += delta;
          if (stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
          player.setTexture(stepToggle ? `${dir.toLowerCase()}Moving` : `${dir.toLowerCase()}Static`);
        } else {
          player.setTexture(`${dir.toLowerCase()}Static`);
          stepTimer = 0;
        }

        // 近身偵測：水管 scrollFactor=0.7，視覺位置比世界座標偏右
        // effectiveX = worldX + scrollX*(1-0.7)，使偵測與視覺對齊
        let closest = null;
        let minDist = PIPE_PROXIMITY;
        const scrollX = this.cameras.main.scrollX;
        dungeonsRef.current.forEach((d) => {
          const effectiveX = d.worldX + scrollX * 0.3;
          const dist = Math.abs(player.x - effectiveX);
          if (dist < minDist) { minDist = dist; closest = d; }
        });
        callbackRef.current.onNearPipe?.(closest);

        if (Phaser.Input.Keyboard.JustDown(this.enterKey) && closest) {
          callbackRef.current.onEnterDungeon?.(closest);
        }
      }

      // 視差捲動：各層以不同速率跟隨 Phaser camera
      const cssRatio = 1280 / W;
      const sx = this.cameras.main.scrollX;
      parallaxRefs.current.forEach((el, i) => {
        if (el) el.style.backgroundPositionX = `-${sx * PARALLAX_FACTORS[i] * cssRatio}px`;
      });

      // 動態新增後來建立的地下城 pipe
      dungeonsRef.current.forEach((d) => {
        if (!this.pipeSprites.has(d.id)) {
          this.pipeSprites.set(d.id, addPipeSprite.call(this, d));
        }
      });
    }

    gameRef.current = new Phaser.Game({
      type:        Phaser.CANVAS,
      transparent: true,    // Phaser canvas is transparent — CSS background div shows through
      width:  W,
      height: H,
      parent: containerRef.current,
      scale:  { mode: Phaser.Scale.NONE, width: W, height: H },
      physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
      scene: { preload, create, update },
      audio: { noAudio: true },
      banner: false,
    });

    return () => {
      if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; }
    };
  }, []);

  const topBtnStyle = {
    background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
    border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
    padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
    fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
    cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* 4 層視差背景：layer 1 最遠最慢，layer 4 最近最快 */}
      {(() => { const vbg = getVillageBg(account); return [
        vbg.layer1 || bgLayer1, vbg.layer2 || bgLayer2, vbg.layer3 || bgLayer3, vbg.layer4 || bgLayer4,
      ]; })().map((src, i) => (
        <div
          key={i}
          ref={el => { parallaxRefs.current[i] = el; }}
          style={{
            position: 'absolute', inset: 0,
            // layers 1-3 are behind the character (zIndex 0,1,2); layer 4 is in front (zIndex 4)
            zIndex: i < 3 ? i : 4,
            backgroundImage: `url("${src}")`,
            backgroundSize: 'auto 100%',
            backgroundRepeat: 'repeat-x',
            backgroundPositionX: '0px',
            pointerEvents: 'none',
          }}
        />
      ))}
      {/* Phaser canvas sits between layer3 (zIndex 2) and layer4 (zIndex 4) */}
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%', position: 'relative', zIndex: 3 }} />

      {/* 左上角：EXIT + 地下城選單（Kahoot 進行中隱藏） */}
      {!hideNav && <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 200, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <button onClick={onBack} style={topBtnStyle}>← EXIT</button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowMenu(v => !v)}
            style={{ ...topBtnStyle, background: showMenu ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.55)' }}
          >
            ☰ 地下城
          </button>
          {showMenu && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', left: 0,
              background: 'rgba(15,15,25,0.96)', border: '2px solid rgba(255,255,255,0.25)',
              borderRadius: 10, overflow: 'hidden', minWidth: 220,
              boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            }}>
              {menuDungeons.length === 0
                ? <div style={{ padding: '12px 16px', color: '#888', fontFamily: "'Cubic 11', monospace", fontSize: 12 }}>此村莊尚無地下城</div>
                : menuDungeons.map(d => (
                  <button
                    key={d.id}
                    onClick={() => { callbackRef.current.teleport?.(d.worldX); setShowMenu(false); }}
                    style={{
                      display: 'block', width: '100%', padding: '11px 16px',
                      background: 'transparent', border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      color: '#fff', textAlign: 'left', cursor: 'pointer',
                      fontFamily: "'Cubic 11', monospace", fontSize: 13,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    {d.type === 'BOSS' ? '🔴' : '🟢'} {d.name}
                  </button>
                ))
              }
            </div>
          )}
        </div>
      </div>}

      {/* 學生：近身地下城彈出框 */}
      {!isTeacher && nearDungeon && (
        <div style={{
          position: 'absolute', bottom: 100, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(20,10,40,0.88)', border: '2px solid rgba(160,100,255,0.8)',
          borderRadius: 12, padding: '14px 28px', textAlign: 'center', zIndex: 200,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          boxShadow: '0 0 20px rgba(140,80,255,0.4)',
        }}>
          <p style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 18, fontWeight: 'bold', color: '#e8d5ff' }}>
            ⚔ {nearDungeon.name}
          </p>
          <p style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 13, color: '#b89fd4' }}>
            {nearDungeon.type} · {nearDungeon.questionCount} 題
          </p>
          <button
            onClick={() => onEnterDungeon?.(nearDungeon)}
            style={{
              marginTop: 6, padding: '8px 28px',
              background: 'rgba(140,80,255,0.75)', border: '2px solid rgba(200,150,255,0.9)',
              borderRadius: 8, fontFamily: "'Cubic 11', monospace",
              fontSize: 15, fontWeight: 'bold', color: '#fff', cursor: 'pointer',
            }}
          >
            ENTER
          </button>
        </div>
      )}

      {/* 底部名稱牌 */}
      <div style={{
        position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
        border: '2px solid rgba(255,255,255,0.85)', borderRadius: 12,
        padding: '10px 24px', fontFamily: "'Cubic 11', monospace",
        fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', zIndex: 100,
        pointerEvents: 'none',
      }}>
        {village?.village_name || `${account || '冒險者'} 的村莊`}
      </div>

      {showTutorialTip && (
        <TutorialCoach
          steps={infiniteVillageTipSteps}
          stepIndex={0}
          onStepChange={() => {}}
          onSkip={finishInfiniteVillageTip}
          onDone={finishInfiniteVillageTip}
        />
      )}

    </div>
  );
}

export default InfiniteVillageScene;
