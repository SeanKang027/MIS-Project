import '../css/RetroModal.css';
import '../css/TutorialCoach.css';

// 可重用教學引擎：steps 為 [{ target: {left,top,width}|null, title, body, placement }]
// target 有值 -> 聚光燈模式（鏤空指向建築物）；target 為 null -> 置中提示視窗
function TutorialCoach({ steps, stepIndex, onStepChange, onSkip, onDone }) {
  if (!steps || steps.length === 0) return null;

  const step    = steps[stepIndex] ?? steps[0];
  const isFirst = stepIndex === 0;
  const isLast  = stepIndex === steps.length - 1;
  const counter = `第 ${stepIndex + 1} / ${steps.length} 步`;

  const handleNext = () => (isLast ? onDone?.() : onStepChange?.(stepIndex + 1));
  const handlePrev = () => { if (!isFirst) onStepChange?.(stepIndex - 1); };

  const footer = (
    <div className="retro-modal-footer tutorial-footer">
      <span className="retro-count">{counter}</span>
      <div className="retro-modal-footer-right">
        <button className="retro-action-btn" onClick={onSkip}>跳過</button>
        {!isFirst && <button className="retro-action-btn" onClick={handlePrev}>上一步</button>}
        <button className="retro-action-btn star active" onClick={handleNext}>
          {isLast ? '完成' : '下一步'}
        </button>
      </div>
    </div>
  );

  // 置中提示視窗（無 spotlight 目標）
  // 內部一律 stopPropagation，避免巢狀在其他「點背景關閉」的 modal-overlay 裡時誤觸外層關閉
  if (!step.target) {
    return (
      <div className="retro-modal-overlay tutorial-modal-overlay" onClick={(e) => e.stopPropagation()}>
        <div className="retro-modal tutorial-modal">
          <div className="retro-modal-header">
            <h2 className="retro-modal-title">{step.title}</h2>
          </div>
          <div className="retro-modal-body">
            <p className="tutorial-body-text">{step.body}</p>
          </div>
          {footer}
        </div>
      </div>
    );
  }

  // 聚光燈模式
  const { left, top, width } = step.target;
  const placement = step.placement === 'top' ? 'top' : 'bottom';

  return (
    <div className="tutorial-spotlight-layer" onClick={(e) => e.stopPropagation()}>
      <div className="tutorial-spot-ring" style={{ left, top, width }} />
      <div className={`tutorial-tooltip-slot tutorial-tooltip-${placement}`}>
        <div className="retro-modal tutorial-tooltip">
          <div className="retro-modal-header">
            <h2 className="retro-modal-title">{step.title}</h2>
          </div>
          <div className="retro-modal-body">
            <p className="tutorial-body-text">{step.body}</p>
          </div>
          {footer}
        </div>
      </div>
    </div>
  );
}

export default TutorialCoach;
