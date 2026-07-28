import { useEffect, useRef, useState } from 'react';
import * as Phaser from 'phaser';
import { getViewportSize } from '../../utils/viewportSize';

import bgImg          from '../../assets/backgrounds/bg_dungeon.png';
import exitImg         from '../../assets/village_exit.png';
import KahootBg        from '../../assets/Kahoot/KahootBackground.png';
import redOpt          from '../../assets/Kahoot/RedOption.png';
import blueOpt         from '../../assets/Kahoot/BlueOption.png';
import yellowOpt       from '../../assets/Kahoot/YellowOption.png';
import greenOpt        from '../../assets/Kahoot/GreenOption.png';
import { getCharSprites } from '../../utils/characterSprites.js';
import './Kahoot/KahootAnswerPage.css';
import m1  from '../../assets/monster/monster1.png';
import m2  from '../../assets/monster/monster2.png';
import m3  from '../../assets/monster/monster3.png';
import m4  from '../../assets/monster/monster4.png';
import m5  from '../../assets/monster/monster5.png';
import m6  from '../../assets/monster/monster6.png';
import m7  from '../../assets/monster/monster7.png';
import m8  from '../../assets/monster/monster8.png';
import m9  from '../../assets/monster/monster9.png';
import m10 from '../../assets/monster/monster10.png';

const MONSTER_IMGS = [m1,m2,m3,m4,m5,m6,m7,m8,m9,m10];

// 每題固定怪物：根據 setId + questionIdx 決定，確保每題都不同
const getMonsterIdx = (setId, qIdx) => ((setId || 0) * 31 + qIdx * 7) % 10;

const BTN_CFG = [
  { img: redOpt,    color: '#c0392b', shadow: '#7b241c' },
  { img: blueOpt,   color: '#2980b9', shadow: '#1a5276' },
  { img: yellowOpt, color: '#d4a017', shadow: '#9a6005' },
  { img: greenOpt,  color: '#27ae60', shadow: '#1a6e3c' },
];

// ── 調整區 ────────────────────────────────────────────────
const PLAYER_SPEED  = 280;
const PLAYER_SCALE  = 1.5;
const BG_HEIGHT     = 353;
const PLAYER_GROUND = 0.75;   // player 高度（往上調小）
const MONSTER_GROUND = 0.83;  // 怪物高度（往下調大）
const PLAYER_START  = 250;
const MONSTER_START = 900;
const MONSTER_GAP   = 1100;  // 怪物間距寬一點
const PROXIMITY     = 160;
const MONSTER_SCALE = 0.50;
const BATTLE_COOLDOWN = 1000; // 答完後不立即觸發（ms）
// ─────────────────────────────────────────────────────────

import { API_BASE } from '../../config.js';
const API = API_BASE;

