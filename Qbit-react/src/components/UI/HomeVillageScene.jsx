import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from './viewportSize';
import { getCharSprites } from './characterSprites.js';
import { getVillageBg } from './backgroundSprites.js';

import startImg   from '../../assets/tsaichi/start.png';
import pipe1Img   from '../../assets/tsaichi/pipe/greenPipe1.png';
import pipe2Img   from '../../assets/tsaichi/pipe/greenPipe2.png';
import pipe3Img   from '../../assets/tsaichi/pipe/greenPipe3.png';

const PIPE_IMGS     = { greenPipe1: pipe1Img, greenPipe2: pipe2Img, greenPipe3: pipe3Img };
const PIPE_SPEED   = 300;
const GROUND_RATIO = 0.55;
const DOOR_X       = 180;
const DESIGN_H     = 810;
const PROXIMITY     = 180;

export default function HomeVillageScene({ account, onBack, onEnterDungeon }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);
  const callbackRef  = useRef({});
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

    const sprites = getCharSprites(account);
    const bgSrc   = getVillageBg(account).src;

    let dungeons = [];
    let player, cursors;

    function preload() {
      this.load.image('bg',      bgSrc);
      this.load.image('start',   startImg);
      Object.entries(PIPE_IMGS).forEach(([k, src]) => this.load.image(k, src));
      this.load.image('rStatic', sprites.rightStatic);
      this.load.image('rMoving', sprites.rightMoving);
      this.load.image('lStatic', sprites.leftStatic);
      this.load.image('lMoving', sprites.leftMoving);
    }

    function create() {
      // 背景（與 InfiniteVillageScene 相同做法）
      const bgTexH  = this.textures.get('bg').source[0].height || 810;
      const bgScale = H / bgTexH;
      this.bgScale  = bgScale;
      this.bgTile   = this.add.tileSprite(0, 0, W, H, 'bg')
        .setOrigin(0, 0).setScrollFactor(0).setTileScale(bgScale, bgScale);

      // start.png 放左側
      const startSp = this.add.image(DOOR_X, GROUND_Y + 130 * SR, 'start');
      startSp.setOrigin(0.5, 1).setScale((260 / 880) * SR);

      this.physics.world.setBounds(DOOR_X + 80, -99999, 9999999, 999999);
      player = this.physics.add.sprite(DOOR_X + 200, GROUND_Y + 5 * SR, 'rStatic');
      const normScale = (H * 0.22) / player.height;
      player.setScale(normScale).setCollideWorldBounds(true).setDepth(10);

      this.cameras.main.setBounds(0, 0, 9999999 + W, H);
      this.cameras.main.startFollow(player, true, 0.12, 0.12);
      cursors = this.input.keyboard.createCursorKeys();

      callbackRef.current.scene  = this;
      callbackRef.current.W      = W;
      callbackRef.current.player = player;

      // 載入此帳號建立的地下城
      fetch(`http://localhost:5001/api/dungeons?creator_account=${encodeURIComponent(account || '')}`)
        .then(r => r.json())
        .then(data => {
          if (!data.success || !data.dungeons?.length) return;
          dungeons = data.dungeons
            .sort((a, b) => (a.worldX ?? 0) - (b.worldX ?? 0));
          setMenuDungeons(dungeons);

          dungeons.forEach(d => {
            const key = d.pipeKey || 'greenPipe1';
            const sp  = this.add.image(d.worldX ?? 800, PIPE_Y, key)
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

      if (left)  { player.setVelocityX(-PIPE_SPEED); lastDir = 'Left'; }
      else if (right) { player.setVelocityX(PIPE_SPEED);  lastDir = 'Right'; }
      else       { player.setVelocityX(0); }

      const moving = left || right;
      stepTimer += delta;
      if (moving && stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
      if (!moving) stepTimer = 0;

      const frame = moving
        ? (stepToggle ? `${lastDir[0].toLowerCase()}Moving` : `${lastDir[0].toLowerCase()}Static`)
        : `${lastDir[0].toLowerCase()}Static`;
      const key = frame === 'rMoving' ? 'rMoving'
                : frame === 'lMoving' ? 'lMoving'
                : frame === 'rStatic' ? 'rStatic'
                : 'lStatic';
      player.setTexture(key);

      // 偵測靠近
      if (this.bgTile) {
        this.bgTile.tilePositionX = this.cameras.main.scrollX / (this.bgScale || 1);
      }

      const px = player.x;
      let nearest = null;
      let minD = Infinity;
      dungeons.forEach(d => {
        const dx = Math.abs(px - (d.worldX ?? 0));
        if (dx < minD) { minD = dx; nearest = d; }
      });
      const near = nearest && minD < PROXIMITY ? nearest : null;
      callbackRef.current.onNearPipe?.(near);
    }

    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: container,
      transparent: true,
      width: W, height: H,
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
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%' }} />

      {/* 左上角：EXIT + 地下城選單 */}
      <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 100, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.5)',
            color: '#fff', fontFamily: "'Courier New', monospace",
            fontSize: 14, fontWeight: 800, padding: '8px 20px',
            borderRadius: 4, cursor: 'pointer', letterSpacing: 2,
          }}
        >
          ← EXIT
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowMenu(v => !v)}
            style={{
              background: showMenu ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.55)',
              border: '2px solid rgba(255,255,255,0.5)',
              color: '#fff', fontFamily: "'Courier New', monospace",
              fontSize: 14, fontWeight: 800, padding: '8px 20px',
              borderRadius: 4, cursor: 'pointer', letterSpacing: 2,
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

      <div style={{
        position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        color: '#fff', fontFamily: "'Courier New', monospace", fontSize: 13,
        background: 'rgba(0,0,0,0.45)', padding: '4px 16px', borderRadius: 4,
      }}>
        {`${account || '冒險者'} 的地下城`}
      </div>

      {nearDungeon && (
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 100,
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
            }}
          >
            ENTER
          </button>
        </div>
      )}
    </div>
  );
}
