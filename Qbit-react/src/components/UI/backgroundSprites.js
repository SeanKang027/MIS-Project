import bg2Default from '../../assets/tsaichi/backgrounds/background2.jpg';
import bg2Night    from '../../assets/tsaichi/backgrounds/background2_night.png';
import bg2Sunset   from '../../assets/tsaichi/backgrounds/background2_sunset.png';
import bgVillage1  from '../../assets/tsaichi/backgrounds/backgroundVillage1.png';
// eslint-disable-next-line import/no-unresolved
import bgVillage1Night from "../../assets/tsaichi/backgrounds/backgroundVillage1_night'.png";

export const HUB_BACKGROUNDS = {
  default: { src: bg2Default,  name: '白天（預設）', preview: bg2Default },
  night:   { src: bg2Night,    name: '夜晚',         preview: bg2Night   },
  sunset:  { src: bg2Sunset,   name: '黃昏',         preview: bg2Sunset  },
};

export const VILLAGE_BACKGROUNDS = {
  default: { src: bgVillage1,      name: '白天（預設）', preview: bgVillage1      },
  night:   { src: bgVillage1Night, name: '夜晚',         preview: bgVillage1Night },
};

// key 加入帳號，避免不同帳號共用同一設定
export const lsHubBgKey     = (account) => `qbit_equip_bg_hub_${account || ''}`;
export const lsVillageBgKey = (account) => `qbit_equip_bg_village_${account || ''}`;

export const getHubBg     = (account) => HUB_BACKGROUNDS[localStorage.getItem(lsHubBgKey(account))     || 'default'] || HUB_BACKGROUNDS.default;
export const getVillageBg = (account) => VILLAGE_BACKGROUNDS[localStorage.getItem(lsVillageBgKey(account)) || 'default'] || VILLAGE_BACKGROUNDS.default;
