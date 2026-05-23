import { useState, useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import { CHARACTER_SETS, lsCharKey, DEFAULT_CHAR } from './characterSprites.js';
import { HUB_BACKGROUNDS, VILLAGE_BACKGROUNDS, lsHubBgKey, lsVillageBgKey, getHubBg } from './backgroundSprites.js';

export const LS_AVATAR_COLOR = 'qbit_equip_avatar_color';
export const DEFAULT_AVATAR_COLOR = '#4a90d9';
const AVATAR_COLORS = [
  { id: '#7aabcc', name: '海洋藍' },
  { id: '#9b8fd4', name: '薰衣紫' },
  { id: '#5aaa7e', name: '森林綠' },
  { id: '#cc6b62', name: '磚瓦紅' },
  { id: '#cc9155', name: '暖陽橘' },
  { id: '#cc6aaa', name: '玫瑰粉' },
  { id: '#4a9e8e', name: '深海青' },
  { id: '#222222', name: '黑色' },
  { id: '#888888', name: '灰色' },
  { id: '#e8e8e8', name: '白色' },
];

/* ── 角色走路預覽（小型 Phaser）─────────────────────────── */
function CharacterPreview({ charId }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);

  useEffect(() => {
    const sprites = CHARACTER_SETS[charId] || CHARACTER_SETS.player1;
    const W = containerRef.current?.parentElement?.offsetWidth || 600;
    const H = 200;
    let lastDir = 'f', stepTimer = 0, stepToggle = false;

    function preload() {
      this.load.image('fs', sprites.frontStatic);
      this.load.image('fm', sprites.frontMoving);
      this.load.image('ls', sprites.leftStatic);
      this.load.image('lm', sprites.leftMoving);
      this.load.image('rs', sprites.rightStatic);
      this.load.image('rm', sprites.rightMoving);
    }

    const SPEED = 180;

    function create() {
      const img = this.add.image(W / 2, H / 2, 'fs');
      const scale = (H * 0.7) / img.height;
      img.setScale(scale);
      this.char = img;
      this.halfW = img.displayWidth / 2;
      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.addCapture([37, 39]);
    }

    function update(_, delta) {
      const { cursors, char } = this;
      let dir = lastDir, moving = false;
      const dt = delta / 1000;

      if (cursors.left.isDown) {
        dir = 'l'; moving = true;
        char.x = Math.max(this.halfW, char.x - SPEED * dt);
      } else if (cursors.right.isDown) {
        dir = 'r'; moving = true;
        char.x = Math.min(W - this.halfW, char.x + SPEED * dt);
      }

      lastDir = dir;
      if (moving) {
        stepTimer += delta;
        if (stepTimer > 140) { stepToggle = !stepToggle; stepTimer = 0; }
        char.setTexture(stepToggle ? `${dir}m` : `${dir}s`);
      } else {
        char.setTexture(`${dir}s`);
        stepTimer = 0;
      }
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO, width: W, height: H,
      parent: containerRef.current,
      transparent: true,
      scale: { mode: Phaser.Scale.NONE, width: W, height: H },
      banner: false,
      scene: { preload, create, update },
    });

    return () => { gameRef.current?.destroy(true); gameRef.current = null; };
  }, [charId]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      padding: '20px 0 8px', width: '100%',
    }}>
      <div style={{
        width: '100%', background: 'rgba(255,255,255,0.06)',
        border: '1.5px solid rgba(255,255,255,0.15)',
        borderRadius: 12, overflow: 'hidden',
      }}>
        <div ref={containerRef} style={{ width: '100%' }} />
      </div>
      <p style={{ margin: 0, fontFamily: 'monospace', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
        ← → 鍵盤預覽走動
      </p>
    </div>
  );
}

