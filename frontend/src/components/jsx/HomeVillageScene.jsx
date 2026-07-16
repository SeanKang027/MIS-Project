import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from '../../utils/viewportSize';
import { getCharSprites } from '../../utils/characterSprites.js';
import { getVillageBg } from '../../utils/backgroundSprites.js';
import { API_BASE } from '../../config.js';

import startImg   from '../../assets/start.png';
import pipe1Img   from '../../assets/pipe/greenPipe1.png';
import pipe2Img   from '../../assets/pipe/greenPipe2.png';
import pipe3Img   from '../../assets/pipe/greenPipe3.png';

const PIPE_IMGS     = { greenPipe1: pipe1Img, greenPipe2: pipe2Img, greenPipe3: pipe3Img };
const PIPE_SPEED    = 300;
const GROUND_RATIO  = 0.55;
const DOOR_X        = 180;
const DESIGN_H      = 810;
const PROXIMITY     = 180;

export default function HomeVillageScene({ account, onBack, onEnterDungeon }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);
  const callbackRef  = useRef({});
  const bgDivRef     = useRef(null);          // CSS background — bypasses Phaser texture loader
  const bgSrc        = getVillageBg(account).src;    // read once at mount

  const [nearDungeon,  setNearDungeon]  = useState(null);
  const [menuDungeons, setMenuDungeons] = useState([]);
  const [showMenu,     setShowMenu]     = useState(false);

  useEffect(() => {
    callbackRef.current.onBack         = onBack;
    callbackRef.current.onEnterDungeon = onEnterDungeon;
    callbackRef.current.onNearPipe     = setNearDungeon;
    callbackRef.current.teleport       = (worldX) => {
      const scene = callbackRef.current.scene;
      const W     = callbackRef.current.W || getViewportSize().W;
      if (!scene) return;
      if (callbackRef.current.player) {
        callbackRef.current.player.setX(Math.max(DOOR_X + 100, worldX - 300));
      }
      scene.cameras.main.scrollX = Math.max(0, worldX - W / 2);
    };
  }, [onBack, onEnterDungeon]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const { W, H } = getViewportSize();
    const SR       = H / DESIGN_H;
    const GROUND_Y = H * GROUND_RATIO;
    const PIPE_Y   = GROUND_Y + 80 * SR;

    const _cs = getCharSprites(account);
    const sprites = {
      rightStatic: _cs.rightStatic, rightMoving: _cs.rightMoving,
      leftStatic:  _cs.leftStatic,  leftMoving:  _cs.leftMoving,
    };

    let dungeons = [];
    let player, cursors;

    function preload() {
      // Background is rendered via CSS (bgDivRef) — not loaded into Phaser
      this.load.image('home_start', startImg);
      Object.entries(PIPE_IMGS).forEach(([k, src]) => this.load.image(k, src));
      this.load.image('rStatic', sprites.rightStatic);
      this.load.image('rMoving', sprites.rightMoving);
      this.load.image('lStatic', sprites.leftStatic);
      this.load.image('lMoving', sprites.leftMoving);
    }

    function create() {
      const startSp = this.add.image(DOOR_X, GROUND_Y + 130 * SR, 'home_start');
      startSp.setOrigin(0.5, 1).setScale((260 / 880) * SR);

      this.physics.world.setBounds(DOOR_X + 80, -99999, 9999999, 999999);
      player = this.physics.add.sprite(DOOR_X + 200, GROUND_Y + 5 * SR + H * 0.11, 'rStatic');
      const normScale = (H * 0.22) / player.height;
      player.setScale(normScale).setOrigin(0.5, 1).setCollideWorldBounds(true).setDepth(10);

      this.cameras.main.setBounds(0, 0, 9999999 + W, H);
      this.cameras.main.startFollow(player, true, 0.12, 0.12);
      cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([37, 38, 39, 40]);

      callbackRef.current.scene  = this;
      callbackRef.current.W      = W;
      callbackRef.current.player = player;

      // 只載入此帳號建立的地下城
      fetch(`${API_BASE}/api/dungeons?creator_account=${encodeURIComponent(account || '')}`)
        .then(r => r.json())
        .then(data => {
          if (!data.success || !data.dungeons?.length) return;
          dungeons = data.dungeons.sort((a, b) => (a.worldX ?? 0) - (b.worldX ?? 0));
          setMenuDungeons(dungeons);
          dungeons.forEach(d => {
            const key = d.pipeKey || 'greenPipe1';
            if (!this.textures.exists(key)) return;
            const sp = this.add.image(d.worldX ?? 800, PIPE_Y, key)
              .setOrigin(0.5, 1).setDepth(5);
            sp.setScale(0.28 * 1.5 * SR);
            sp._dungeon = d;
          });
        }).catch(() => {});
    }

    let stepTimer = 0, stepToggle = false, lastDir = 'Right';

    function update(_, delta) {
      if (!player) return;
      const left  = cursors.left.isDown;
      const right = cursors.right.isDown;

      if (left)       { player.setVelocityX(-PIPE_SPEED); lastDir = 'Left'; }
      else if (right) { player.setVelocityX(PIPE_SPEED);  lastDir = 'Right'; }
      else            { player.setVelocityX(0); }

      const moving = left || right;
      stepTimer += delta;
      if (moving && stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
      if (!moving) stepTimer = 0;

      const key = moving
        ? (lastDir === 'Left' ? (stepToggle ? 'lMoving' : 'lStatic') : (stepToggle ? 'rMoving' : 'rStatic'))
        : (lastDir === 'Left' ? 'lStatic' : 'rStatic');
      player.setTexture(key);

      // CSS 背景隨 camera 捲動（background 不進 Phaser texture 系統）
      if (bgDivRef.current) {
        bgDivRef.current.style.backgroundPositionX = `-${this.cameras.main.scrollX}px`;
      }

      // 近身偵測
      const px = player.x;
      let nearest = null, minD = Infinity;
      dungeons.forEach(d => {
        const dx = Math.abs(px - (d.worldX ?? 0));
        if (dx < minD) { minD = dx; nearest = d; }
      });
      const near = nearest && minD < PROXIMITY ? nearest : null;
      callbackRef.current.onNearPipe?.(near);
    }

    const game = new Phaser.Game({
      type:        Phaser.CANVAS,
      transparent: true,    // canvas 透明 — CSS background div 顯示在後面
      width: W, height: H,
      parent: container,
      scale: { mode: Phaser.Scale.NONE, width: W, height: H },
      physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
      scene: { preload, create, update },
      audio: { noAudio: true },
      banner: false,
    });

    gameRef.current = game;
    return () => { game.destroy(true); gameRef.current = null; };
  }, [account]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Village background via CSS — 5824px image bypasses Phaser texture loader */}
      <div
        ref={bgDivRef}
        style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: `url("${bgSrc}")`,
          backgroundSize: 'auto 100%',
          backgroundRepeat: 'repeat-x',
          backgroundPositionX: '0px',
          backgroundPositionY: '0px',
          pointerEvents: 'none',
        }}
      />
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1 }} />

      {/* 左上角：EXIT + 地下城快速選單 */}
      <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 200, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
            padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
            fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
            cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          }}
        >
          ← EXIT
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowMenu(v => !v)}
            style={{
              background: showMenu ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.55)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
              padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
              fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
              cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            }}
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
                ? <div style={{ padding: '12px 16px', color: '#888', fontFamily: "'Courier New', monospace", fontSize: 12 }}>尚無地下城</div>
                : menuDungeons.map(d => (
                  <button
                    key={d.id}
                    onClick={() => { callbackRef.current.teleport?.(d.worldX); setShowMenu(false); }}
                    style={{
                      display: 'block', width: '100%', padding: '11px 16px',
                      background: 'transparent', border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      color: '#fff', textAlign: 'left', cursor: 'pointer',
                      fontFamily: "'Courier New', monospace", fontSize: 13,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    🟢 {d.name}
                  </button>
                ))
              }
            </div>
          )}
        </div>
      </div>

      {/* 底部帳號標籤 */}
      <div style={{
        position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
        border: '2px solid rgba(255,255,255,0.85)', borderRadius: 12,
        padding: '10px 24px', fontFamily: "'Cubic 11', monospace",
        fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', zIndex: 100,
        pointerEvents: 'none',
      }}>
        {`${account || '冒險者'} 的地下城`}
      </div>

      {/* 近身地下城彈出框 */}
      {nearDungeon && (
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 200,
        }}>
          <div style={{
            background: 'rgba(20,10,40,0.88)', border: '2px solid rgba(160,100,255,0.8)',
            borderRadius: 12, padding: '14px 28px', textAlign: 'center',
            boxShadow: '0 0 20px rgba(140,80,255,0.4)',
          }}>
            <p style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 18, fontWeight: 'bold', color: '#e8d5ff' }}>
              ⚔ {nearDungeon.name}
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: '#b89fd4' }}>
              {nearDungeon.type} · {nearDungeon.questionCount} 題
            </p>
          </div>
          <button
            onClick={() => onEnterDungeon?.(nearDungeon)}
            style={{
              padding: '8px 32px',
              background: 'rgba(140,80,255,0.75)', border: '2px solid rgba(200,150,255,0.9)',
              borderRadius: 8, fontFamily: "'Cubic 11', monospace",
              fontSize: 15, fontWeight: 'bold', color: '#fff', cursor: 'pointer',
            }}
          >
            ENTER
          </button>
        </div>
      )}
    </div>
  );
}
