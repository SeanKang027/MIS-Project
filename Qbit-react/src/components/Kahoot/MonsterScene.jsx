import { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import monster1 from '../../assets/material_upload/monster1.png';
import monster2 from '../../assets/material_upload/monster2.png';
import monster3 from '../../assets/material_upload/monster3.png';
import monster4 from '../../assets/material_upload/monster4.png';
import monster5 from '../../assets/material_upload/monster5.png';

const MONSTER_IMGS = [monster1, monster2, monster3, monster4, monster5];

function MonsterScene({ monsterHp, maxHp, code }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);
  const refs = useRef({ monster: null, scene: null, prevHp: null, baseX: 0, baseY: 0 });
  // 用 code 第一個字元決定怪物，確保師生看到同一隻
  const monsterIndexRef = useRef(
    code ? code.charCodeAt(0) % 5 : Math.floor(Math.random() * 5)
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.offsetWidth || window.innerWidth;
    const h = container.offsetHeight || window.innerHeight * 0.57;
    const imgSrc = MONSTER_IMGS[monsterIndexRef.current] ?? monster1;

    class MonsterGameScene extends Phaser.Scene {
      preload() {
        this.load.image('monster', imgSrc);
      }

      create() {
        const cx = w / 2;
        const cy = h * 0.6;

        const monster = this.add.image(cx, cy, 'monster');
        const scale = (h * 0.72) / monster.height;
        monster.setScale(scale);

        refs.current.monster = monster;
        refs.current.scene = this;
        refs.current.prevHp = maxHp;
        refs.current.baseX = cx;
        refs.current.baseY = cy;

        // Idle float
        this.tweens.add({
          targets: monster,
          y: cy - 10,
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }

    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: container,
      transparent: true,
      width: w,
      height: h,
      scene: MonsterGameScene,
      audio: { noAudio: true },
      banner: false,
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      refs.current = { monster: null, scene: null, prevHp: null, baseX: 0, baseY: 0 };
    };
  }, [maxHp]);

  // 被打動畫
  useEffect(() => {
    const { monster, scene, prevHp, baseX, baseY } = refs.current;
    if (!monster || !scene || monsterHp === null) return;
    if (prevHp === null || monsterHp >= prevHp) {
      refs.current.prevHp = monsterHp;
      return;
    }
    refs.current.prevHp = monsterHp;

    scene.tweens.killTweensOf(monster);
    monster.setTint(0xff2222);

    scene.tweens.add({
      targets: monster,
      x: { from: baseX - 18, to: baseX + 18 },
      duration: 55,
      yoyo: true,
      repeat: 3,
      ease: 'Linear',
      onComplete: () => {
        monster.clearTint();
        monster.x = baseX;
        monster.y = baseY;
        // 恢復待機動畫
        scene.tweens.add({
          targets: monster,
          y: baseY - 10,
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      },
    });
  }, [monsterHp]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
    />
  );
}

export default MonsterScene;
