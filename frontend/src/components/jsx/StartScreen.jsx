import React from 'react';
import "../css/StartScreen.css";

function StartScreen({ titleImg, onSignIn, onSignUp }) {
  return (
    <div className="ui-overlay">
      <div className="title-container">
        <img src={titleImg} className="main-logo" alt="Qbit Logo" />
      </div>
      <div className="action-area">
        <div className="button-group">
          <button className="retro-btn" onClick={onSignIn}>
            SIGN IN
          </button>
          <button className="retro-btn secondary" onClick={onSignUp}>
            SIGN UP
          </button>
        </div>
        <p className="blink-text">Press to Start the Game</p>
      </div>
    </div>
  );
}

export default StartScreen;