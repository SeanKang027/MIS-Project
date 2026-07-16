import { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from '../../utils/viewportSize';

import { getCharSprites } from '../../utils/characterSprites.js';

const SPEED        = 220;
const BASE_SCALE   = 1.4;   // 1440px 設計寬下的角色大小
const BASE_PROX    = 160;   // 1440px 設計寬下的近距觸發距離
const DESIGN_W     = 1440;

const BOUND_LEFT   = 0.15;
const BOUND_RIGHT  = 0.90;
const BOUND_TOP    = 0.30;
const BOUND_BOTTOM = 0.99;

// 解析 '27%'、'20vw'、'300px' 等寬度為像素值
function parseWidthPx(val, containerW) {
  if (typeof val === 'string') {
    if (val.endsWith('%'))  return (parseFloat(val) / 100) * containerW;
    if (val.endsWith('vw')) return (parseFloat(val) / 100) * window.innerWidth;
  }
  return parseInt(val, 10);
}

// 解析 '60%' 或 'calc(60% + 20px)' 為像素值
function parseTopY(topStr, H) {
  if (typeof topStr === 'string' && topStr.startsWith('calc(')) {
    const m = topStr.match(/calc\(\s*([\d.]+)%\s*\+\s*([\d.]+)px\s*\)/);
    if (m) return (parseFloat(m[1]) / 100) * H + parseFloat(m[2]);
  }
  return (parseFloat(topStr) / 100) * H;
}

function calcBuildingPositions(buildings, W, H) {
  return buildings.map(b => ({
    id: b.id,
    x: (parseFloat(b.left) / 100) * W + parseWidthPx(b.width, W) / 2,
    y: parseTopY(b.top, H) + parseWidthPx(b.width, W) * 0.4,
  }));
}

function PhaserGame({ buildings, onNearBuilding, onLeaveBuilding, onActivateBuilding, account }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);
  const callbackRef  = useRef({ onNearBuilding, onLeaveBuilding, onActivateBuilding });

  useEffect(() => {
    callbackRef.current = { onNearBuilding, onLeaveBuilding, onActivateBuilding };
  }, [onNearBuilding, onLeaveBuilding, onActivateBuilding]);

  useEffect(() => {
    const buildingsSnap = buildings;
    // 每次元件 mount 時重新讀 localStorage，確保角色是最新選擇
    const _s = getCharSprites(account);
    const exFrontStatic = _s.frontStatic, exFrontMoving = _s.frontMoving;
    const exBackStatic  = _s.backStatic,  exBackMoving  = _s.backMoving;
    const exLeftStatic  = _s.leftStatic,  exLeftMoving  = _s.leftMoving;
    const exRightStatic = _s.rightStatic, exRightMoving = _s.rightMoving;

    const createGame = () => {
      if (!containerRef.current) return;

      const { W, H } = getViewportSize();
      const scaleFactor = W / DESIGN_W;
      const playerScale = BASE_SCALE * scaleFactor;
      const proximity   = BASE_PROX  * scaleFactor;
      const bPositions  = calcBuildingPositions(buildingsSnap, W, H);

      let lastDir    = 'Front';
      let stepTimer  = 0;
      let stepToggle = false;
      let nearId     = null;

      function preload() {
        this.load.image('exFrontStatic', exFrontStatic);
        this.load.image('exFrontMoving', exFrontMoving);
        this.load.image('exBackStatic',  exBackStatic);
        this.load.image('exBackMoving',  exBackMoving);
        this.load.image('exLeftStatic',  exLeftStatic);
        this.load.image('exLeftMoving',  exLeftMoving);
        this.load.image('exRightStatic', exRightStatic);
        this.load.image('exRightMoving', exRightMoving);
      }

      function create() {
        this.physics.world.setBounds(
          W * BOUND_LEFT,
          H * BOUND_TOP,
          W * (BOUND_RIGHT  - BOUND_LEFT),
          H * (BOUND_BOTTOM - BOUND_TOP),
        );

        this.player = this.physics.add.sprite(W / 2, H * 0.6, 'exFrontStatic');
        // 不管哪個角色 sprite，視覺高度固定為螢幕 22%
        const normScale = (H * 0.22) / this.player.height;
        this.player.setScale(normScale);
        this.player.setCollideWorldBounds(true);

        this.cursors   = this.input.keyboard.createCursorKeys();
        this.enterKey  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.input.keyboard.addCapture([
          Phaser.Input.Keyboard.KeyCodes.UP,
          Phaser.Input.Keyboard.KeyCodes.DOWN,
          Phaser.Input.Keyboard.KeyCodes.LEFT,
          Phaser.Input.Keyboard.KeyCodes.RIGHT,
          Phaser.Input.Keyboard.KeyCodes.ENTER,
        ]);
      }

      function update(_, delta) {
        const { cursors, player } = this;
        let vx = 0, vy = 0;
        let dir = lastDir;

        if (cursors.left.isDown)       { vx = -SPEED; dir = 'Left'; }
        else if (cursors.right.isDown) { vx =  SPEED; dir = 'Right'; }
        if (cursors.up.isDown)         { vy = -SPEED; if (vx === 0) dir = 'Back'; }
        else if (cursors.down.isDown)  { vy =  SPEED; if (vx === 0) dir = 'Front'; }

        const moving = vx !== 0 || vy !== 0;
        lastDir = dir;
        player.setVelocity(vx, vy);

        if (moving) {
          stepTimer += delta;
          if (stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
          player.setTexture(stepToggle ? `ex${dir}Moving` : `ex${dir}Static`);
        } else {
          player.setTexture(`ex${dir}Static`);
          stepTimer = 0;
        }

        let closest = null;
        let minDist = proximity;
        bPositions.forEach(b => {
          const d = Phaser.Math.Distance.Between(player.x, player.y, b.x, b.y);
          if (d < minDist) { minDist = d; closest = b.id; }
        });

        if (closest !== nearId) {
          nearId = closest;
          if (closest) {
            callbackRef.current.onNearBuilding(closest);
          } else {
            callbackRef.current.onLeaveBuilding();
          }
        }

        if (Phaser.Input.Keyboard.JustDown(this.enterKey) && nearId) {
          callbackRef.current.onActivateBuilding?.(nearId);
        }
      }

      gameRef.current = new Phaser.Game({
        type:        Phaser.AUTO,
        transparent: true,
        width:       W,
        height:      H,
        parent:      containerRef.current,
        scale: { mode: Phaser.Scale.NONE, width: W, height: H },
        physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
        scene: { preload, create, update },
      });

      gameRef.current.canvas.style.pointerEvents = 'none';
    };

    createGame();

    // resize 結束後重建（debounce 250ms）
    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; }
        createGame();
      }, 250);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="phaser-fill"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 20, pointerEvents: 'none' }}
    />
  );
}

export default PhaserGame;
