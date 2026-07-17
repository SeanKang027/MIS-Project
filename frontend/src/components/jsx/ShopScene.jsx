import { useState, useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import { CHARACTER_SETS, lsCharKey, DEFAULT_CHAR } from '../../utils/characterSprites.js';
import { HUB_BACKGROUNDS, VILLAGE_BACKGROUNDS, lsHubBgKey, lsVillageBgKey, getHubBg } from '../../utils/backgroundSprites.js';

import { API_BASE } from '../../config.js';
const API = API_BASE;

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

// ── 免費物品（預設解鎖，不需金幣）─────────────────────────
// 格式：type:id
const FREE_ITEM_KEYS = new Set([
  'char:player1',
  'hub:default',
  'village:default',
  'color:#7aabcc',
  'color:#9b8fd4',
  'color:#5aaa7e',
]);

// ── 物品定價表 ─────────────────────────────────────────────
const ITEM_PRICES = {
  // Hub 背景
  'hub:night':   80,
  'hub:sunset':  80,
  // 村莊背景
  'village:dusk':  80,
  'village:night': 80,
  // 角色
  'char:player2_knight':      150,
  'char:player3_studentGirl': 150,
  'char:player4_studentBoy':  150,
  'char:player5_witch':       200,
  'char:player7_bunny':       200,
  'char:player9_bear':        200,
  'char:player8_fox':         200,
  'char:player6_delivery':    200,
  // 顏色
  'color:#cc6b62': 30,
  'color:#cc9155': 30,
  'color:#cc6aaa': 30,
  'color:#4a9e8e': 30,
  'color:#222222': 30,
  'color:#888888': 30,
  'color:#e8e8e8': 30,
};

const itemKey = (type, id) => `${type}:${id}`;
const itemPrice = (type, id) => ITEM_PRICES[itemKey(type, id)] ?? 0;
const isFree = (type, id) => FREE_ITEM_KEYS.has(itemKey(type, id));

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
      const img = this.add.image(W / 2, H, 'fs');
      const scale = (H * 0.7) / img.height;
      img.setScale(scale).setOrigin(0.5, 1);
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

/* ── 物品卡片 ─────────────────────────────────────────────── */
function ItemCard({ item, itemType, equipped, owned, coins, onEquip, onBuy, buying }) {
  const [hovered, setHovered] = useState(false);
  const price    = itemPrice(itemType, item.id);
  const canAfford = coins >= price;

  // 狀態：free/owned = 可裝備；locked = 需購買
  const accessible = isFree(itemType, item.id) || owned;

  const borderColor = equipped
    ? 'rgba(255,224,102,0.8)'
    : accessible
      ? 'rgba(255,255,255,0.2)'
      : 'rgba(255,255,255,0.1)';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 160, flexShrink: 0,
        background: equipped
          ? 'rgba(255,224,102,0.18)'
          : accessible && hovered
            ? 'rgba(255,255,255,0.12)'
            : accessible
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(0,0,0,0.3)',
        border: `2px solid ${borderColor}`,
        borderRadius: 12, overflow: 'hidden', transition: 'all 0.15s',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        backdropFilter: 'blur(6px)',
        opacity: accessible ? 1 : 0.85,
      }}
    >
      {/* 預覽圖 */}
      <div style={{
        width: '100%', height: 110,
        background: 'rgba(0,0,0,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', position: 'relative',
      }}>
        {item.isVideo
          ? <video src={item.src} autoPlay loop muted playsInline style={{
              width: '100%', height: '100%', objectFit: 'cover',
              filter: accessible ? 'none' : 'grayscale(0.7) brightness(0.5)',
            }} />
          : item.preview
            ? item.isChar
              ? <img src={item.preview} alt={item.name} style={{
                  width: 'auto', height: '100%', maxWidth: 'none',
                  objectFit: 'cover', objectPosition: 'top center',
                  imageRendering: 'pixelated',
                  filter: accessible ? 'none' : 'grayscale(0.7) brightness(0.5)',
                }} />
              : <img src={item.preview} alt={item.name} style={{
                  width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated',
                  filter: accessible ? 'none' : 'grayscale(0.7) brightness(0.5)',
                }} />
            : <span style={{ fontSize: 32, opacity: 0.3 }}>?</span>
        }
        {/* 未解鎖鎖頭遮罩 */}
        {!accessible && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.25)',
          }}>
            <span style={{ fontSize: 28 }}>🔒</span>
          </div>
        )}
      </div>

      {/* 名稱 + 按鈕 */}
      <div style={{ padding: '10px 12px 12px', width: '100%', textAlign: 'center', boxSizing: 'border-box' }}>
        <p style={{ margin: '0 0 8px', fontFamily: "'Cubic 11', monospace", fontSize: 12, color: '#fff', lineHeight: 1.4 }}>
          {item.name}
        </p>

        {accessible ? (
          /* 已擁有 → 裝備按鈕 */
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
        ) : (
          /* 未擁有 → 購買按鈕 */
          <button
            onClick={() => onBuy(item.id, itemType, price)}
            disabled={!canAfford || buying}
            style={{
              width: '100%', padding: '7px 0',
              fontFamily: "'Cubic 11', monospace", fontSize: 11, fontWeight: 'bold',
              background: buying
                ? 'rgba(255,255,255,0.1)'
                : canAfford
                  ? 'rgba(255,200,0,0.75)'
                  : 'rgba(255,255,255,0.08)',
              color: canAfford ? '#5a3000' : 'rgba(255,255,255,0.3)',
              border: canAfford ? '1.5px solid rgba(255,200,0,0.8)' : '1px solid rgba(255,255,255,0.15)',
              borderRadius: 7,
              cursor: canAfford && !buying ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s',
            }}
          >
            {buying ? '購買中…' : `🪙 ${price}`}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── 物品群組區塊 ──────────────────────────────────────────── */
function Section({ title, items, itemType, equippedId, coins, ownedItems, onEquip, onBuy, buyingId }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <p style={{ margin: '0 0 14px', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 }}>
        {title}
      </p>
      <div style={{ display: 'flex', flexWrap: 'nowrap', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
        {items.map(item => (
          <ItemCard
            key={item.id}
            item={item}
            itemType={itemType}
            equipped={equippedId === item.id}
            owned={ownedItems.includes(itemKey(itemType, item.id))}
            coins={coins}
            onEquip={onEquip}
            onBuy={onBuy}
            buying={buyingId === item.id}
          />
        ))}
      </div>
    </div>
  );
}

/* ── 主元件 ───────────────────────────────────────────────── */
export default function ShopScene({ isTeacher, onBack, account, coins = 0, ownedItems = [], onCoinsChange, onOwnItem }) {
  const [tab, setTab] = useState('bg');

  const [equippedHubBg,     setEquippedHubBg]     = useState(() => localStorage.getItem(lsHubBgKey(account))     || 'default');
  const [shopBgEntry,       setShopBgEntry]       = useState(() => getHubBg(account));
  const [equippedVillageBg, setEquippedVillageBg] = useState(() => localStorage.getItem(lsVillageBgKey(account)) || 'default');
  const [equippedChar,      setEquippedChar]      = useState(() => localStorage.getItem(lsCharKey(account))      || DEFAULT_CHAR);
  const [equippedColor,     setEquippedColor]     = useState(() => localStorage.getItem(LS_AVATAR_COLOR) || DEFAULT_AVATAR_COLOR);
  const [hoverColor,        setHoverColor]        = useState(null);

  const [buyingId,   setBuyingId]   = useState(null);    // 正在處理購買的物品 id
  const [buyMsg,     setBuyMsg]     = useState('');       // 購買結果訊息
  const [buyMsgType, setBuyMsgType] = useState('ok');     // 'ok' | 'err'

  // 顯示購買提示 2 秒
  const showBuyMsg = (msg, type = 'ok') => {
    setBuyMsg(msg); setBuyMsgType(type);
    setTimeout(() => setBuyMsg(''), 2000);
  };

  // ── 裝備 helpers ──────────────────────────────────────
  const equipHubBg = (id) => {
    setEquippedHubBg(id);
    localStorage.setItem(lsHubBgKey(account), id);
    setShopBgEntry(HUB_BACKGROUNDS[id] || HUB_BACKGROUNDS.default);
  };
  const equipVillageBg = (id) => { setEquippedVillageBg(id); localStorage.setItem(lsVillageBgKey(account), id); };
  const equipChar      = (id) => { setEquippedChar(id);      localStorage.setItem(lsCharKey(account), id); };
  const equipColor = (id) => { setEquippedColor(id); localStorage.setItem(LS_AVATAR_COLOR, id); };

  // ── 購買 helper ───────────────────────────────────────
  const handleBuy = (itemId, type, price) => {
    if (!account) return;
    setBuyingId(itemId);
    fetch(`${API}/api/shop/buy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account, itemId, itemType: type, cost: price }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          onCoinsChange?.(data.coins);
          onOwnItem?.(itemKey(type, itemId));
          showBuyMsg(`✓ 購買成功！`, 'ok');
        } else {
          showBuyMsg(data.message || '購買失敗', 'err');
        }
      })
      .catch(() => showBuyMsg('網路錯誤', 'err'))
      .finally(() => setBuyingId(null));
  };

  // ── 物品清單 ───────────────────────────────────────────
  const hubBgItems     = Object.entries(HUB_BACKGROUNDS).map(([id, v])     => ({ id, ...v }));
  const villageBgItems = Object.entries(VILLAGE_BACKGROUNDS).map(([id, v]) => ({ id, ...v }));
  const charItems      = Object.entries(CHARACTER_SETS).map(([id, v])      => ({ id, name: v.name, preview: v.preview, isChar: true }));

  // 教師端所有背景視同免費
  const teacherBgKeys = isTeacher
    ? [
        ...hubBgItems.map(i => itemKey('hub', i.id)),
        ...villageBgItems.map(i => itemKey('village', i.id)),
      ]
    : [];
  const effectiveOwnedItems = [...ownedItems, ...teacherBgKeys];

  const glassPanel = {
    background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)', border: '1.5px solid rgba(255,255,255,0.25)',
    borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {shopBgEntry.isVideo
        ? <video key={shopBgEntry.src} src={shopBgEntry.src} autoPlay loop muted playsInline
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} />
        : <img src={shopBgEntry.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', imageRendering: 'pixelated', zIndex: 0, transition: 'opacity 0.3s' }} />
      }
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

          <h1 style={{ margin: 0, fontFamily: "'Cubic 11', monospace", fontSize: 28, color: '#fff', textShadow: '0 2px 16px rgba(0,0,0,0.5)', letterSpacing: 4 }}>
            🏪 SHOP
          </h1>

          {/* 金幣餘額 */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,224,102,0.22)', border: '2px solid rgba(255,200,0,0.7)',
            borderRadius: 12, padding: '8px 20px',
          }}>
            <span style={{ fontSize: 22 }}>🪙</span>
            <span style={{ fontFamily: "'Cubic 11', monospace", fontSize: 20, fontWeight: 'bold', color: '#ffe066' }}>
              {coins.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 購買結果提示 */}
        {buyMsg && (
          <div style={{
            position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
            zIndex: 'var(--z-modal-top)', padding: '12px 32px',
            background: buyMsgType === 'ok' ? 'rgba(39,174,96,0.92)' : 'rgba(192,57,43,0.92)',
            border: `2px solid ${buyMsgType === 'ok' ? '#1aac6a' : '#96281b'}`,
            borderRadius: 12, color: '#fff',
            fontFamily: "'Cubic 11', monospace", fontSize: 14, fontWeight: 'bold',
            boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
          }}>
            {buyMsg}
          </div>
        )}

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
                <Section
                  title="大廳背景" items={hubBgItems} itemType="hub"
                  equippedId={equippedHubBg} coins={coins} ownedItems={effectiveOwnedItems}
                  onEquip={equipHubBg} onBuy={handleBuy} buyingId={buyingId}
                />
                <Section
                  title="村莊背景" items={villageBgItems} itemType="village"
                  equippedId={equippedVillageBg} coins={coins} ownedItems={effectiveOwnedItems}
                  onEquip={equipVillageBg} onBuy={handleBuy} buyingId={buyingId}
                />
              </>
            )}

            {tab === 'char' && !isTeacher && (
              <>
                <Section
                  title="角色" items={charItems} itemType="char"
                  equippedId={equippedChar} coins={coins} ownedItems={ownedItems}
                  onEquip={equipChar} onBuy={handleBuy} buyingId={buyingId}
                />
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

                  {/* 右：顏色色塊（含購買邏輯） */}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 16px', fontFamily: "'Cubic 11', monospace", fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 }}>
                      選擇顏色
                    </p>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      {AVATAR_COLORS.map(c => {
                        const colorKey  = itemKey('color', c.id);
                        const colorFree = FREE_ITEM_KEYS.has(colorKey);
                        const colorOwned = colorFree || ownedItems.includes(colorKey);
                        const colorPrice = ITEM_PRICES[colorKey] ?? 0;
                        const affordable = coins >= colorPrice;

                        return (
                          <div
                            key={c.id}
                            onClick={() => {
                              if (colorOwned) {
                                equipColor(c.id);
                              } else if (affordable) {
                                handleBuy(c.id, 'color', colorPrice);
                              }
                            }}
                            onMouseEnter={() => setHoverColor(c.id)}
                            onMouseLeave={() => setHoverColor(null)}
                            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                              cursor: colorOwned || affordable ? 'pointer' : 'not-allowed', opacity: colorOwned || affordable ? 1 : 0.5 }}
                          >
                            <div style={{
                              width: 60, height: 60, borderRadius: 12,
                              background: colorOwned ? c.id : 'rgba(0,0,0,0.4)',
                              border: equippedColor === c.id ? '3px solid #ffe066' : '3px solid rgba(255,255,255,0.2)',
                              boxShadow: equippedColor === c.id ? `0 0 14px ${c.id}` : 'none',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 20, transition: 'all 0.15s',
                              transform: hoverColor === c.id ? 'scale(1.12)' : 'scale(1)',
                              position: 'relative', overflow: 'hidden',
                            }}>
                              {/* 已裝備打勾 */}
                              {equippedColor === c.id && colorOwned && (
                                <span style={{ color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>✓</span>
                              )}
                              {/* 未擁有：顯示色塊底色 + 鎖 */}
                              {!colorOwned && (
                                <>
                                  <div style={{ position:'absolute', inset:0, background: c.id, opacity: 0.35 }} />
                                  <span style={{ position:'relative', zIndex:1, fontSize: 18 }}>🔒</span>
                                </>
                              )}
                            </div>
                            {/* 價格標籤 */}
                            {!colorOwned && (
                              <span style={{
                                fontFamily: 'monospace', fontSize: 11,
                                color: affordable ? '#ffe066' : 'rgba(255,255,255,0.3)',
                                fontWeight: 'bold',
                              }}>
                                🪙{colorPrice}
                              </span>
                            )}
                            {colorOwned && (
                              <span style={{ fontFamily: "'Cubic 11', monospace", fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>
                                {c.name}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

        {/* 提示 */}
        <p style={{ margin: '12px 0 0', textAlign: 'center', fontFamily: 'monospace', fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
          裝備後重新進入場景即可套用　｜　完成刷題可獲得 🪙 金幣
        </p>
      </div>
    </div>
  );
}
