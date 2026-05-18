import bg2Default from '../assets/backgrounds/background2.jpg';
import bg2Night    from '../assets/backgrounds/background2_night.png';
import bg2Sunset   from '../assets/backgrounds/background2_sunset.png';
import bgVillage1  from '../assets/backgrounds/backgroundVillage1.png';
// eslint-disable-next-line import/no-unresolved
import bgVillage1Night from "../assets/backgrounds/backgroundVillage1_night'.png";

export const HUB_BACKGROUNDS = {
  default: { src: bg2Default,  name: '白天（預設）', preview: bg2Default },
  night:   { src: bg2Night,    name: '夜晚',         preview: bg2Night   },
  sunset:  { src: bg2Sunset,   name: '黃昏',         preview: bg2Sunset  },
};

export const VILLAGE_BACKGROUNDS = {
  default: { src: bgVillage1,      name: '白天（預設）', preview: bgVillage1      },
  night:   { src: bgVillage1Night, name: '夜晚',         preview: bgVillage1Night },
};

export const LS_HUB_BG     = 'qbit_equip_bg_hub';
export const LS_VILLAGE_BG = 'qbit_equip_bg_village';

export const getHubBg     = () => HUB_BACKGROUNDS[localStorage.getItem(LS_HUB_BG)     || 'default'] || HUB_BACKGROUNDS.default;
export const getVillageBg = () => VILLAGE_BACKGROUNDS[localStorage.getItem(LS_VILLAGE_BG) || 'default'] || VILLAGE_BACKGROUNDS.default;
