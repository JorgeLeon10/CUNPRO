// src/audio/AudioProvider.tsx
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Howl } from 'howler';
import { SOUND_GROUP, SOUND_MANIFEST } from './sounds';
import type { SoundKey } from './sounds';
import type { SoundGroup } from './sounds';

// 👉 ahora incluimos 'ambient'
type Volumes = {
  master: number;
  ui: number;
  feedback: number;
  timer: number;
  ambient: number;
};

type PlayOptions = {
  loop?: boolean;       // reproducir en loop (p.ej. música de fondo)
  fadeInMs?: number;    // fade-in opcional
  volume?: number;      // volumen relativo a su grupo (0..1)
};

type StopOptions = {
  fadeOutMs?: number;   // fade-out opcional
};

type AudioCtx = {
  enabled: boolean;
  volumes: Volumes;
  toggleEnabled: (value?: boolean) => void;
  setVolume: (group: SoundGroup, value: number) => void;
  play: (key: SoundKey, opts?: PlayOptions) => void;
  stop: (key: SoundKey, opts?: StopOptions) => void;
  preloadAll: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AudioContext = createContext<AudioCtx | null>(null);

const LS_ENABLED = 'audio.enabled';
const LS_VOLUMES = 'audio.volumes';

// 👉 volumen por defecto para cada grupo
const defaultVolumes: Volumes = {
  master: 1,
  ui: 0.9,
  feedback: 1,
  timer: 0.8,
  ambient: 0.4,
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabled] = useState<boolean>(() => {
    const v = localStorage.getItem(LS_ENABLED);
    return v ? v === '1' : false; // por defecto apagado (autoplay policies)
  });

  const [volumes, setVolumes] = useState<Volumes>(() => {
    const v = localStorage.getItem(LS_VOLUMES);
    return v ? { ...defaultVolumes, ...JSON.parse(v) } : defaultVolumes;
  });

  // Pool de instancias Howl por clave
  const howlsRef = useRef(new Map<SoundKey, Howl>());

  // Crea o devuelve la instancia Howl para una clave
  const getHowl = useCallback(
    (key: SoundKey) => {
      let h = howlsRef.current.get(key);
      if (!h) {
        h = new Howl({
          src: [SOUND_MANIFEST[key]],
          volume: volumes[SOUND_GROUP[key]] * volumes.master,
          preload: false, // pre-cargamos manualmente cuando haga falta
          html5: true,
        });
        howlsRef.current.set(key, h);
      }
      return h;
    },
    [volumes]
  );

  // Preload explícito (llámalo tras primer gesto del usuario o cuando activen audio)
  const preloadAll = useCallback(() => {
    (Object.keys(SOUND_MANIFEST) as SoundKey[]).forEach((k) => {
      const h = getHowl(k);
      if (!h.state() || h.state() === 'unloaded') h.load();
    });
  }, [getHowl]);

  // Desbloquear audio en el primer gesto del usuario (requisito en móviles/ios)
  useEffect(() => {
    const unlock = () => {
      if (enabled) preloadAll();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [enabled, preloadAll]);

  // Activar/desactivar audio y persistir preferencia
  const toggleEnabled = useCallback(
    (value?: boolean) => {
      const next = typeof value === 'boolean' ? value : !enabled;
      setEnabled(next);
      localStorage.setItem(LS_ENABLED, next ? '1' : '0');
      if (next) preloadAll();
    },
    [enabled, preloadAll]
  );

  // Cambiar volumen por grupo (o master), aplicar a instancias existentes y persistir
  const setVolume = useCallback(
    (group: SoundGroup, value: number) => {
      const v = Math.max(0, Math.min(1, value));
      const next = { ...volumes, [group]: v };
      setVolumes(next);
      localStorage.setItem(LS_VOLUMES, JSON.stringify(next));

      (Object.keys(SOUND_MANIFEST) as SoundKey[]).forEach((k) => {
        const h = howlsRef.current.get(k);
        if (!h) return;
        if (SOUND_GROUP[k] === group || group === 'master') {
          h.volume(next[SOUND_GROUP[k]] * next.master);
        }
      });
    },
    [volumes]
  );

  // Reproducir sonido con opciones extra (loop, fade-in, volumen relativo)
  const play = useCallback(
    (key: SoundKey, opts?: PlayOptions) => {
      if (!enabled) return;
      const h = getHowl(key);

      const baseVol = volumes[SOUND_GROUP[key]] * volumes.master;
      const rel = typeof opts?.volume === 'number' ? opts.volume : 1;
      const vol = Math.max(0, Math.min(1, baseVol * rel));

      // configurar loop si lo piden (útil para ambiente)
      h.loop(!!opts?.loop);

      if (opts?.fadeInMs && vol > 0) {
        h.volume(0);
        const id = h.play();
        h.fade(0, vol, opts.fadeInMs, id);
      } else {
        h.volume(vol);
        h.play();
      }
    },
    [enabled, getHowl, volumes]
  );

  // Parar sonido (con fade-out opcional)
  const stop = useCallback((key: SoundKey, opts?: StopOptions) => {
    const h = howlsRef.current.get(key);
    if (!h) return;
    if (opts?.fadeOutMs) {
      const currentVol = h.volume();
      const id = h.playing() ? undefined : undefined; // fade aplica a todos si id es undefined
      h.fade(currentVol, 0, opts.fadeOutMs, id);
      setTimeout(() => h.stop(), opts.fadeOutMs);
    } else {
      h.stop();
    }
  }, []);

  const value = useMemo<AudioCtx>(
    () => ({
      enabled,
      volumes,
      toggleEnabled,
      setVolume,
      play,
      stop,
      preloadAll,
    }),
    [enabled, volumes, toggleEnabled, setVolume, play, stop, preloadAll]
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
};
