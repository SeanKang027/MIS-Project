import { useContext } from 'react';
import { AudioCtx } from './audioCtx.js';

export function useAudio() {
  return useContext(AudioCtx);
}
