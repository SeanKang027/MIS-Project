import ExitVictory from '../../../assets/Kahoot/exit.png';
import ExitDefeat  from '../../../assets/Kahoot/exit2.png';
import VictoryImg from '../../../assets/victory.png';
import DefeatImg  from '../../../assets/defeat.png';
import No1Img from '../../../assets/Kahoot/no1.png';
import No2Img from '../../../assets/Kahoot/no2.png';
import No3Img from '../../../assets/Kahoot/no3.png';
import MonsterScene from './MonsterScene';
import './GameOverPage.css';

const BAR_IMGS = [No1Img, No2Img, No3Img];

function GameOverPage({ win, leaderboard = [], monsterHp, maxHp, code, onBack, earnedCoins = 0, myNickname = '' }) {
  const myRank = myNickname ? leaderboard.findIndex(p => p.nickname === myNickname) : -1;
  const rankLabel = myRank === 0 ? '👑 第1名' : myRank === 1 ? '🥈 第2名' : myRank === 2 ? '🥉 第3名' : myRank >= 3 ? `第${myRank + 1}名` : '';

  return (
    <div className="go-page">
      <img src={win ? ExitVictory : ExitDefeat} alt="bg" className="go-bg" />

      {/* 本場金幣結算 */}
      {earnedCoins > 0 && (
        <div style={{
          position: 'absolute', top: 16, right: 20, zIndex: 300,
          background: 'rgba(255,224,60,0.92)', border: '2.5px solid #c89000',
          borderRadius: 14, padding: '10px 22px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          boxShadow: '0 4px 18px rgba(0,0,0,0.3)',
        }}>
          {rankLabel && (
            <span style={{ fontFamily: "'Cubic 11', monospace", fontSize: 13, color: '#7a4f00', fontWeight: 'bold' }}>
              {rankLabel}
            </span>
          )}
          <span style={{ fontFamily: "'Cubic 11', monospace", fontSize: 22, fontWeight: 'bold', color: '#7a4f00' }}>
            +{earnedCoins} 🪙
          </span>
          <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#9a6000' }}>本場獲得</span>
        </div>
      )}

      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute', top: 20, left: 20, zIndex: 300,
            background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.85)', borderRadius: 10,
            padding: '10px 20px', fontFamily: "'Cubic 11', monospace",
            fontSize: 14, fontWeight: 'bold', color: '#1a1a2e',
            cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          }}
        >
          ← 返回村莊
        </button>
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
