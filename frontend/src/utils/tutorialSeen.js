import { API_BASE } from '../config.js';

// 新手教學「看過了」狀態，綁在帳號存於後端，不受瀏覽器/裝置/伺服器重開影響
export async function checkTutorialSeen(account, key) {
  if (!account) return true; // 沒有帳號時視為已看過，避免閃現教學視窗
  try {
    const res  = await fetch(`${API_BASE}/api/tutorial-status?account=${encodeURIComponent(account)}&key=${encodeURIComponent(key)}`);
    const data = await res.json();
    return data.success ? !!data.seen : true;
  } catch {
    return true; // 網路異常時不強行彈出教學
  }
}

export function markTutorialSeen(account, key) {
  if (!account) return;
  fetch(`${API_BASE}/api/tutorial-seen`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ account, key }),
  }).catch(() => {});
}