export default function DungeonScene({ dungeon, account, onBack, onComplete, onCoinsChange }) {
  const containerRef  = useRef(null);
  const gameRef       = useRef(null);
  const callbackRef   = useRef({});
  const actionsRef    = useRef({});
  const phaseRef      = useRef('loading');
  const pendingRef    = useRef([]);
  const cooldownRef   = useRef(false);

  const [questions,  setQuestions]  = useState([]);
  const [pending,    setPending]    = useState([]);
  const [phase,      setPhase]      = useState('loading');
  const [battle,     setBattle]     = useState(null);
  const [selected,   setSelected]   = useState(null);
  const [resultOk,   setResultOk]   = useState(false);
  const [showDamage, setShowDamage] = useState(false);
  const [monsterHp,  setMonsterHp]  = useState(100);
  const [starred,    setStarred]    = useState(new Set()); // 星號記錄的 qIdx 集合
  const [canContinue, setCanContinue] = useState(false);  // 是否顯示繼續按鈕
  const [coinNotifs,  setCoinNotifs]  = useState([]);     // 飄字 [{id, amount}]

  // playerImg 必須在 component 層級定義，JSX render 才能存取
  const playerImg = getCharSprites(account).frontStatic;

  const syncPhase   = (p) => { phaseRef.current = p;   setPhase(p);   };
  const syncPending = (p) => { pendingRef.current = p; setPending(p); };

  // ── 金幣飄字工具 ──────────────────────────────────────
  const showCoinNotif = (amount) => {
    const id = Date.now() + Math.random();
    setCoinNotifs(prev => [...prev, { id, amount }]);
    setTimeout(() => setCoinNotifs(prev => prev.filter(n => n.id !== id)), 2200);
  };

  const earnCoins = (amount) => {
    if (!account || amount <= 0) return;
    fetch(`${API}/api/coins/earn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account, amount }),
    })
      .then(r => r.json())
      .then(data => { if (data.success) onCoinsChange?.(data.coins); })
      .catch(() => {});
    showCoinNotif(amount);
  };

  // ── 拉題目 + 還原進度 ─────────────────────────────────
  useEffect(() => {
    if (!dungeon?.setId) { syncPhase('walking'); return; }

    Promise.all([
      fetch(`${API_BASE}/api/quiz/sets/${dungeon.setId}`).then(r => r.json()),
      account
        ? fetch(`${API_BASE}/api/dungeon-progress/${encodeURIComponent(account)}/${dungeon.id}`)
            .then(r => r.json()).catch(() => ({ completed: [] }))
        : Promise.resolve({ completed: [] }),
    ]).then(([quizData, progressData]) => {
      const qs        = quizData.questions ?? [];
      const completed = new Set(progressData.completed ?? []);
      setQuestions(qs);
      // 只保留未答對的題目
      const init = qs
        .map((_, i) => i)
        .filter(i => !completed.has(i))
        .map((qIdx, slot) => ({ slot, qIdx }));
      syncPending(init);
      syncPhase(init.length === 0 ? 'complete' : 'walking');
    }).catch(() => syncPhase('walking'));
  }, [dungeon?.setId, dungeon?.id, account]);

  // ── Phaser ─────────────────────────────────────────────
  useEffect(() => {
    const _ds = getCharSprites(account); // 每次 mount 重新讀
    // playerImg 已在 component 層級定義（JSX 使用）
    const rightStatic = _ds.rightStatic, rightMoving = _ds.rightMoving;
    const leftStatic  = _ds.leftStatic,  leftMoving  = _ds.leftMoving;
    const { W, H } = getViewportSize();
    const GY        = H * MONSTER_GROUND;
    const PY  = H * PLAYER_GROUND;
    const slotX = (slot) => MONSTER_START + slot * MONSTER_GAP;

    let lastDir = 'Right', stepTimer = 0, stepToggle = false;
    const sprites = new Map(); // slot → sprite
    let exitSp = null, nextSlot = 0;

    actionsRef.current = {
      runAway(slot) {
        const s = sprites.get(slot);
        if (!s?.scene) return;
        s.scene.tweens.killTweensOf(s);
        s.scene.tweens.add({
          targets: s, x: s.x + 700, alpha: 0, duration: 600, ease: 'Quad.easeIn',
          onComplete: () => { s.destroy(); sprites.delete(slot); },
        });
      },
      vanish(slot) {
        const s = sprites.get(slot);
        if (!s?.scene) return;
        s.scene.tweens.add({
          targets: s, alpha: 0, y: s.y - 30, duration: 400,
          onComplete: () => { s.destroy(); sprites.delete(slot); },
        });
      },
      addMonster(slot, qIdx) {
        const scene = callbackRef.current.scene;
        if (!scene || sprites.has(slot)) return;
        const mIdx = getMonsterIdx(dungeon?.setId, qIdx);
        const key  = `m${mIdx}`;
        const x    = slotX(slot);
        const sp   = scene.add.image(x, GY, key).setOrigin(0.5, 1).setDepth(5);
        sp.setScale(Math.min(MONSTER_SCALE, (H * MONSTER_SCALE) / sp.height));
        scene.tweens.add({ targets: sp, y: GY - 20, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        sprites.set(slot, sp);
        if (slot >= nextSlot) nextSlot = slot + 1;
      },
      addExit() {
        const scene = callbackRef.current.scene;
        if (!scene || exitSp) return;
        const x = slotX(nextSlot);
        exitSp = scene.add.image(x, GY, 'exitImg').setOrigin(0.5, 1).setDepth(5);
        exitSp.setScale((H * 0.55) / exitSp.height);
        scene.tweens.add({ targets: exitSp, y: GY - 20, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      },
    };

    function preload() {
      this.load.image('dungeon_bg', bgImg);
      this.load.image('exitImg',   exitImg);
      this.load.image('rStatic', rightStatic);
      this.load.image('rMoving', rightMoving);
      this.load.image('lStatic', leftStatic);
      this.load.image('lMoving', leftMoving);
      MONSTER_IMGS.forEach((src, i) => this.load.image(`m${i}`, src));
    }

    function create() {
      const bgScale = H / BG_HEIGHT;
      this.bgTile = this.add.tileSprite(0, 0, W, H, 'dungeon_bg')
        .setOrigin(0,0).setScrollFactor(0).setTileScale(bgScale, bgScale);
      this.physics.world.setBounds(0, -99999, 9999999, 999999);
      this.player = this.physics.add.sprite(PLAYER_START, PY - 20 + H * 0.11, 'rStatic');
      const normScale = (H * 0.22 * PLAYER_SCALE) / this.player.height;
      this.player.setScale(normScale).setOrigin(0.5, 1).setCollideWorldBounds(true).setDepth(10);
      this.cameras.main.setBounds(0, 0, 9999999 + W, H);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([37, 38, 39, 40]);
      callbackRef.current.scene = this;
      // 生成初始怪物
      pendingRef.current.forEach(({ slot, qIdx }) => actionsRef.current.addMonster(slot, qIdx));
      // 如果一開始就全部完成（且資料已載入），生成出口；避免 loading 中搶先生成
      if (pendingRef.current.length === 0 && phaseRef.current !== 'loading') actionsRef.current.addExit();
    }

    function update(_, delta) {
      const { player, cursors } = this;
      const locked = phaseRef.current === 'battle' || phaseRef.current === 'result';
      const bgScale = H / BG_HEIGHT;
      let vx = 0, dir = lastDir;
      if (!locked) {
        if (cursors.left.isDown)       { vx = -PLAYER_SPEED; dir = 'Left'; }
        else if (cursors.right.isDown) { vx =  PLAYER_SPEED; dir = 'Right'; }
      }
      lastDir = dir;
      player.setVelocity(vx, 0);
      const moving = vx !== 0;
      if (moving) {
        stepTimer += delta;
        if (stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
        const tex = dir === 'Left' ? (stepToggle ? 'lMoving' : 'lStatic') : (stepToggle ? 'rMoving' : 'rStatic');
        player.setTexture(tex);
      } else {
        player.setTexture(dir === 'Left' ? 'lStatic' : 'rStatic');
        stepTimer = 0;
      }
      this.bgTile.tilePositionX = this.cameras.main.scrollX / bgScale;
      if (locked) return;

      // 近身偵測怪物（橫向捲軸只比較 X 距離）
      let nearSlot = null, minD = PROXIMITY;
      sprites.forEach((sp, slot) => {
        const d = Math.abs(player.x - sp.x);
        if (d < minD) { minD = d; nearSlot = slot; }
      });
      if (nearSlot !== null) callbackRef.current.onNear?.(nearSlot);

      // 出口偵測
      if (exitSp) {
        const d = Math.abs(player.x - exitSp.x);
        if (d < PROXIMITY) callbackRef.current.onExit?.();
      }
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO, width: W, height: H,
      parent: containerRef.current,
      scale: { mode: Phaser.Scale.NONE, width: W, height: H },
      physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
      scene: { preload, create, update },
    });

    return () => { gameRef.current?.destroy(true); gameRef.current = null; };
  }, []);

  // ── Phaser → React callbacks ──────────────────────────
  useEffect(() => {
    callbackRef.current.onNear = (slot) => {
      if (phaseRef.current !== 'walking') return;
      if (cooldownRef.current) return;
      const entry = pendingRef.current.find(e => e.slot === slot);
      if (!entry) return;
      const mIdx = getMonsterIdx(dungeon?.setId, entry.qIdx);
      setBattle({ ...entry, monsterIdx: mIdx });
      setSelected(null);
      setShowDamage(false);
      setMonsterHp(100);
      syncPhase('battle');
    };
    callbackRef.current.onExit = () => {
      if (phaseRef.current === 'complete') return;
      syncPhase('complete');
      earnCoins(20); // +20 🪙 通關獎勵
      onComplete?.(dungeon);
    };
  }, [dungeon, onComplete]);

  // ── pending 變化時生成/補充怪物 ──────────────────────
  useEffect(() => {
    pending.forEach(({ slot, qIdx }) => actionsRef.current.addMonster?.(slot, qIdx));
    if (pending.length === 0 && phaseRef.current !== 'loading') {
      actionsRef.current.addExit?.();
    }
  }, [pending]);

  // ── 答題 ─────────────────────────────────────────────
  const handleAnswer = (optIdx) => {
    if (phase !== 'battle' || selected !== null || !battle) return;
    const q = questions[battle.qIdx];
    if (!q) return;
    const correct = optIdx === q.answer_index;
    setSelected(optIdx);
    setResultOk(correct);
    syncPhase('result');

    if (correct) {
      setShowDamage(true);
      setMonsterHp(0);
      setTimeout(() => setShowDamage(false), 1800);
      earnCoins(5); // +5 🪙 每題答對
      if (account) {
        fetch(`${API}/api/dungeon-progress`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentAccount: account, dungeonId: dungeon.id, questionIdx: battle.qIdx }),
        });
      }
    } else if (account && q) {
      // 記錄錯題
      fetch(`${API}/api/wrong-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentAccount: account,
          setId:         dungeon.setId,
          questionIdx:   battle.qIdx,
          questionText:  q.question,
          options:       q.options,
          correctIdx:    q.answer_index,
          studentIdx:    optIdx,
          explanation:   q.explanation ?? '',
        }),
      }).catch(() => {});
    }

    // 答題後顯示「繼續」按鈕，不自動關閉
    setTimeout(() => setCanContinue(true), 600);
  };

  // ── 按下繼續按鈕後才關閉戰鬥畫面 ────────────────────
  const handleContinue = () => {
    setCanContinue(false);
    if (resultOk) {
      actionsRef.current.vanish(battle.slot);
      const newP = pendingRef.current.filter(e => e.slot !== battle.slot);
      syncPending(newP);
    } else {
      actionsRef.current.runAway(battle.slot);
      const cur     = pendingRef.current.filter(e => e.slot !== battle.slot);
      // battle.slot 的精靈仍在跑逃跑動畫，新 slot 必須比它大才不會被 sprites.has() 擋住
      const maxSlot = Math.max(battle.slot, cur.reduce((m, e) => Math.max(m, e.slot), -1));
      syncPending([...cur, { slot: maxSlot + 1, qIdx: battle.qIdx }]);
    }
    setBattle(null);
    setSelected(null);
    setMonsterHp(100);
    syncPhase('walking');
    cooldownRef.current = true;
    setTimeout(() => { cooldownRef.current = false; }, BATTLE_COOLDOWN);
  };

  const q = battle ? questions[battle.qIdx] : null;
  const battleMonsterSrc = battle ? MONSTER_IMGS[battle.monsterIdx] : null;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>

      {/* Phaser canvas */}
      <div ref={containerRef} className="phaser-fill" style={{ width: '100%', height: '100%' }} />

      {/* 金幣飄字通知 */}
      {coinNotifs.map(n => (
        <div key={n.id} style={{
          position: 'absolute', top: '12%', right: '6%', zIndex: 400,
          fontFamily: "'Cubic 11', monospace", fontSize: 22, fontWeight: 'bold',
          color: '#ffe066', textShadow: '0 2px 8px rgba(0,0,0,0.7)',
          animation: 'coinFloat 2.2s ease-out forwards',
          pointerEvents: 'none',
        }}>
          +{n.amount} 🪙
        </div>
      ))}

      {/* EXIT 按鈕 */}
      <button onClick={onBack} style={{
        position: 'absolute', top: 20, left: 20, zIndex: 300,
        background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
        border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
        padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
        fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
        cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
      }}>← EXIT</button>

      {/* 進度（不在答題時才顯示） */}
      {questions.length > 0 && phase !== 'battle' && phase !== 'result' && (
        <div style={{
          position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
          zIndex: 300, background: 'rgba(0,0,0,0.55)', borderRadius: 8,
          padding: '6px 20px', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: '#fff',
        }}>
          ⚔ {questions.length - pending.length} / {questions.length}
        </div>
      )}

      {/* ── 戰鬥畫面（Kahoot 同款版面）── */}
      {(phase === 'battle' || phase === 'result') && q && (
        <div className="kahoot-page" style={{ position: 'absolute', inset: 0, zIndex: 200 }}>

          {/* 上半：Kahoot 背景 + 學生左 + 怪物右 */}
          <div className="kahoot-top">
            <img src={KahootBg} className="kahoot-bg" alt="" />


            {/* HP 條 */}
            <div className="kahoot-hp-bar">
              <div className="kahoot-hp-track">
                <div className="kahoot-hp-fill" style={{ width: `${monsterHp}%` }} />
              </div>
              <span className="kahoot-hp-text">{monsterHp}%</span>
            </div>

            {/* 學生（左側） */}
            <div style={{
              position: 'absolute', bottom: '8%', left: '10%',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            }}>
              <img src={playerImg} alt="player" style={{
                height: 160, imageRendering: 'pixelated',
                animation: 'playerBob 1.2s ease-in-out infinite',
              }} />
              <span style={{ fontFamily: 'monospace', color: '#a0d8ff', fontSize: 13, fontWeight: 'bold', textShadow: '0 1px 4px #000' }}>
                {account || '冒險者'}
              </span>
            </div>

            {/* 怪物（右側） */}
            <div style={{
              position: 'absolute', bottom: '5%', right: '12%',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
            }}>
              <div style={{ position: 'relative' }}>
                <img src={battleMonsterSrc} alt="monster" style={{
                  height: 200, imageRendering: 'pixelated',
                  animation: phase === 'result' && resultOk
                    ? 'monsterHitAnim 0.35s ease 2'
                    : 'monsterFloat 1.4s ease-in-out infinite',
                }} />
                {/* 傷害飄字 */}
                {showDamage && (
                  <div className="kahoot-damage-float" key={Date.now()}>-💥</div>
                )}
              </div>
            </div>

            {/* 結果 overlay（對錯 + 解析） */}
            {phase === 'result' && (
              <div className="kahoot-result-overlay" style={{ flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                <div className="kahoot-result-bottom" style={{ position: 'static', width: '70%', transform: 'none' }}>
                  <p className={`kahoot-personal-result ${resultOk ? 'is-correct' : 'is-wrong'}`}>
                    {resultOk ? '✓ 答對了！怪物被擊敗！' : '✗ 答錯了！怪物逃跑，前方會再遇到它...'}
                  </p>
                  {q.explanation && (
                    <p className="kahoot-explanation">{q.explanation}</p>
                  )}
                </div>
                {canContinue && (
                  <button onClick={handleContinue} style={{
                    marginTop: 8, padding: '10px 40px',
                    fontFamily: "'Cubic 11', monospace", fontSize: 16, fontWeight: 'bold',
                    background: resultOk ? '#27ae60' : '#8e44ad',
                    color: '#fff', border: '3px solid rgba(255,255,255,0.7)',
                    borderRadius: 8, cursor: 'pointer',
                    boxShadow: resultOk ? '0 4px 0 #1a6e3c' : '0 4px 0 #6c3483',
                  }}>
                    繼續前進 →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 下半：黑色區 — 題目 + 4 個按鈕 */}
          <div className="kahoot-bottom">
            <p className="kahoot-question-text" style={{ marginTop: 35 }}>{q.question}</p>
            {battle && (
              <button
                onClick={() => setStarred(prev => {
                  const next = new Set(prev);
                  next.has(battle.qIdx) ? next.delete(battle.qIdx) : next.add(battle.qIdx);
                  return next;
                })}
                style={{
                  marginTop: 10,
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '5px 16px',
                  background: starred.has(battle.qIdx) ? 'rgba(255,200,0,0.15)' : 'rgba(255,255,255,0.06)',
                  border: `2px solid ${starred.has(battle.qIdx) ? '#ffc800' : 'rgba(255,255,255,0.2)'}`,
                  borderRadius: 20, cursor: 'pointer',
                  color: starred.has(battle.qIdx) ? '#ffc800' : 'rgba(255,255,255,0.4)',
                  fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace',
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ fontSize: 16 }}>{starred.has(battle.qIdx) ? '★' : '☆'}</span>
                {starred.has(battle.qIdx) ? '已加入筆記' : '加入筆記'}
              </button>
            )}
            <div className="kahoot-row" style={{ marginTop: -40 }}>
              {BTN_CFG.map(({ img }, idx) => {
                let cls = 'kahoot-option';
                if (phase === 'result') {
                  if (idx === q.answer_index)   cls += ' correct';
                  else if (idx === selected)     cls += ' wrong';
                  else                           cls += ' dimmed';
                } else if (selected === idx) {
                  cls += ' selected';
                }
                return (
                  <button key={idx} className={cls}
                    onClick={() => handleAnswer(idx)}
                    disabled={phase === 'result'}
                  >
                    <img src={img} className="kahoot-option-img" alt="" />
                    <span className="kahoot-option-text">{q.options?.[idx]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 完成畫面 */}
      {phase === 'complete' && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 400,
          background: 'rgba(0,0,0,0.82)', display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20,
        }}>
          <p style={{ fontFamily: "'Cubic 11', monospace", fontSize: 36, color: '#ffe066', margin: 0 }}>🏆 DUNGEON CLEAR!</p>
          <p style={{ fontFamily: 'monospace', color: '#ccc', fontSize: 16, margin: 0 }}>
            {account} 已完成「{dungeon?.name}」
          </p>
          <button onClick={onBack} style={{
            padding: '12px 36px', fontSize: 16, fontWeight: 'bold',
            fontFamily: "'Cubic 11', monospace",
            background: '#27ae60', color: '#fff',
            border: '3px solid #fff', borderRadius: 8,
            cursor: 'pointer', boxShadow: '0 5px 0 #1a6e3c',
          }}>返回村莊</button>
        </div>
      )}

      {/* CSS 動畫 */}
      <style>{`
        @keyframes playerBob {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes monsterFloat {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-15px); }
        }
        @keyframes monsterHitAnim {
          0%,100% { transform: translateX(0); filter: none; }
          25%      { transform: translateX(-14px); filter: brightness(3) saturate(0); }
          75%      { transform: translateX(14px);  filter: brightness(3) saturate(0); }
        }
        @keyframes coinFloat {
          0%   { opacity: 1; transform: translateY(0) scale(1); }
          60%  { opacity: 1; transform: translateY(-60px) scale(1.1); }
          100% { opacity: 0; transform: translateY(-100px) scale(0.9); }
        }
      `}</style>
    </div>
  );
}