function ItemCard({ item, equipped, onEquip }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 160, flexShrink: 0,
        background: equipped ? 'rgba(255,224,102,0.18)' : hovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
        border: equipped ? '2px solid rgba(255,224,102,0.8)' : '2px solid rgba(255,255,255,0.2)',
        borderRadius: 12, overflow: 'hidden', transition: 'all 0.15s',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div style={{ width: '100%', height: 110, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
        {item.preview
          ? item.isChar
            ? <img src={item.preview} alt={item.name} style={{
                width: 'auto', height: '100%', maxWidth: 'none',
                objectFit: 'cover', objectPosition: 'top center',
                imageRendering: 'pixelated',
              }} />
            : <img src={item.preview} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }} />
          : <span style={{ fontSize: 32, opacity: 0.3 }}>?</span>
        }
      </div>
      <div style={{ padding: '10px 12px 12px', width: '100%', textAlign: 'center', boxSizing: 'border-box' }}>
        <p style={{ margin: '0 0 8px', fontFamily: "'Cubic 11', monospace", fontSize: 12, color: '#fff', lineHeight: 1.4 }}>{item.name}</p>
        <button
          onClick={() => onEquip(item.id)}
          style={{
            width: '100%', padding: '7px 0',
            fontFamily: "'Cubic 11', monospace", fontSize: 11, fontWeight: 'bold',
            background: equipped ? 'rgba(255,224,102,0.85)' : 'rgba(255,255,255,0.18)',
            color: equipped ? '#1a1a2e' : '#fff',
            border: equipped ? 'none' : '1px solid rgba(255,255,255,0.3)',
            borderRadius: 7, cursor: 'pointer', transition: 'background 0.15s',
          }}
        >
          {equipped ? '✓ 已裝備' : '裝備'}
        </button>
      </div>
    </div>
  );
}

