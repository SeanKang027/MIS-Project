import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from './viewportSize';

import bgImg        from '../../assets/tsaichi/backgrounds/backgroundVillage1.png';
import startImg     from '../../assets/tsaichi/start.png';
import pipe1Img     from '../../assets/tsaichi/pipe/greenPipe1.png';
import pipe2Img     from '../../assets/tsaichi/pipe/greenPipe2.png';
import pipe3Img     from '../../assets/tsaichi/pipe/greenPipe3.png';
import redPipe1Img  from '../../assets/tsaichi/pipe/redPipe1.png';
import redPipe2Img  from '../../assets/tsaichi/pipe/redPipe2.png';

import frontStatic  from '../../assets/tsaichi/player1/playerMan1FrontStatic.png';
import frontMoving  from '../../assets/tsaichi/player1/playerMan1FrontMoving.png';
import backStatic   from '../../assets/tsaichi/player1/playerMan1BackStatic.png';
import backMoving   from '../../assets/tsaichi/player1/playerMan1BackMoving.png';
import leftStatic   from '../../assets/tsaichi/player1/playerMan1LeftStatic.png';
import leftMoving   from '../../assets/tsaichi/player1/playerMan1LeftMoving.png';
import rightStatic  from '../../assets/tsaichi/player1/playerMan1RightStatic.png';
import rightMoving  from '../../assets/tsaichi/player1/playerMan1RightMoving.png';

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

  const [nearDungeon, setNearDungeon] = useState(null);

  useEffect(() => {
    callbackRef.current = { onBack, onNearPipe: setNearDungeon, onEnterDungeon };
  }, [onBack, onEnterDungeon]);

  useEffect(() => { dungeonsRef.current = dungeons; }, [dungeons]);

  // 進場時從後端拉最新地下城列表，並強制最小間距防止重疊
  useEffect(() => {
    fetch('http://localhost:5001/api/dungeons')
      .then(r => r.json())
      .then(data => {
        if (!data.success || data.dungeons.length === 0) return;

        // 按 worldX 排序後，確保相鄰水管至少 900px 間距
        const MIN_GAP = 500;
        const sorted = [...data.dungeons].sort((a, b) => a.worldX - b.worldX);
        let prevX = 800;
        const spaced = sorted.map((d, i) => {
          const x = i === 0 ? Math.max(d.worldX, 800) : Math.max(d.worldX, prevX + MIN_GAP);
          prevX = x;
          return { ...d, worldX: x };
        });

        dungeonsRef.current = spaced;
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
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
      const scale  = isBoss ? 0.50 : 0.38;
      const sprite = this.add.image(d.worldX, GROUND_Y + 80 * SR, d.pipeKey);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(scale * 1.5 * SR);
      sprite.setDepth(0);

      if (isTeacher) {
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          callbackRef.current.onEnterDungeon?.(d);
        });
      }
      return sprite;
    }

    function create() {
      const bgScale = H / BG_HEIGHT;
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
        this.player = this.physics.add.sprite(PLAYER_START_X, GROUND_Y - 20 * SR, 'rightStatic');
        this.player.setScale(PLAYER_SCALE * SR);
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(10);
        this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      }

      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([37, 38, 39, 40]);

      this.pipeSprites = new Map();
      dungeonsRef.current.forEach((d) => {
        this.pipeSprites.set(d.id, addPipeSprite.call(this, d));
      });
    }

    function update(_, delta) {
      const { cursors } = this;
      const bgScale = H / BG_HEIGHT;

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

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%' }} />

      {/* 左上角 EXIT */}
      <button
        onClick={onBack}
        style={{
          position: 'absolute', top: 20, left: 20, zIndex: 200,
          background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
          border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
          padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
          fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
          cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
        }}
      >
        ← EXIT
      </button>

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
    </div>
  );
}

export default InfiniteVillageScene;
