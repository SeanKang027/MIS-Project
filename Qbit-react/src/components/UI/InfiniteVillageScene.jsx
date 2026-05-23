import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from './viewportSize';

import { getVillageBg } from './backgroundSprites.js';
import startImg     from '../../assets/tsaichi/start.png';
import pipe1Img     from '../../assets/tsaichi/pipe/greenPipe1.png';
import pipe2Img     from '../../assets/tsaichi/pipe/greenPipe2.png';
import pipe3Img     from '../../assets/tsaichi/pipe/greenPipe3.png';
import redPipe1Img  from '../../assets/tsaichi/pipe/redPipe1.png';
import redPipe2Img  from '../../assets/tsaichi/pipe/redPipe2.png';

import { getCharSprites } from './characterSprites.js';

// ── 調整區 ──────────────────────────────────────────────
const PLAYER_SPEED   = 300;
const CAM_SPEED      = 500;   // 教師模式 camera 捲動速度
const PLAYER_SCALE   = 1.4;
const BG_HEIGHT      = 2561;
const DOOR_X         = 180;
const PLAYER_START_X = 400;
const GROUND_RATIO   = 0.55;
const PIPE_PROXIMITY = 150;
// ────────────────────────────────────────────────────────

function InfiniteVillageScene({ account, village, dungeons = [], isTeacher = false, onBack, onEnterDungeon }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);
  const callbackRef  = useRef({ onBack, onNearPipe: null, onEnterDungeon });
  const dungeonsRef  = useRef(dungeons);

  const [nearDungeon,     setNearDungeon]     = useState(null);
  const [menuDungeons,    setMenuDungeons]    = useState([]);
  const [showMenu,        setShowMenu]        = useState(false);
  const [reviewDungeon,   setReviewDungeon]   = useState(null);
  const [reviewQuestions, setReviewQuestions] = useState([]);
  const [reviewLoading,   setReviewLoading]   = useState(false);

  useEffect(() => {
    callbackRef.current.onBack           = onBack;
    callbackRef.current.onNearPipe       = setNearDungeon;
    callbackRef.current.onEnterDungeon   = onEnterDungeon;
    callbackRef.current.onTeacherPipeClick = (dungeon) => {
      setReviewDungeon(dungeon);
      setReviewLoading(true);
      setReviewQuestions([]);
      fetch(`http://localhost:5001/api/quiz/sets/${dungeon.setId}`)
        .then(r => r.json())
        .then(data => { setReviewQuestions(data.questions ?? []); setReviewLoading(false); })
        .catch(() => setReviewLoading(false));
    };
    callbackRef.current.teleport = (worldX) => {
      const scene = callbackRef.current.scene;
      const W     = callbackRef.current.W || getViewportSize().W;
      if (!scene) return;
      if (!isTeacher && callbackRef.current.player) {
        callbackRef.current.player.setX(Math.max(DOOR_X + 100, worldX - 300));
      }
      scene.cameras.main.scrollX = Math.max(0, worldX - W / 2);
    };
  }, [onBack, onEnterDungeon]);

  useEffect(() => { dungeonsRef.current = dungeons; }, [dungeons]);

  // 進場時從後端拉最新地下城列表，並強制最小間距防止重疊
  useEffect(() => {
    fetch(`http://localhost:5001/api/dungeons?village_id=${village?.village_id || ''}`)
      .then(r => r.json())
      .then(data => {
        if (!data.success) return;

        if (data.dungeons.length === 0) {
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
    const bgImg = getVillageBg(account).src;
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
      this.load.image('bg',          bgImg);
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
      const sprite = this.add.image(d.worldX, GROUND_Y + 80 * SR, d.pipeKey);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(scale * 1.5 * SR);
      sprite.setDepth(0);

      if (isTeacher) {
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          callbackRef.current.onTeacherPipeClick?.(d);
        });
      }
      return sprite;
    }

    function create() {
      // 動態讀取圖片高度，不用硬寫 BG_HEIGHT
      const bgTexH = this.textures.get('bg').source[0].height || BG_HEIGHT;
      const bgScale = H / bgTexH;
      this.bgScale = bgScale; // 存起來給 update 用
      this.bgTile = this.add.tileSprite(0, 0, W, H, 'bg')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setTileScale(bgScale, bgScale);

      const start = this.add.image(DOOR_X, GROUND_Y + 130 * SR, 'start');
      start.setOrigin(0.5, 1);
      start.setScale((260 / 880) * SR);

      this.cameras.main.setBounds(0, 0, WORLD_W + W, H);

      if (!isTeacher) {
        this.physics.world.setBounds(DOOR_X + 80, -99999, WORLD_W, 999999);
        this.player = this.physics.add.sprite(PLAYER_START_X, GROUND_Y + 5 * SR, 'rightStatic');
        const normScale = (H * 0.22) / this.player.height;
        this.player.setScale(normScale);
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(10);
        this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      }

      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([37, 38, 39, 40]);

      callbackRef.current.scene = this;
      callbackRef.current.W     = W;
      if (!isTeacher) callbackRef.current.player = this.player;

      this.pipeSprites = new Map();
      dungeonsRef.current.forEach((d) => {
        this.pipeSprites.set(d.id, addPipeSprite.call(this, d));
      });
    }

    function update(_, delta) {
      const { cursors } = this;
      const bgScale = this.bgScale || H / BG_HEIGHT;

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

        // 近身偵測
        let closest = null;
        let minDist = PIPE_PROXIMITY;
        dungeonsRef.current.forEach((d) => {
          const dist = Phaser.Math.Distance.Between(player.x, player.y, d.worldX, GROUND_Y - 10);
          if (dist < minDist) { minDist = dist; closest = d; }
        });
        callbackRef.current.onNearPipe?.(closest);
      }

      this.bgTile.tilePositionX = this.cameras.main.scrollX / bgScale;

      // 動態新增後來建立的地下城 pipe
      dungeonsRef.current.forEach((d) => {
        if (!this.pipeSprites.has(d.id)) {
          this.pipeSprites.set(d.id, addPipeSprite.call(this, d));
        }
      });
    }

    gameRef.current = new Phaser.Game({
      type:   Phaser.AUTO,
      width:  W,
      height: H,
      parent: containerRef.current,
      scale:  { mode: Phaser.Scale.NONE, width: W, height: H },
      physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
      scene: { preload, create, update },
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
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%' }} />

      {/* 左上角：EXIT + 地下城選單 */}
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 200, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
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
      </div>

      {/* 學生：近身地下城提示 */}
      {!isTeacher && nearDungeon && (
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          zIndex: 200,
        }}>
          <div style={{
            background: 'rgba(0,0,0,0.7)', border: '2px solid rgba(255,255,255,0.4)',
            borderRadius: 6, padding: '6px 20px',
            fontFamily: "'Courier New', monospace", fontSize: 15, fontWeight: 800,
            color: '#fff', letterSpacing: 1,
          }}>
            ⚔ {nearDungeon.name}
          </div>
          <button
            onClick={() => onEnterDungeon?.(nearDungeon)}
            style={{
              padding: '8px 32px',
              background: '#e8a020', border: '3px solid #000',
              boxShadow: '3px 3px 0 #000',
              fontFamily: "'Courier New', monospace",
              fontSize: 14, fontWeight: 800, color: '#fff',
              cursor: 'pointer', letterSpacing: 2,
              imageRendering: 'pixelated',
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

      {/* 教師：題目與答案 Review Modal */}
      {reviewDungeon && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 300,
          background: 'rgba(0,0,0,0.88)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          {/* Header */}
          <div style={{
            width: '100%', maxWidth: 820, padding: '20px 24px 0',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0,
          }}>
            <h2 style={{ color: '#fff', fontFamily: "'Cubic 11', monospace", fontSize: 18, margin: 0 }}>
              📋 {reviewDungeon.name}
            </h2>
            <button
              onClick={() => { setReviewDungeon(null); setReviewQuestions([]); }}
              style={{
                background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.35)',
                color: '#fff', borderRadius: 8, padding: '8px 20px',
                cursor: 'pointer', fontFamily: "'Cubic 11', monospace", fontSize: 13,
              }}
            >✕ 關閉</button>
          </div>

          {/* Question list */}
          <div style={{
            width: '100%', maxWidth: 820, flex: 1, overflowY: 'auto',
            padding: '16px 24px 32px',
          }}>
            {reviewLoading && (
              <p style={{ color: '#aaa', fontFamily: 'monospace', textAlign: 'center', marginTop: 40 }}>載入中...</p>
            )}
            {reviewQuestions.map((q, qi) => (
              <div key={qi} style={{
                marginBottom: 20, background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '16px 20px',
              }}>
                <p style={{ color: '#fff', fontFamily: 'monospace', fontWeight: 'bold', margin: '0 0 12px', fontSize: 14 }}>
                  Q{qi + 1}. {q.question}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {q.options?.map((opt, oi) => {
                    const correct = oi === q.answer_index;
                    return (
                      <div key={oi} style={{
                        padding: '8px 14px', borderRadius: 6,
                        background: correct ? 'rgba(39,174,96,0.25)' : 'rgba(255,255,255,0.04)',
                        border: `2px solid ${correct ? '#27ae60' : 'rgba(255,255,255,0.1)'}`,
                        color: correct ? '#2ecc71' : '#bbb',
                        fontFamily: 'monospace', fontSize: 13,
                        display: 'flex', alignItems: 'center', gap: 8,
                      }}>
                        {correct && <span style={{ fontWeight: 'bold' }}>✓</span>}
                        <span>{['A','B','C','D'][oi]}. {opt}</span>
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <p style={{ color: '#a8d8ff', fontFamily: 'monospace', fontSize: 12, margin: '10px 0 0' }}>
                    💡 {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default InfiniteVillageScene;
