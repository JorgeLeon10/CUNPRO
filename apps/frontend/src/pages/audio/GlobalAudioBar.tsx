// src/components/GlobalAudioBar.tsx
import React from 'react';
import { useAudio } from '@/pages/audio/useAudio';

export default function GlobalAudioBar() {
  const {
    enabled,
    ambientEnabled,
    toggleEnabled,      // ON/OFF global (mute)
    setAmbientEnabled,  // ON/OFF del ambiente (el provider ya maneja start/stop con fade)
  } = useAudio();

  return (
    <div className="fixed top-3 right-3 z-[9999] flex items-center gap-2 bg-black/60 text-white px-3 py-2 rounded-lg shadow-lg">
      {/* Audio global */}
      <button
        onClick={() => toggleEnabled()}
        className={`px-2 py-1 rounded text-xs ${enabled ? 'bg-green-600' : 'bg-gray-600'}`}
        title="Audio global ON/OFF"
      >
        {enabled ? 'Audio ON' : 'Audio OFF'}
      </button>

      {/* Ambiente */}
      <button
        onClick={() => setAmbientEnabled(!ambientEnabled)}
        disabled={!enabled} // Deshabilitado si el audio global está apagado
        className={`px-2 py-1 rounded text-xs ${
          ambientEnabled ? 'bg-emerald-600' : 'bg-slate-600'
        } ${!enabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        title="Ambiente ON/OFF"
      >
        {ambientEnabled ? 'Ambiente ON' : 'Ambiente OFF'}
      </button>
    </div>
  );
}
