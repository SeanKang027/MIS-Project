import KahootBackground from '../../assets/Kahoot/KahootBackground.png';
import RedOption from '../../assets/Kahoot/RedOption.png';
import BlueOption from '../../assets/Kahoot/BlueOption.png';
import YellowOption from '../../assets/Kahoot/YelloOption.png';
import GreenOption from '../../assets/Kahoot/GreenOption.png';
import './KahootAnswerPage.css';

const OPTIONS = [
  { img: RedOption,    color: '#c0392b', label: 'A' },
  { img: BlueOption,   color: '#2980b9', label: 'B' },
  { img: YellowOption, color: '#d4a017', label: 'C' },
  { img: GreenOption,  color: '#27ae60', label: 'D' },
];

function KahootAnswerPage({ onAnswer }) {
  return (
    <div className="kahoot-page">
      <div className="kahoot-top">
        <img src={KahootBackground} alt="background" className="kahoot-bg" />
      </div>

      <div className="kahoot-bottom">
        <div className="kahoot-row">
          {OPTIONS.map((opt, i) => (
            <button
              key={i}
              className="kahoot-option"
              onClick={() => onAnswer && onAnswer(i)}
            >
              <img src={opt.img} alt={opt.label} className="kahoot-option-img" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default KahootAnswerPage;
