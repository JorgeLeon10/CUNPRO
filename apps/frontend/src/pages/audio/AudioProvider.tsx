// src/audio/AudioProvider.tsx
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Howl, Howler } from 'howler';
import { SOUND_GROUP, SOUND_MANIFEST } from './sounds';
import type { SoundKey, SoundGroup } from './sounds';

// ---------------- Tipos ----------------
type Volumes = {
  master: number;
  ui: number;
  feedback: number;
  timer: number;
  ambient: number;
};

type PlayOptions = {
  loop?: boolean;
  fadeInMs?: number;
  volume?: number; // multiplicador 0..1
};

type StopOptions = {
  fadeOutMs?: number;
};

type AudioCtx = {
  enabled: boolean;
  volumes: Volumes;
  toggleEnabled: (value?: boolean) => void;
  setVolume: (group: SoundGroup | 'master', value: number) => void;
  play: (key: SoundKey, opts?: PlayOptions) => void;
  stop: (key: SoundKey, opts?: StopOptions) => void;
  preloadAll: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AppAudioContext = createContext<AudioCtx | null>(null);

// --------------- Constantes ---------------
const LS_ENABLED = 'audio.enabled';
const LS_VOLUMES = 'audio.volumes';

const defaultVolumes: Volumes = {
  master: 1,
  ui: 0.9,
  feedback: 1,
  timer: 0.8,
  ambient: 0.4,
};

// Si quieres forzar una clave: cambia esta función para devolver tu key fija.
const getAutostartKey = (): SoundKey | undefined => {
  const ambientKey = (Object.keys(SOUND_GROUP) as SoundKey[]).find(
    (k) => SOUND_GROUP[k] === 'ambient'
  );
  if (ambientKey) return ambientKey;
  const first = Object.keys(SOUND_MANIFEST)[0] as SoundKey | undefined;
  return first;
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ON por defecto si no hay preferencia guardada
  const [enabled, setEnabled] = useState<boolean>(() => {
    const v = localStorage.getItem(LS_ENABLED);
    return v ? v === '1' : true;
  });

  const [volumes, setVolumes] = useState<Volumes>(() => {
    try {
      const v = localStorage.getItem(LS_VOLUMES);
      return v ? { ...defaultVolumes, ...JSON.parse(v) } : defaultVolumes;
    } catch {
      return defaultVolumes;
    }
  });

  // ---------------- Refs ----------------
  const howlsRef = useRef(new Map<SoundKey, Howl>());
  const activeIdsRef = useRef(new Map<SoundKey, number>());
  const autoStartedRef = useRef(false);
  const autostartKeyRef = useRef<SoundKey | undefined>(undefined);
  const autostartHookedRef = useRef(false); // para no registrar listeners muchas veces

  // -------------- Helpers --------------
  const getHowl = useCallback((key: SoundKey) => {
    let h = howlsRef.current.get(key);
    if (!h) {
      h = new Howl({
        src: [SOUND_MANIFEST[key]],
        volume: 1, // se ajusta en play()
        preload: false,
        html5: true,
      });
      howlsRef.current.set(key, h);
    }
    return h;
  }, []);

  const preloadAll = useCallback(() => {
    (Object.keys(SOUND_MANIFEST) as SoundKey[]).forEach((k) => {
      const h = getHowl(k);
      if (h.state() === 'unloaded') h.load();
    });
  }, [getHowl]);

  const toggleEnabled = useCallback(
    (value?: boolean) => {
      const next = typeof value === 'boolean' ? value : !enabled;
      setEnabled(next);
      localStorage.setItem(LS_ENABLED, next ? '1' : '0');
      Howler.mute(!next);
      if (next) preloadAll();
      else Howler.stop();
    },
    [enabled, preloadAll]
  );

  const setVolume = useCallback(
    (group: SoundGroup | 'master', value: number) => {
      const v = Math.max(0, Math.min(1, value));
      const next = { ...volumes, [group]: v };
      setVolumes(next);
      localStorage.setItem(LS_VOLUMES, JSON.stringify(next));

      // Reaplicar volumen a howls ya instanciados
      howlsRef.current.forEach((howl, key) => {
        const g = SOUND_GROUP[key];
        const newVol = next[g] * next.master;
        howl.volume(newVol);
      });
    },
    [volumes]
  );

  const play = useCallback(
    (key: SoundKey, opts?: PlayOptions) => {
      if (!enabled) return;
      const howl = getHowl(key);

      const base = volumes[SOUND_GROUP[key]] * volumes.master;
      const rel = typeof opts?.volume === 'number' ? opts.volume : 1;
      const finalVol = Math.max(0, Math.min(1, base * rel));

      // Evitar superposición en SFX no loop (opcional)
      if (!opts?.loop && howl.playing()) {
        howl.stop();
      }

      const id = howl.play();
      activeIdsRef.current.set(key, id);
      howl.loop(!!opts?.loop, id);

      if (opts?.fadeInMs && finalVol > 0) {
        howl.volume(0, id);
        howl.fade(0, finalVol, opts.fadeInMs, id);
      } else {
        howl.volume(finalVol, id);
      }
    },
    [enabled, getHowl, volumes]
  );

  const stop = useCallback((key: SoundKey, opts?: StopOptions) => {
    const howl = howlsRef.current.get(key);
    if (!howl) return;

    const id = activeIdsRef.current.get(key);

    if (opts?.fadeOutMs && opts.fadeOutMs > 0) {
      const current = typeof id === 'number' ? howl.volume(id) : howl.volume();
      if (typeof current === 'number' && current > 0) {
        howl.once(
          'fade',
          (playedId) => {
            if (typeof id !== 'number' || playedId === id) {
              howl.stop(playedId);
              if (activeIdsRef.current.get(key) === playedId) {
                activeIdsRef.current.delete(key);
              }
            }
          },
          id
        );
        howl.fade(current, 0, opts.fadeOutMs, id);
      } else {
        howl.stop(id);
        if (activeIdsRef.current.get(key) === id) {
          activeIdsRef.current.delete(key);
        }
      }
    } else {
      howl.stop(id);
      if (activeIdsRef.current.get(key) === id) {
        activeIdsRef.current.delete(key);
      }
    }
  }, []);

  // -------------- AutoStart --------------
  const tryAutoStart = useCallback(() => {
    if (!enabled || autoStartedRef.current) return;

    const key =
      autostartKeyRef.current ?? (autostartKeyRef.current = getAutostartKey());
    if (!key) return;

    const howl = getHowl(key);

    // si ya está sonando, marcar y salir
    if (howl.playing()) {
      autoStartedRef.current = true;
      return;
    }

    // registrar listeners UNA vez (se mantienen hasta que ocurra 'play')
    if (!autostartHookedRef.current) {
      autostartHookedRef.current = true;

      howl.once('play', (playedId) => {
        autoStartedRef.current = true;
        howl.loop(true, playedId);
        const vol = Math.max(
          0,
          Math.min(1, volumes[SOUND_GROUP[key]] * volumes.master)
        );
        howl.volume(0, playedId);
        howl.fade(0, vol, 1200, playedId);
        activeIdsRef.current.set(key, playedId);
      });

      // Si hay error (autoplay bloqueado), seguiremos reintentando
      howl.once('playerror', () => {
        // no marcamos autoStarted; dejamos que los reintentos/gesto lo activen
      });
    }

    // intento de reproducción (puede quedar bloqueado hasta gesto del usuario)
    howl.play();
  }, [enabled, getHowl, volumes]);

  // sincronizar mute/preload al cambiar enabled
  useEffect(() => {
    if (enabled) {
      Howler.mute(false);
      preloadAll();
    } else {
      Howler.mute(true);
    }
  }, [enabled, preloadAll]);

  // Reintentos y desbloqueo por gesto (sin Howler.once/off)
  useEffect(() => {
    if (!enabled) return;

    // intento inmediato
    tryAutoStart();

    const resumeAndStart = () => {
      try {
        const ctx = (Howler as unknown as { ctx?: AudioContext }).ctx;
        if (ctx && ctx.state !== 'running') ctx.resume?.();
      } catch {
        // Intentionally ignored
      }
      tryAutoStart();
    };

    // primer gesto del usuario (cubre desktop y móviles)
    window.addEventListener('pointerdown', resumeAndStart, { once: true });
    window.addEventListener('keydown', resumeAndStart, { once: true });
    window.addEventListener('touchend', resumeAndStart, { once: true });

    // al volver visible la pestaña
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tryAutoStart();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // pequeño retry-loop (se corta cuando arranca o tras ~30s)
    let ticks = 0;
    const iv = window.setInterval(() => {
      if (autoStartedRef.current) {
        clearInterval(iv);
        return;
      }
      if (document.visibilityState === 'visible') tryAutoStart();
      if (++ticks > 20) clearInterval(iv);
    }, 1500);

    return () => {
      window.removeEventListener('pointerdown', resumeAndStart);
      window.removeEventListener('keydown', resumeAndStart);
      window.removeEventListener('touchend', resumeAndStart);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(iv);
    };
  }, [enabled, tryAutoStart]);

  // -------------- Contexto --------------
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

  return (
    <AppAudioContext.Provider value={value}>
      {children}
    </AppAudioContext.Provider>
  );
};
