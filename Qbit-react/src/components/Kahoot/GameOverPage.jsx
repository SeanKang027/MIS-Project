import ExitVictory from '../../assets/Kahoot/exit.png';
import ExitDefeat  from '../../assets/Kahoot/exit2.png';
import VictoryImg from '../../assets/material_upload/victory.png';
import DefeatImg  from '../../assets/material_upload/defeat.png';
import No1Img from '../../assets/Kahoot/no1.png';
import No2Img from '../../assets/Kahoot/no2.png';
import No3Img from '../../assets/Kahoot/no3.png';
import MonsterScene from './MonsterScene';
import './GameOverPage.css';

const BAR_IMGS = [No1Img, No2Img, No3Img];

function GameOverPage({ win, leaderboard = [], monsterHp, maxHp, code, onBack }) {
  return (
    <div className="go-page">
      <img src={win ? ExitVictory : ExitDefeat} alt="bg" className="go-bg" />

      {onBack && (
        <button className="go-back-btn" onClick={onBack}>← BACK</button>
      )}

      {/* 左：怪物 */}
      <div className="go-left">
        <MonsterScene monsterHp={monsterHp} maxHp={maxHp} code={code} />
      </div>

      {/* 右：標題 + 排行 */}
      <div className="go-right">
        <img
          src={win ? VictoryImg : DefeatImg}
          alt={win ? 'victory' : 'defeat'}
          className="go-title"
        />

        <div className="go-leaderboard">
          {leaderboard.slice(0, 3).map((p, i) => (
            <div key={p.nickname} className="go-bar">
              <img src={BAR_IMGS[i]} alt={`rank${i + 1}`} className="go-bar-img" />
              <span className="go-bar-name">{p.nickname}</span>
              <span className="go-bar-score">{p.score} ⚔️</span>
            </div>
          ))}

          {leaderboard.slice(3).map((p, i) => (
            <div key={p.nickname} className="go-extra-row">
              <span className="go-extra-rank">{i + 4}</span>
              <span className="go-extra-name">{p.nickname}</span>
              <span className="go-extra-score">{p.score} ⚔️</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default GameOverPage;
