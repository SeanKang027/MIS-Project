import bg2Default from '../assets/backgrounds/bg_hub_day.png';
import bg2Night    from '../assets/backgrounds/bg_hub_night.png';
import bg2Sunset   from '../assets/backgrounds/bg_hub_sunset.png';
import bgVillage1  from '../assets/backgrounds/bg_village_map_day.png';
import bgLayer1Day  from '../assets/backgrounds/bg_village_layer1.png';
import bgLayer1Dusk from '../assets/backgrounds/bg_village_layer1_dusk.png';
import bgTest      from '../assets/backgrounds/bg_hub_pixel.mp4';

export const HUB_BACKGROUNDS = {
  default: { src: bg2Default, name: '白天（預設）', preview: bg2Default },
  night:   { src: bg2Night,   name: '夜晚',         preview: bg2Night   },
  sunset:  { src: bg2Sunset,  name: '黃昏',         preview: bg2Sunset  },
  test:    { src: bgTest,     name: '測試背景',      preview: null, isVideo: true },
};

// src: HomeVillageScene 用的全景背景圖
// layer1: InfiniteVillageScene 視差最遠層（天空）
export const VILLAGE_BACKGROUNDS = {
  default: { src: bgVillage1, layer1: bgLayer1Day,  name: '白天（預設）', preview: bgVillage1   },
  dusk:    { src: bgVillage1, layer1: bgLayer1Dusk, name: '黃昏',         preview: bgLayer1Dusk },
};

export const LS_HUB_BG     = 'qbit_equip_bg_hub';     // legacy fallback key
export const LS_VILLAGE_BG = 'qbit_equip_bg_village';  // legacy fallback key

// key 加入帳號，避免不同帳號共用同一設定
export const lsHubBgKey     = (account) => `qbit_equip_bg_hub_${account || ''}`;
export const lsVillageBgKey = (account) => `qbit_equip_bg_village_${account || ''}`;

export const getHubBg     = (account) => HUB_BACKGROUNDS[localStorage.getItem(lsHubBgKey(account))     || localStorage.getItem(LS_HUB_BG)     || 'default'] || HUB_BACKGROUNDS.default;
export const getVillageBg = (account) => VILLAGE_BACKGROUNDS[localStorage.getItem(lsVillageBgKey(account)) || localStorage.getItem(LS_VILLAGE_BG) || 'default'] || VILLAGE_BACKGROUNDS.default;
