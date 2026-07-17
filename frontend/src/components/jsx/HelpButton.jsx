import '../css/HelpButton.css';

// 小型浮動「？」按鈕，點擊後重播新手教學（不清除 localStorage 完成旗標）
// style 可由呼叫端覆寫位置，避免與各場景既有的左上/右上角元件重疊
function HelpButton({ onClick, style }) {
  return (
    <button className="help-replay-btn" onClick={onClick} title="新手教學" style={style}>
      ?
    </button>
  );
}

export default HelpButton;