function Section({ title, items, equippedId, onEquip }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <p style={{ margin: '0 0 14px', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 }}>{title}</p>
      <div style={{ display: 'flex', flexWrap: 'nowrap', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
        {items.map(item => (
          <ItemCard key={item.id} item={item} equipped={equippedId === item.id} onEquip={onEquip} />
        ))}
      </div>
    </div>
  );
}

export default function ShopScene({ isTeacher, onBack, account }) {
  const [tab, setTab] = useState('bg');

  const [equippedHubBg,     setEquippedHubBg]     = useState(() => localStorage.getItem(lsHubBgKey(account)) || 'default');
  const [shopBg,            setShopBg]            = useState(() => getHubBg(account).src);
  const [equippedVillageBg, setEquippedVillageBg] = useState(() => localStorage.getItem(lsVillageBgKey(account)) || 'default');
  const [equippedChar,      setEquippedChar]      = useState(() => localStorage.getItem(lsCharKey(account))         || DEFAULT_CHAR);
  const [equippedColor,     setEquippedColor]     = useState(() => localStorage.getItem(LS_AVATAR_COLOR) || DEFAULT_AVATAR_COLOR);
  const [hoverColor,        setHoverColor]        = useState(null);

  const equipHubBg = (id) => {
    setEquippedHubBg(id);
    localStorage.setItem(lsHubBgKey(account), id);
    setShopBg(HUB_BACKGROUNDS[id]?.src || HUB_BACKGROUNDS.default.src);
  };
  const equipVillageBg = (id) => { setEquippedVillageBg(id); localStorage.setItem(lsVillageBgKey(account), id); };
  const equipChar  = (id) => { setEquippedChar(id);  localStorage.setItem(lsCharKey(account),         id); };
  const equipColor = (id) => { setEquippedColor(id); localStorage.setItem(LS_AVATAR_COLOR, id); };

  const hubBgItems     = Object.entries(HUB_BACKGROUNDS).map(([id, v])     => ({ id, ...v }));
  const villageBgItems = Object.entries(VILLAGE_BACKGROUNDS).map(([id, v]) => ({ id, ...v }));
  const charItems      = Object.entries(CHARACTER_SETS).map(([id, v])      => ({ id, name: v.name, preview: v.preview, isChar: true }));

  const glassPanel = {
    background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)', border: '1.5px solid rgba(255,255,255,0.25)',
    borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <img src={shopBg} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', imageRendering: 'pixelated', zIndex: 0, transition: 'opacity 0.3s' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,30,0.52)', zIndex: 1 }} />

      <div style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '28px 40px', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <button onClick={onBack} style={{
            padding: '10px 20px', fontFamily: "'Cubic 11', monospace", fontSize: 13, fontWeight: 'bold',
            color: '#1a1a2e', cursor: 'pointer', border: '2px solid rgba(255,255,255,0.85)',
            background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)', borderRadius: 10,
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          }}>← BACK</button>
          <h1 style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 28, color: '#fff', textShadow: '0 2px 16px rgba(0,0,0,0.5)', letterSpacing: 4 }}>🏪 SHOP</h1>
          <div style={{ width: 90 }} />
        </div>

        {/* 主面板 */}
        <div style={{ ...glassPanel, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.15)', padding: '0 6px' }}>
            {[
              { key: 'bg',    label: '🌄  背景' },
              ...(!isTeacher ? [{ key: 'char', label: '🧑  角色' }] : []),
              { key: 'color', label: '🎨  顏色' },
            ].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding: '14px 28px', border: 'none', background: 'transparent',
                fontFamily: "'Cubic 11', monospace", fontSize: 13, fontWeight: 'bold',
                cursor: 'pointer', transition: 'all 0.15s',
                color: tab === t.key ? '#ffe066' : 'rgba(255,255,255,0.45)',
                borderBottom: tab === t.key ? '3px solid #ffe066' : '3px solid transparent',
                marginBottom: -1,
              }}>{t.label}</button>
            ))}
          </div>

          {/* 卡片區 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '28px 28px' }}>
            {tab === 'bg' && (
              <>
                <Section title="大廳背景" items={hubBgItems}     equippedId={equippedHubBg}     onEquip={equipHubBg} />
                <Section title="村莊背景" items={villageBgItems} equippedId={equippedVillageBg} onEquip={equipVillageBg} />
              </>
            )}
            {tab === 'char' && !isTeacher && (
              <>
                <Section title="角色" items={charItems} equippedId={equippedChar} onEquip={equipChar} />
                <CharacterPreview key={equippedChar} charId={equippedChar} />
              </>
            )}

            {tab === 'color' && (() => {
              const charPreviewSrc = CHARACTER_SETS[equippedChar]?.preview || CHARACTER_SETS.player1.preview;
              const displayColor = hoverColor || equippedColor;
              return (
                <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start', flexWrap: 'wrap' }}>

                  {/* 左：大頭貼預覽 */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, minWidth: 140 }}>
                    <p style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 12, color: 'rgba(255,255,255,0.45)', letterSpacing: 2 }}>預覽</p>
                    <div style={{
                      width: 110, height: 110, borderRadius: 20,
                      background: displayColor,
                      border: '3px solid rgba(255,255,255,0.6)',
                      boxShadow: `0 0 28px ${displayColor}88`,
                      overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.2s, box-shadow 0.2s',
                    }}>
                      <img
                        src={charPreviewSrc}
                        alt="avatar"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', imageRendering: 'pixelated' }}
                      />
                    </div>
                    <span style={{ fontFamily: "'Cubic 11', monospace", fontSize: 12, color: '#fff', opacity: 0.7 }}>
                      {AVATAR_COLORS.find(c => c.id === displayColor)?.name || '自訂'}
                    </span>
                  </div>

                  {/* 右：7 個顏色色塊 */}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 16px', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 }}>
                      選擇顏色
                    </p>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      {AVATAR_COLORS.map(c => (
                        <div
                          key={c.id}
                          onClick={() => equipColor(c.id)}
                          onMouseEnter={() => setHoverColor(c.id)}
                          onMouseLeave={() => setHoverColor(null)}
                          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer' }}
                        >
                          <div style={{
                            width: 60, height: 60, borderRadius: 12,
                            background: c.id,
                            border: equippedColor === c.id ? '3px solid #ffe066' : '3px solid rgba(255,255,255,0.2)',
                            boxShadow: equippedColor === c.id ? `0 0 14px ${c.id}` : 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 22, transition: 'all 0.15s',
                            transform: hoverColor === c.id ? 'scale(1.12)' : 'scale(1)',
                          }}>
                            {equippedColor === c.id && <span style={{ color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>✓</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* 提示 */}
        <p style={{ margin: '12px 0 0', textAlign: 'center', fontFamily: 'monospace', fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
          裝備後重新進入場景即可套用
        </p>
      </div>
    </div>
  );
}
