// AudioDebugPanel.tsx
import { useAudio } from '../../pages/audio/useAudio';

export default function AudioDebugPanel() {
  const { enabled, toggleEnabled, play, stop, volumes, setVolume } = useAudio();

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 p-3 rounded-lg shadow-lg bg-black/60 text-white text-sm">
      <div className="flex items-center gap-2">
        <span>Audio</span>
        <button
          onClick={() => toggleEnabled()}
          className={`px-2 py-1 rounded ${enabled ? 'bg-green-600' : 'bg-gray-600'}`}
        >
          {enabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="w-16 text-xs opacity-80">Master</span>
        <input
          type="range" min={0} max={1} step={0.05}
          value={volumes.master}
          onChange={(e) => setVolume('master', Number(e.target.value))}
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="w-16 text-xs opacity-80">Ambient</span>
        <input
          type="range" min={0} max={1} step={0.05}
          value={volumes.ambient}
          onChange={(e) => setVolume('ambient', Number(e.target.value))}
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        <button className="px-2 py-1 bg-indigo-600 rounded" onClick={() => play('ui.click')}>Click</button>
        <button className="px-2 py-1 bg-indigo-600 rounded" onClick={() => play('ui.continue')}>Continue</button>
        <button className="px-2 py-1 bg-indigo-600 rounded" onClick={() => play('feedback.select')}>Select</button>
        <button className="px-2 py-1 bg-indigo-600 rounded" onClick={() => play('timer.tick')}>Tick</button>
      </div>

      <div className="flex gap-2">
        <button
          className="px-2 py-1 bg-emerald-600 rounded"
          onClick={() => play('ambient.2', { loop: true, fadeInMs: 0, volume: 1 })}
        >
          Ambient ON
        </button>
        <button
          className="px-2 py-1 bg-red-600 rounded"
          onClick={() => stop('ambient.2', { fadeOutMs: 400 })}
        >
          Ambient OFF
        </button>
      </div>
    </div>
  );
}
