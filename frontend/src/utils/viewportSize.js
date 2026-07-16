// 遊戲視窗固定比例（16:9），計算實際像素尺寸
const RATIO = 16 / 9;

export function getViewportSize() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return {
    W: Math.floor(Math.min(vw, vh * RATIO)),
    H: Math.floor(Math.min(vh, vw / RATIO)),
  };
}
