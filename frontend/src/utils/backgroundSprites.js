import bg2Default from '../assets/backgrounds/hub/bg_hub_day.png';
import bg2Night    from '../assets/backgrounds/hub/bg_hub_night.png';
import bg2Sunset   from '../assets/backgrounds/hub/bg_hub_sunset.png';
import bgTest      from '../assets/backgrounds/hub/bg_hub_pixel.mp4';

import bgVillage1       from '../assets/backgrounds/village/bg_village.png';
import bgVillagePreview from '../assets/backgrounds/village/bg_village_preview.png';
import bgDuskPreview    from '../assets/backgrounds/village/bg_village_dusk_preview.png';
import bgNightPreview   from '../assets/backgrounds/village/bg_village_night_preview.png';

// 白天四層
import bgLayer1Day  from '../assets/backgrounds/village/bg_village_layer1.png';
import bgLayer2Day  from '../assets/backgrounds/village/bg_village_layer2.png';
import bgLayer3Day  from '../assets/backgrounds/village/bg_village_layer3.png';
import bgLayer4Day  from '../assets/backgrounds/village/bg_village_layer4.png';

// 黃昏四層
import bgLayer1Dusk from '../assets/backgrounds/village/bg_village_layer1_dusk.png';
import bgLayer2Dusk from '../assets/backgrounds/village/bg_village_layer2_dusk.png';
import bgLayer3Dusk from '../assets/backgrounds/village/bg_village_layer3_dusk.png';
import bgLayer4Dusk from '../assets/backgrounds/village/bg_village_layer4_dusk.png';

// 夜晚四層
import bgLayer1Night from '../assets/backgrounds/village/bg_village_layer1_night.png';
import bgLayer2Night from '../assets/backgrounds/village/bg_village_layer2_night.png';
import bgLayer3Night from '../assets/backgrounds/village/bg_village_layer3_night.png';
import bgLayer4Night from '../assets/backgrounds/village/bg_village_layer4_night.png';

export const HUB_BACKGROUNDS = {
  default: { src: bg2Default, name: '白天（預設）', preview: bg2Default },
  sunset:  { src: bg2Sunset,  name: '黃昏',         preview: bg2Sunset  },
  night:   { src: bg2Night,   name: '夜晚',         preview: bg2Night   },
  test:    { src: bgTest,     name: '測試背景',      preview: null, isVideo: true },
};

// src: HomeVillageScene 用的全景背景圖
// layer1–4: InfiniteVillageScene 視差四層
export const VILLAGE_BACKGROUNDS = {
  default: {
    src: bgVillage1,
    layer1: bgLayer1Day, layer2: bgLayer2Day, layer3: bgLayer3Day, layer4: bgLayer4Day,
    name: '白天（預設）', preview: bgVillagePreview,
  },
  dusk: {
    src: bgVillage1,
    layer1: bgLayer1Dusk, layer2: bgLayer2Dusk, layer3: bgLayer3Dusk, layer4: bgLayer4Dusk,
    name: '黃昏', preview: bgDuskPreview,
  },
  night: {
    src: bgVillage1,
    layer1: bgLayer1Night, layer2: bgLayer2Night, layer3: bgLayer3Night, layer4: bgLayer4Night,
    name: '夜晚', preview: bgNightPreview,
  },
};

export const LS_HUB_BG     = 'qbit_equip_bg_hub';     // legacy fallback key
export const LS_VILLAGE_BG = 'qbit_equip_bg_village';  // legacy fallback key

// key 加入帳號，避免不同帳號共用同一設定
export const lsHubBgKey     = (account) => `qbit_equip_bg_hub_${account || ''}`;
export const lsVillageBgKey = (account) => `qbit_equip_bg_village_${account || ''}`;

export const getHubBg     = (account) => HUB_BACKGROUNDS[localStorage.getItem(lsHubBgKey(account))     || localStorage.getItem(LS_HUB_BG)     || 'default'] || HUB_BACKGROUNDS.default;
export const getVillageBg = (account) => VILLAGE_BACKGROUNDS[localStorage.getItem(lsVillageBgKey(account)) || localStorage.getItem(LS_VILLAGE_BG) || 'default'] || VILLAGE_BACKGROUNDS.default;
