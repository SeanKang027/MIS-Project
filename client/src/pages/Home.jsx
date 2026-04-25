import { useNavigate } from 'react-router-dom';
import { pixelBtn } from '../utils/pixelStyle';

export default function Home() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center gap-10">
      <div className="text-center">
        <h1 className="text-5xl font-black text-white mb-2" style={{ fontFamily: 'monospace', letterSpacing: '4px' }}>
          QBIT QUEST
        </h1>
        <p className="text-purple-400 font-mono text-sm">像素答題 · 擊殺 BOSS</p>
      </div>

      <div className="flex gap-8">
        <button
          onClick={() => nav('/teacher')}
          className="px-10 py-5 text-xl"
          style={pixelBtn('#9b59b6', '#7d3c98')}
        >
          👑 我是老師
        </button>
        <button
          onClick={() => nav('/join')}
          className="px-10 py-5 text-xl"
          style={pixelBtn('#27ae60', '#1a6e3c')}
        >
          ⚔️ 我是學生
        </button>
      </div>
    </div>
  );
}
