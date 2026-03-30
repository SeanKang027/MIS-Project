import React from 'react';

function QuestionSelect({ value, onChange, pinkBtnImg }) {
  const options = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]; // 你可以自定義選項

  return (
    <div className="input-item">
      <img src={pinkBtnImg} className="pink-frame" alt="frame" />
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(num => (
          <option key={num} value={num}>題數：{num}</option>
        ))}
      </select>
    </div>
  );
}

export default QuestionSelect;