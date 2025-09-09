// src/audio/AudioProvider.tsx
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Howl, Howler } from "howler";
import { SOUND_GROUP, SOUND_MANIFEST } from "./sounds";
import type { SoundKey, SoundGroup } from "./sounds";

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
  ambientEnabled: boolean;
  volumes: Volumes;

  toggleEnabled: (value?: boolean) => void;
  setAmbientEnabled: (on: boolean) => void;
  startAmbient: (fadeMs?: number) => void;
  stopAmbient: (fadeMs?: number) => void;

  setVolume: (group: SoundGroup | "master", value: number) => void;
  play: (key: SoundKey, opts?: PlayOptions) => void;
  stop: (key: SoundKey, opts?: StopOptions) => void;

  preloadAll: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AppAudioContext = createContext<AudioCtx | null>(null);

// --------------- Constantes ---------------
const LS_ENABLED = "audio.enabled";
const LS_VOLUMES = "audio.volumes";
const LS_AMBIENT = "audio.ambientEnabled";

const defaultVolumes: Volumes = {
  master: 1,
  ui: 0.9,
  feedback: 1,
  timer: 0.8,
  ambient: 0.4,
};

// Busca la primera pista etiquetada como 'ambient'
const getAutostartKey = (): SoundKey | undefined => {
  const ambientKey = (Object.keys(SOUND_GROUP) as SoundKey[]).find(
    (k) => SOUND_GROUP[k] === "ambient",
  );
  if (ambientKey) return ambientKey;
  const first = Object.keys(SOUND_MANIFEST)[0] as SoundKey | undefined;
  return first;
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // ON por defecto si no hay preferencia guardada
  const [enabled, setEnabled] = useState<boolean>(() => {
    const v = localStorage.getItem(LS_ENABLED);
    return v ? v === "1" : true;
  });

  // Ambiente ON/OFF persistente
  const [ambientEnabled, setAmbientEnabledState] = useState<boolean>(() => {
    const v = localStorage.getItem(LS_AMBIENT);
    return v ? v === "1" : true;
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

  // Autostart robusto (del código anterior)
  const autoStartedRef = useRef(false); // ¿ya logramos arrancar ambiente?
  const autostartKeyRef = useRef<SoundKey | undefined>(undefined);
  const autostartHookedRef = useRef(false); // evitar múltiples listeners 'once'

  // -------------- Helpers --------------
  const getHowl = useCallback((key: SoundKey) => {
    let h = howlsRef.current.get(key);
    if (!h) {
      h = new Howl({
        src: [SOUND_MANIFEST[key]],
        volume: 1, // se ajusta luego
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
      if (h.state() === "unloaded") h.load();
    });
  }, [getHowl]);

  // ---------- Audio global ----------
  const toggleEnabled = useCallback(
    (value?: boolean) => {
      const next = typeof value === "boolean" ? value : !enabled;
      setEnabled(next);
      localStorage.setItem(LS_ENABLED, next ? "1" : "0");
      Howler.mute(!next);

      if (next) {
        preloadAll();
        // si el audio global se enciende y el ambiente está permitido, intentamos autostart
        if (ambientEnabled) {
          autoStartedRef.current = false; // forzar intento nuevo
          tryAutoStart(); // intento inmediato
        }
      } else {
        Howler.stop();
        activeIdsRef.current.clear();
      }
    },
    // tryAutoStart se declara más abajo; TypeScript permite referenciarlo si lo anotamos después
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, preloadAll, ambientEnabled],
  );

  const setVolume = useCallback(
    (group: SoundGroup | "master", value: number) => {
      const v = Math.max(0, Math.min(1, value));
      const next = { ...volumes, [group]: v };
      setVolumes(next);
      localStorage.setItem(LS_VOLUMES, JSON.stringify(next));

      // Reaplicar volumen a howls ya instanciados (afecta en reproducción)
      howlsRef.current.forEach((howl, key) => {
        const g = SOUND_GROUP[key];
        const newVol = next[g] * next.master;
        howl.volume(newVol);
      });
    },
    [volumes],
  );

  // ---------- SFX genéricos ----------
  const play = useCallback(
    (key: SoundKey, opts?: PlayOptions) => {
      if (!enabled) return;
      const howl = getHowl(key);

      const base = volumes[SOUND_GROUP[key]] * volumes.master;
      const rel = typeof opts?.volume === "number" ? opts.volume : 1;
      const finalVol = Math.max(0, Math.min(1, base * rel));

      // Evitar solapamiento en SFX no-loop (opcional)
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
    [enabled, getHowl, volumes],
  );

  const stop = useCallback((key: SoundKey, opts?: StopOptions) => {
    const howl = howlsRef.current.get(key);
    if (!howl) return;

    const id = activeIdsRef.current.get(key);

    if (opts?.fadeOutMs && opts.fadeOutMs > 0) {
      const current = typeof id === "number" ? howl.volume(id) : howl.volume();
      if (typeof current === "number" && current > 0) {
        howl.once(
          "fade",
          (playedId) => {
            if (typeof id !== "number" || playedId === id) {
              howl.stop(playedId);
              if (activeIdsRef.current.get(key) === playedId) {
                activeIdsRef.current.delete(key);
              }
            }
          },
          id,
        );
        howl.fade(current as number, 0, opts.fadeOutMs, id);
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

  // ---------- Ambiente: ON/OFF público ----------
  const setAmbientEnabled = useCallback((on: boolean) => {
    setAmbientEnabledState(on);
    localStorage.setItem(LS_AMBIENT, on ? "1" : "0");

    // Reiniciar la lógica de autostart para respetar el nuevo estado
    autoStartedRef.current = false;
    if (on) {
      tryAutoStart();
    } else {
      // Apagar pista de ambiente si suena
      stopAmbient(400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // dependencias vacías a propósito

  const startAmbient = useCallback(
    (fadeMs: number = 400) => {
      if (!ambientEnabled) {
        setAmbientEnabledState(true);
        localStorage.setItem(LS_AMBIENT, "1");
      }
      autoStartedRef.current = false;
      tryAutoStart(fadeMs);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [ambientEnabled],
  );

  const stopAmbient = useCallback((fadeMs: number = 400) => {
    const key =
      autostartKeyRef.current ?? (autostartKeyRef.current = getAutostartKey());
    if (!key) return;
    const howl = howlsRef.current.get(key);
    if (!howl) return;

    const id = activeIdsRef.current.get(key);
    if (typeof id === "number" && fadeMs > 0) {
      const current = howl.volume(id);
      if (typeof current === "number") {
        howl.once(
          "fade",
          (playedId) => {
            if (playedId === id) {
              howl.stop(playedId);
              if (activeIdsRef.current.get(key) === playedId) {
                activeIdsRef.current.delete(key);
              }
            }
          },
          id,
        );
        howl.fade(current as number, 0, fadeMs, id);
      } else {
        howl.stop(id);
        activeIdsRef.current.delete(key);
      }
    } else {
      howl.stop(id);
      activeIdsRef.current.delete(key);
    }
  }, []);

  // ---------- AutoStart robusto ----------
  const tryAutoStart = useCallback(
    (fadeMs: number = 1200) => {
      if (!enabled || !ambientEnabled || autoStartedRef.current) return;

      const key =
        autostartKeyRef.current ??
        (autostartKeyRef.current = getAutostartKey());
      if (!key) return;

      const howl = getHowl(key);

      // Si ya está sonando, marcar y salir
      if (howl.playing()) {
        autoStartedRef.current = true;
        return;
      }

      // Registrar listeners SOLO una vez
      if (!autostartHookedRef.current) {
        autostartHookedRef.current = true;

        howl.once("play", (playedId) => {
          autoStartedRef.current = true;
          howl.loop(true, playedId);
          const vol = Math.max(
            0,
            Math.min(1, volumes[SOUND_GROUP[key]] * volumes.master),
          );
          // Fade-in de ambiente
          howl.volume(0, playedId);
          howl.fade(0, vol, fadeMs, playedId);
          activeIdsRef.current.set(key, playedId);
        });

        // Si hay error de autoplay, no marcamos started para permitir reintentos
        howl.once("playerror", () => {
          // no-op: dejamos que los reintentos o un gesto lo activen
        });
      }

      // Intento de reproducción (puede quedar pendiente hasta un gesto del usuario)
      howl.play();
    },
    [enabled, ambientEnabled, getHowl, volumes],
  );

  // ---------- Efectos ----------
  // Sincroniza mute/preload al cambiar enabled
  useEffect(() => {
    if (enabled) {
      Howler.mute(false);
      preloadAll();
    } else {
      Howler.mute(true);
    }
  }, [enabled, preloadAll]);

  // Arranque / reintentos de ambiente cuando está permitido y visible
  useEffect(() => {
    if (!enabled || !ambientEnabled) return;

    // intento inmediato
    tryAutoStart();
    // Pon estos tipos arriba del archivo (o cerca del bloque)
    type AudioContextState = "suspended" | "running" | "closed";

    interface AudioContextLike {
      state?: AudioContextState;
      resume?: () => void | Promise<void>;
    }

    type HowlerWithCtx = typeof Howler & { ctx?: AudioContextLike };

    function isPromise<T = unknown>(v: unknown): v is Promise<T> {
      return typeof v === "object" && v !== null && "then" in (v as object);
    }

    const resumeAndStart = () => {
      try {
        const howlerWithCtx = Howler as HowlerWithCtx;
        const ctx = howlerWithCtx.ctx;

        if (ctx && ctx.state !== "running") {
          const r = ctx.resume?.();
          if (isPromise(r)) {
            r.catch(() => {
              /* swallow */
            });
          }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (_e) {
        /* ignore */
      }

      tryAutoStart();
    };

    // primer gesto del usuario (desktop y móviles)
    window.addEventListener("pointerdown", resumeAndStart, { once: true });
    window.addEventListener("keydown", resumeAndStart, { once: true });
    window.addEventListener("touchend", resumeAndStart, { once: true });

    // al volver visible la pestaña
    const onVisibility = () => {
      if (document.visibilityState === "visible") tryAutoStart();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // retry-loop corto (se corta cuando arranca o tras ~30s)
    let ticks = 0;
    const iv = window.setInterval(() => {
      if (autoStartedRef.current) {
        clearInterval(iv);
        return;
      }
      if (document.visibilityState === "visible") tryAutoStart();
      if (++ticks > 20) clearInterval(iv);
    }, 1500);

    return () => {
      window.removeEventListener("pointerdown", resumeAndStart);
      window.removeEventListener("keydown", resumeAndStart);
      window.removeEventListener("touchend", resumeAndStart);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(iv);
    };
  }, [enabled, ambientEnabled, tryAutoStart]);

  // -------------- Contexto --------------
  const value = useMemo<AudioCtx>(
    () => ({
      enabled,
      ambientEnabled,
      volumes,
      toggleEnabled,
      setAmbientEnabled,
      startAmbient,
      stopAmbient,
      setVolume,
      play,
      stop,
      preloadAll,
    }),
    [
      enabled,
      ambientEnabled,
      volumes,
      toggleEnabled,
      setAmbientEnabled,
      startAmbient,
      stopAmbient,
      setVolume,
      play,
      stop,
      preloadAll,
    ],
  );

  return (
    <AppAudioContext.Provider value={value}>
      {children}
    </AppAudioContext.Provider>
  );
};
