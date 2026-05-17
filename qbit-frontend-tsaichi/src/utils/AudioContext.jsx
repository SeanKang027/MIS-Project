import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// ─── Audio Context ─────────────────────────────────────────────────────────
// BGM: fully implemented — call playBgm('/audio/bgm/xxx.mp3') from any scene.
// SFX: stub only — playSfx('click') will do nothing until SFX assets are added.
//
// Adding BGM: drop .mp3/.ogg files into public/audio/bgm/
// Adding SFX: drop .mp3/.ogg files into public/audio/sfx/, then implement playSfx below.

const AudioCtx = createContext(null);

export function AudioProvider({ children }) {
  // Initialize Audio eagerly so it's ready before child effects run
  const audioRef = useRef(null);
  if (!audioRef.current) {
    const audio = new Audio();
    audio.loop = true;
    audioRef.current = audio;
  }

  const currentTrackRef = useRef(null);
  const pendingTrackRef = useRef(null); // track queued before first user interaction

  const [bgmVolume, setBgmVolume] = useState(() => {
    const saved = localStorage.getItem('qbit_bgm_volume');
    return saved !== null ? Number(saved) : 50;
  });

  // SFX volume state — reserved, persisted so the user's preference is kept
  const [sfxVolume, setSfxVolume] = useState(() => {
    const saved = localStorage.getItem('qbit_sfx_volume');
    return saved !== null ? Number(saved) : 80;
  });

  // Resume pending BGM on first user interaction (browser autoplay policy)
  useEffect(() => {
    const resume = () => {
      if (pendingTrackRef.current) {
        const audio = audioRef.current;
        audio.src = pendingTrackRef.current;
        currentTrackRef.current = pendingTrackRef.current;
        pendingTrackRef.current = null;
        audio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', resume, { once: true });
    return () => window.removeEventListener('pointerdown', resume);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current.pause();
      audioRef.current.src = '';
    };
  }, []);

  useEffect(() => {
    audioRef.current.volume = bgmVolume / 100;
    localStorage.setItem('qbit_bgm_volume', bgmVolume);
  }, [bgmVolume]);

  useEffect(() => {
    localStorage.setItem('qbit_sfx_volume', sfxVolume);
  }, [sfxVolume]);

  const playBgm = useCallback((trackUrl) => {
    const audio = audioRef.current;
    if (currentTrackRef.current === trackUrl) return;

    audio.src = trackUrl;
    currentTrackRef.current = trackUrl;

    audio.play().catch(() => {
      // Autoplay blocked — queue the track to play on next user interaction
      currentTrackRef.current = null;
      pendingTrackRef.current = trackUrl;
    });
  }, []);

  const stopBgm = useCallback(() => {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    currentTrackRef.current = null;
    pendingTrackRef.current = null;
  }, []);

  // SFX stub — implement when public/audio/sfx/ assets are ready
  // Expected usage: playSfx('click'), playSfx('correct'), playSfx('wrong'), ...
  const playSfx = useCallback((_name) => {
    // TODO: const sfx = new Audio(`/audio/sfx/${_name}.mp3`);
    // TODO: sfx.volume = sfxVolume / 100;
    // TODO: sfx.play().catch(() => {});
  }, []);

  return (
    <AudioCtx.Provider value={{ bgmVolume, setBgmVolume, sfxVolume, setSfxVolume, playBgm, stopBgm, playSfx }}>
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  return useContext(AudioCtx);
}
