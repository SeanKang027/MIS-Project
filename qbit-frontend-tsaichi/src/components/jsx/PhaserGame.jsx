import { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';

import exFrontStatic from '../../assets/player1/playerMan1FrontStatic.png';
import exFrontMoving from '../../assets/player1/playerMan1FrontMoving.png';
import exBackStatic  from '../../assets/player1/playerMan1BackStatic.png';
import exBackMoving  from '../../assets/player1/playerMan1BackMoving.png';
import exLeftStatic  from '../../assets/player1/playerMan1LeftStatic.png';
import exLeftMoving  from '../../assets/player1/playerMan1LeftMoving.png';
import exRightStatic from '../../assets/player1/playerMan1RightStatic.png';
import exRightMoving from '../../assets/player1/playerMan1RightMoving.png';

const SPEED        = 220;
const PROXIMITY    = 160;
const PLAYER_SCALE = 1.4;

const BOUND_LEFT   = 0.15;
const BOUND_RIGHT  = 0.90;
const BOUND_TOP    = 0.30;
const BOUND_BOTTOM = 0.99;

function PhaserGame({ buildings, onNearBuilding, onLeaveBuilding }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);
  const callbackRef  = useRef({ onNearBuilding, onLeaveBuilding });

  useEffect(() => {
    callbackRef.current = { onNearBuilding, onLeaveBuilding };
  }, [onNearBuilding, onLeaveBuilding]);

  useEffect(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;

    const buildingPositions = buildings.map(b => ({
      id: b.id,
      x: (parseFloat(b.left) / 100) * W + parseInt(b.width) / 2,
      y: (parseFloat(b.top)  / 100) * H + parseInt(b.width) * 0.4,
    }));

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
      const bx = W * BOUND_LEFT;
      const by = H * BOUND_TOP;
      const bw = W * (BOUND_RIGHT  - BOUND_LEFT);
      const bh = H * (BOUND_BOTTOM - BOUND_TOP);
      this.physics.world.setBounds(bx, by, bw, bh);

      this.player = this.physics.add.sprite(W / 2, H * 0.6, 'exFrontStatic');
      this.player.setScale(PLAYER_SCALE);
      this.player.setCollideWorldBounds(true);

      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([
        Phaser.Input.Keyboard.KeyCodes.UP,
        Phaser.Input.Keyboard.KeyCodes.DOWN,
        Phaser.Input.Keyboard.KeyCodes.LEFT,
        Phaser.Input.Keyboard.KeyCodes.RIGHT,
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
      let minDist = PROXIMITY;
      buildingPositions.forEach(b => {
        const d = Phaser.Math.Distance.Between(player.x, player.y, b.x, b.y);
        if (d < minDist) { minDist = d; closest = b.id; }
      });

      if (closest !== nearId) {
        nearId = closest;
        if (closest) callbackRef.current.onNearBuilding(closest);
        else         callbackRef.current.onLeaveBuilding();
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

    return () => {
      if (gameRef.current) { gameRef.current.destroy(true); gameRef.current = null; }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 20, pointerEvents: 'none' }}
    />
  );
}

export default PhaserGame;
