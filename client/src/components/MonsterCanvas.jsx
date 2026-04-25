import * as Phaser from 'phaser';
import { useEffect, useRef } from 'react';

const P = 16; // pixel block size

const COLORS = {
  1: 0x7c3aed, // purple body
  2: 0xa78bfa, // light purple highlight
  3: 0x3b0764, // dark outline
  4: 0xfef3c7, // eye white
  5: 0x1e1b4b, // pupil
  6: 0xf87171, // blush
  7: 0xf1f5f9, // tooth
  8: 0xfbbf24, // horn
};

// 12 cols × 14 rows pixel monster
const GRID = [
  [0,0,8,8,0,0,0,0,8,8,0,0],
  [0,8,8,8,8,0,0,8,8,8,8,0],
  [3,3,3,3,3,3,3,3,3,3,3,3],
  [3,1,1,2,1,1,1,1,2,1,1,3],
  [3,1,4,4,1,1,1,4,4,1,1,3],
  [3,1,5,4,6,1,1,4,5,6,1,3],
  [3,1,1,1,1,1,1,1,1,1,1,3],
  [3,1,3,7,3,7,3,7,3,7,3,3],
  [3,1,1,1,1,1,1,1,1,1,1,3],
  [3,1,1,1,1,1,1,1,1,1,1,3],
  [3,3,1,1,1,1,1,1,1,1,3,3],
  [0,3,3,1,1,1,1,1,1,3,3,0],
  [0,0,3,1,3,0,0,3,1,3,0,0],
  [0,0,3,3,0,0,0,0,3,3,0,0],
];

const COLS = GRID[0].length;
const ROWS = GRID.length;

class MonsterScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MonsterScene' });
  }

  create() {
    const CX = this.scale.width / 2;
    const CY = this.scale.height / 2 + 30;

    // ── Draw monster ──────────────────────────────────────────────────
    this.monsterCont = this.add.container(CX, CY);
    const g = this.add.graphics();
    GRID.forEach((row, ry) => {
      row.forEach((cell, rx) => {
        if (!cell) return;
        g.fillStyle(COLORS[cell], 1);
        g.fillRect((rx - COLS / 2) * P, (ry - ROWS / 2) * P, P, P);
      });
    });
    this.monsterCont.add(g);
    this.monsterGfx = g;
    this.monsterBaseY = CY;

    this.startIdle();

    // ── HP bar ────────────────────────────────────────────────────────
    const BAR_X = 30, BAR_Y = 16, BAR_W = this.scale.width - 60, BAR_H = 20;
    this.barConfig = { x: BAR_X, y: BAR_Y, w: BAR_W, h: BAR_H };

    const bgGfx = this.add.graphics();
    bgGfx.fillStyle(0x1e1b4b, 1);
    bgGfx.fillRect(BAR_X - 3, BAR_Y - 3, BAR_W + 6, BAR_H + 6);

    this.hpFill = this.add.graphics();
    this.hpLabel = this.add.text(CX, BAR_Y + BAR_H / 2, '', {
      fontFamily: 'monospace', fontSize: '11px', color: '#ffffff',
    }).setOrigin(0.5, 0.5).setDepth(2);

    const initHp = this.game.registry.get('hp') ?? 1;
    const initMax = this.game.registry.get('maxHp') ?? 1;
    this.drawHpBar(initHp, initMax);

    // ── Event bus ─────────────────────────────────────────────────────
    this.game.events.on('hp-update', ({ hp, maxHp, damage }) => {
      this.drawHpBar(hp, maxHp);
      this.playHit(damage);
    });
    this.game.events.on('monster-event', (ev) => {
      if (ev === 'win') this.playDeath();
      if (ev === 'lose') this.playDefeat();
    });
  }

  drawHpBar(hp, maxHp) {
    const { x, y, w, h } = this.barConfig;
    const ratio = Math.max(0, hp / maxHp);
    const color = ratio > 0.5 ? 0x22c55e : ratio > 0.25 ? 0xf59e0b : 0xef4444;

    this.hpFill.clear();
    // gray bg
    this.hpFill.fillStyle(0x374151, 1);
    this.hpFill.fillRect(x, y, w, h);
    // colored fill
    this.hpFill.fillStyle(color, 1);
    this.hpFill.fillRect(x, y, Math.round(w * ratio), h);
    // pixel grid lines
    this.hpFill.fillStyle(0x000000, 0.2);
    for (let i = 0; i < w; i += 8)
      this.hpFill.fillRect(x + i, y, 1, h);

    this.hpLabel.setText(`HP  ${Math.round(hp)} / ${maxHp}`);
  }

  startIdle() {
    this.tweens.add({
      targets: this.monsterCont,
      y: this.monsterBaseY - 14,
      duration: 1100,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  playHit(damage) {
    this.tweens.killTweensOf(this.monsterCont);
    const ox = this.monsterCont.x;

    this.tweens.chain({
      targets: this.monsterCont,
      tweens: [
        { x: ox + 18, duration: 45 },
        { x: ox - 18, duration: 45 },
        { x: ox + 12, duration: 40 },
        { x: ox - 12, duration: 40 },
        { x: ox,      duration: 40, onComplete: () => this.startIdle() },
      ],
    });

    // Damage float text
    const txt = this.add.text(
      this.monsterCont.x + Phaser.Math.Between(-25, 25),
      this.monsterCont.y - ROWS * P / 2 - 10,
      damage > 0 ? `-${damage}` : 'MISS!',
      {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: damage > 0 ? '#ef4444' : '#94a3b8',
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 1);

    this.tweens.add({
      targets: txt,
      y: txt.y - 80,
      alpha: 0,
      duration: 1300,
      ease: 'Power2',
      onComplete: () => txt.destroy(),
    });
  }

  playDeath() {
    // Players win — monster explodes
    this.tweens.killTweensOf(this.monsterCont);

    const fragColors = [0x7c3aed, 0xa855f7, 0xf87171, 0xfbbf24, 0xfef3c7, 0x22c55e];
    for (let i = 0; i < 28; i++) {
      const frag = this.add.graphics();
      frag.fillStyle(fragColors[i % fragColors.length], 1);
      const s = Phaser.Math.Between(6, 18);
      frag.fillRect(-s / 2, -s / 2, s, s);
      frag.x = this.monsterCont.x + Phaser.Math.Between(-90, 90);
      frag.y = this.monsterCont.y + Phaser.Math.Between(-90, 90);

      this.tweens.add({
        targets: frag,
        x: frag.x + Phaser.Math.Between(-180, 180),
        y: frag.y + Phaser.Math.Between(-180, 180),
        alpha: 0, scaleX: 0, scaleY: 0,
        duration: Phaser.Math.Between(600, 1500),
        ease: 'Power2',
        onComplete: () => frag.destroy(),
      });
    }

    this.tweens.add({
      targets: this.monsterCont,
      scaleX: 0, scaleY: 0,
      angle: 200,
      alpha: 0,
      duration: 700,
      ease: 'Power2',
    });

    this.time.delayedCall(900, () => {
      const t = this.add.text(
        this.scale.width / 2, this.scale.height / 2,
        '⚔ DEFEATED!',
        { fontFamily: 'monospace', fontSize: '38px', color: '#22c55e', fontStyle: 'bold' }
      ).setOrigin(0.5);
      this.tweens.add({ targets: t, scaleX: 1.15, scaleY: 1.15, duration: 350, yoyo: true, repeat: -1 });
    });
  }

  playDefeat() {
    // Monster wins — jumps triumphantly
    this.tweens.killTweensOf(this.monsterCont);

    this.tweens.add({
      targets: this.monsterCont,
      y: this.monsterCont.y - 70,
      duration: 220,
      ease: 'Power2',
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        const t = this.add.text(
          this.scale.width / 2, this.scale.height / 2 + 60,
          'SURVIVED!',
          { fontFamily: 'monospace', fontSize: '38px', color: '#ef4444', fontStyle: 'bold' }
        ).setOrigin(0.5);
        this.tweens.add({ targets: t, scaleX: 1.1, scaleY: 1.1, duration: 400, yoyo: true, repeat: -1 });
      },
    });
  }
}

// ── React component ───────────────────────────────────────────────────────────
export default function MonsterCanvas({ hp, maxHp, lastDamage, monsterEvent }) {
  const divRef = useRef(null);
  const gameRef = useRef(null);
  const prevHpRef = useRef(null);

  useEffect(() => {
    if (!divRef.current) return;

    const cfg = {
      type: Phaser.AUTO,
      width: 380,
      height: 320,
      transparent: true,
      parent: divRef.current,
      scene: MonsterScene,
    };

    const game = new Phaser.Game(cfg);
    game.registry.set('hp', hp ?? 1);
    game.registry.set('maxHp', maxHp ?? 1);
    gameRef.current = game;
    prevHpRef.current = hp;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // HP / damage updates
  useEffect(() => {
    if (!gameRef.current || hp == null || maxHp == null) return;
    const damage = prevHpRef.current != null ? prevHpRef.current - hp : 0;
    prevHpRef.current = hp;
    gameRef.current.events.emit('hp-update', { hp, maxHp, damage: Math.max(0, damage) });
  }, [hp, maxHp]);

  // Win / lose events
  useEffect(() => {
    if (!gameRef.current || !monsterEvent) return;
    gameRef.current.events.emit('monster-event', monsterEvent);
  }, [monsterEvent]);

  return <div ref={divRef} />;
}
