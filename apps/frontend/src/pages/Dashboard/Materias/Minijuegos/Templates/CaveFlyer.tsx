import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Personaje from "@/assets/images/PersonajePose2.svg"; 

type Props = { onTerminar?: () => void };
type Size = { w: number; h: number };

const LS_BEST_KEY = "caveflyer_best";

/* -------------------- Fondo (Aurora + Estrellas + Nubes/Colinas) -------------------- */
const ParallaxBackground = ({ speed }: { speed: number }) => {
  // Inyecta keyframes una única vez
  useEffect(() => {
    const id = "caveflyer-kf";
    if (!document.getElementById(id)) {
      const style = document.createElement("style");
      style.id = id;
      style.innerHTML = `
        @keyframes auroraShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes starDrift {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-200px); }
        }
        @keyframes bgScrollSlow {
          from { background-position: 0px 0; }
          to   { background-position: -600px 0; }
        }
        @keyframes bgScrollFast {
          from { background-position: 0px 0; }
          to   { background-position: -800px 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const auroraDur = `${Math.max(30 / speed, 12).toFixed(1)}s`;
  const starsDur = `${Math.max(120 / speed, 20).toFixed(1)}s`;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Glow esquinas */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-400/20 blur-3xl rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-400/20 blur-3xl rounded-full" />

      {/* Aurora */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: `
            radial-gradient(80% 100% at 50% 120%, rgba(4,197,255,0.06) 0%, rgba(0,0,0,0) 70%),
            radial-gradient(60% 80%  at 20% 20%,   rgba(120,0,255,0.10) 0%, rgba(0,0,0,0) 60%),
            radial-gradient(60% 80%  at 80% 30%,   rgba(0,255,245,0.08) 0%, rgba(0,0,0,0) 60%),
            repeating-linear-gradient(120deg,
              rgba(0,232,255,0.10) 0%,
              rgba(120,0,255,0.08) 10%,
              rgba(0,0,0,0.02)      20%,
              rgba(0,232,255,0.10) 30%
            )`,
          backgroundSize: "200% 200%, 200% 200%, 200% 200%, 300% 300%",
          animation: `auroraShift ${auroraDur} ease-in-out infinite`,
          mixBlendMode: "screen",
        }}
      />

      {/* Estrellas */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0) 51%),
            radial-gradient(1.5px 1.5px at 80px 120px, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0) 51%),
            radial-gradient(1.8px 1.8px at 160px 60px, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 51%),
            radial-gradient(1.2px 1.2px at 240px 180px, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0) 51%)`,
          backgroundSize: "200px 200px, 200px 200px, 200px 200px, 200px 200px",
        }}
      >
        <div className="absolute inset-0" style={{ animation: `starDrift ${starsDur} linear infinite` }} />
      </div>

      {/* Nubes (scroll sutil) */}
      <div
        className="absolute inset-x-0 top-0 h-2/3 opacity-25"
        style={{
          backgroundImage:
            `url("data:image/svg+xml;utf8,` +
            `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='180' viewBox='0 0 600 180'>` +
            `<g fill='%23ffffff' fill-opacity='0.12'>` +
            `  <circle cx='60' cy='60' r='26'/>` +
            `  <circle cx='90' cy='55' r='18'/>` +
            `  <circle cx='110' cy='68' r='22'/>` +
            `  <circle cx='200' cy='50' r='20'/>` +
            `  <circle cx='230' cy='58' r='16'/>` +
            `  <circle cx='260' cy='54' r='20'/>` +
            `  <circle cx='360' cy='70' r='24'/>` +
            `  <circle cx='390' cy='62' r='18'/>` +
            `  <circle cx='420' cy='74' r='20'/>` +
            `</g></svg>")`,
          backgroundRepeat: "repeat-x",
          backgroundSize: "600px 180px",
          animation: `bgScrollSlow ${Math.max(90 / speed, 24).toFixed(1)}s linear infinite`,
        }}
      />

      {/* Colinas (parallax) */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 opacity-35"
        style={{
          backgroundImage:
            `url("data:image/svg+xml;utf8,` +
            `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='180' viewBox='0 0 800 180'>` +
            `  <path d='M0 120 C 80 80, 160 140, 240 110 C 320 90, 400 140, 480 115 C 560 95, 640 130, 720 110 L 800 180 L 0 180 Z' fill='%2307223a' fill-opacity='0.45'/>` +
            `</svg>")`,
          backgroundRepeat: "repeat-x",
          backgroundSize: "800px 100%",
          animation: `bgScrollFast ${Math.max(45 / speed, 16).toFixed(1)}s linear infinite`,
        }}
      />
    </div>
  );
};

/* ---------------------------------- Juego ---------------------------------- */
const CaveFlyer: React.FC<Props> = ({ onTerminar }) => {
  // Layout responsivo
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ w: 800, h: 450 });
  useEffect(() => {
    const rd = () => {
      const el = wrapRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = Math.round(Math.max(320, Math.min((w * 9) / 16, 540)));
      setSize({ w, h });
    };
    rd();
    window.addEventListener("resize", rd);
    return () => window.removeEventListener("resize", rd);
  }, []);

  // Config dependiente del tamaño
  const cfg = useMemo(() => {
    return {
      slice: Math.max(10, Math.round(size.w * 0.02)),           // separación entre columnas de cueva
      gravity: 1800,                                            // px/s^2
      liftAcc: 2400,                                            // px/s^2 cuando mantienes pulsado
      baseSpeed: 240,                                           // px/s
      baseGap: Math.max(160, Math.min(260, Math.round(size.h * 0.40))),
      minGap: Math.max(100, Math.round(size.h * 0.22)),
      margin: Math.round(size.h * 0.12),                        // margen mínimo de cueva a pantalla
      birdRadius: Math.max(18, Math.min(24, Math.round(size.h * 0.05))),
      hTol: 1.5,
      idxAt: (x: number) => Math.max(0, Math.min(Math.floor(x / Math.max(1, Math.round(size.w * 0.02))), 9999)),
    };
  }, [size]);

  // Estado principal
  const [gameState, setGameState] = useState<"ready" | "running" | "dead">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(LS_BEST_KEY) || 0));
  const [birdY, setBirdY] = useState(size.h / 2);
  const birdYRef = useRef(size.h / 2);
  const birdVel = useRef(0);
  const inputActive = useRef(false);

  // Cueva (centros de gap por columna)
  const centersRef = useRef<number[]>([]);
  const scrollXRef = useRef(0);       // desplazamiento dentro de una celda [0 .. slice)
  const distanceRef = useRef(0);      // para score por distancia
  const phaseRef = useRef(Math.random() * Math.PI * 2);
  const tickRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);

  // Inicializa cueva
  const initCave = () => {
    const N = Math.ceil(size.w / cfg.slice) + 6; // columnas visibles + buffer
    centersRef.current = [];
    phaseRef.current = Math.random() * Math.PI * 2;
    const gap0 = cfg.baseGap;
    for (let i = 0; i < N; i++) {
      centersRef.current.push(genNextCenter(centersRef.current[i - 1] ?? size.h / 2, gap0));
    }
    scrollXRef.current = 0;
    distanceRef.current = 0;
  };

  // Genera siguiente centro de gap suavemente (suma de ondas + leve ruido)
  const genNextCenter = (prev: number, gap: number) => {
    const p = (phaseRef.current += 0.22); // paso de fase (suave)
    const amp = size.h * 0.22;
    const base =
      size.h / 2 +
      Math.sin(p * 0.8) * amp * 0.35 +
      Math.sin(p * 0.37 + 1.3) * amp * 0.18 +
      (Math.random() - 0.5) * amp * 0.05;
    const blended = prev * 0.85 + base * 0.15; // continuidad
    const minC = cfg.margin + gap / 2;
    const maxC = size.h - cfg.margin - gap / 2;
    return Math.max(minC, Math.min(maxC, blended));
  };

  // Reset cuando entras a READY o cambia tamaño
  useEffect(() => {
    if (gameState !== "ready") return;
    const y0 = size.h / 2;
    setBirdY(y0);
    birdYRef.current = y0;
    birdVel.current = 0;
    setScore(0);
    initCave();
    lastTRef.current = null;
  }, [gameState, size]); // eslint-disable-line

  // Controles de input (hold-to-fly)
  useEffect(() => {
  const pressStart = () => {
    if (gameState === "dead") return;
    if (gameState === "ready") setGameState("running");
    inputActive.current = true;
  };
  const pressEnd = () => {
    inputActive.current = false;
  };

  // Handlers tipados
      const onMouseDown = (e: MouseEvent) => { e.preventDefault(); pressStart(); };
      const onMouseUp = (e: MouseEvent) => { e.preventDefault(); pressEnd(); };
      const onMouseLeave = (e: MouseEvent) => { e.preventDefault(); pressEnd(); };

      const onTouchStart = (e: TouchEvent) => { e.preventDefault(); pressStart(); };
      const onTouchEnd = (e: TouchEvent) => { e.preventDefault(); pressEnd(); };
      const onTouchCancel = (e: TouchEvent) => { e.preventDefault(); pressEnd(); };

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.code === "Space" || e.code === "ArrowUp") {
          e.preventDefault();
          pressStart();
        }
        if (gameState === "dead" && (e.code === "Enter" || e.code === "Space")) {
          e.preventDefault();
          restart();
        }
      };
      const onKeyUp = (e: KeyboardEvent) => {
        if (e.code === "Space" || e.code === "ArrowUp") {
          e.preventDefault();
          pressEnd();
        }
      };

      const wrap = wrapRef.current;
      if (!wrap) return;

      // ⬇️ sin any, con tipos correctos
      wrap.addEventListener("mousedown", onMouseDown, { passive: false });
      wrap.addEventListener("mouseup", onMouseUp, { passive: false });
      wrap.addEventListener("mouseleave", onMouseLeave, { passive: false });
      wrap.addEventListener("touchstart", onTouchStart, { passive: false });
      wrap.addEventListener("touchend", onTouchEnd, { passive: false });
      wrap.addEventListener("touchcancel", onTouchCancel, { passive: false });
      window.addEventListener("keydown", onKeyDown, { passive: false });
      window.addEventListener("keyup", onKeyUp, { passive: false });

      return () => {
        wrap.removeEventListener("mousedown", onMouseDown);
        wrap.removeEventListener("mouseup", onMouseUp);
        wrap.removeEventListener("mouseleave", onMouseLeave);
        wrap.removeEventListener("touchstart", onTouchStart);
        wrap.removeEventListener("touchend", onTouchEnd);
        wrap.removeEventListener("touchcancel", onTouchCancel);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      };
    }, [gameState]);

  // Restart / kill
  const restart = () => setGameState("ready");
  const kill = () => {
    setGameState("dead");
    const nb = Math.max(best, score);
    localStorage.setItem(LS_BEST_KEY, String(nb));
    setBest(nb);
  };

  // Gap y velocidad dinámicos por score
  // Gap con "bono de arranque": +60px al inicio, se reduce 6px por punto durante los primeros 10 puntos
    const gapForScore = (s: number) => {
  const introBonus = Math.max(0, 10 - s) * 6; // 60px extra al empezar
  return Math.max(cfg.minGap, cfg.baseGap + introBonus - s * 2.2);
    };
  const speedForScore = (s: number) => cfg.baseSpeed + s * 1.6;

  // Bucle principal
  useEffect(() => {
    if (gameState === "dead") return;

    const loop = (t: number) => {
      const last = lastTRef.current ?? t;
      const dtMs = Math.min(40, t - last);
      lastTRef.current = t;

      if (gameState === "running") {
        const dt = dtMs / 1000;
        const r = cfg.birdRadius;

        // Física: hold-to-fly (aceleración hacia arriba mientras mantienes)
        const acc = inputActive.current ? -cfg.liftAcc : cfg.gravity;
        birdVel.current += acc * dt;
        // Limita velocidad para no marear
        const maxVy = size.h * 2.2;
        birdVel.current = Math.max(-maxVy, Math.min(maxVy, birdVel.current));

        let y = birdYRef.current + birdVel.current * dt;

        // techo/suelo
        if (y - r <= 0) { y = r; birdVel.current = 0; }
        if (y + r >= size.h) { y = size.h - r; setBirdY(y); birdYRef.current = y; kill(); }
        birdYRef.current = y;
        setBirdY(y);

        // Avance de scroll y cueva
        const v = speedForScore(score);
        scrollXRef.current += v * dt;
        distanceRef.current += v * dt;
        const newScore = Math.floor(distanceRef.current / 80); // 1 punto cada 80px
        if (newScore !== score) setScore(newScore);

        // Cuando pasamos un "slice", corremos columnas y generamos nuevas
        while (scrollXRef.current >= cfg.slice) {
          scrollXRef.current -= cfg.slice;
          const gap = gapForScore(score);
          const lastCenter = centersRef.current[centersRef.current.length - 1] ?? size.h / 2;
          centersRef.current.shift();
          centersRef.current.push(genNextCenter(lastCenter, gap));
        }

        // Colisión con paredes de cueva en la posición del pájaro
        const birdX = size.w * 0.22; // un poco a la izquierda
        const columnIndex = Math.max(0, Math.min(centersRef.current.length - 1, Math.floor((birdX + scrollXRef.current) / cfg.slice)));
        const center = centersRef.current[columnIndex] ?? size.h / 2;
        const gapNow = gapForScore(score);
        const topWall = center - gapNow / 2;
        const bottomWall = center + gapNow / 2;
        const safeTop = topWall + r;
        const safeBottom = bottomWall - r;
        const yC = birdYRef.current;
        if (yC < safeTop || yC > safeBottom) {
          kill();
        }
      }

      tickRef.current = requestAnimationFrame(loop);
    };

    tickRef.current = requestAnimationFrame(loop);
    return () => {
      if (tickRef.current) cancelAnimationFrame(tickRef.current);
      lastTRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, size, cfg, score]);

  // Render
  const birdX = size.w * 0.22;
  const birdRotation = Math.max(-35, Math.min(60, birdVel.current * 0.06));
  const gapNow = gapForScore(score);

  // Numero de columnas visibles para pintar
  const visibleCols = Math.ceil(size.w / cfg.slice) + 2;

  return (
    <div ref={wrapRef} className="w-full select-none">
      <div
        className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-[#040b1e] via-[#0a1b3d] to-[#050b1e] shadow-[0_0_60px_rgba(0,255,255,.1)]"
        style={{ width: "100%", height: size.h }}
      >
        {/* Fondo */}
        <ParallaxBackground speed={0.6} />
        <ParallaxBackground speed={0.95} />

        {/* HUD */}
        <div className="absolute top-4 left-4 z-20 text-white/90 text-sm sm:text-base bg-black/20 px-3 py-1 rounded-md">
          Puntaje: <span className="font-bold text-cyan-300 text-lg">{score}</span>
        </div>
        <div className="absolute top-4 right-4 z-20 text-white/70 text-sm sm:text-base bg-black/20 px-3 py-1 rounded-md">
          Mejor: <span className="font-semibold text-amber-300 text-lg">{Math.max(best, score)}</span>
        </div>

        {/* Paredes de la cueva (columnas) */}
        <div className="absolute inset-0 z-10">
          {Array.from({ length: visibleCols }).map((_, i) => {
            // x real en pantalla para esta columna
            const x = i * cfg.slice - scrollXRef.current;
            const idx = i;
            const center = centersRef.current[idx] ?? size.h / 2;
            const topH = Math.max(0, center - gapNow / 2);
            const botH = Math.max(0, size.h - (center + gapNow / 2));
            return (
              <React.Fragment key={i}>
                {/* techo */}
                <div
                  className="absolute top-0 rounded-b-xl border-2 border-cyan-400/30 bg-gradient-to-b from-cyan-900/40 to-indigo-900/50"
                  style={{ left: x, width: cfg.slice + 1, height: topH }}
                />
                {/* piso */}
                <div
                  className="absolute bottom-0 rounded-t-xl border-2 border-cyan-400/30 bg-gradient-to-t from-cyan-900/40 to-indigo-900/50"
                  style={{ left: x, width: cfg.slice + 1, height: botH }}
                />
              </React.Fragment>
            );
          })}
        </div>

        {/* Personaje */}
        <motion.div
          className="absolute z-20"
          style={{
            left: birdX - cfg.birdRadius,
            top: birdY - cfg.birdRadius,
            width: cfg.birdRadius * 2,
            height: cfg.birdRadius * 2,
          }}
          animate={{ rotate: birdRotation }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <img src={Personaje} alt="Kun" className="w-full h-full drop-shadow-lg" />
        </motion.div>

        {/* Línea base */}
        <div className="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-b from-transparent to-white/10" />

        {/* Overlays */}
        <AnimatePresence>
          {gameState !== "running" && (
            <motion.div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {gameState === "ready" ? (
                <div className="text-center">
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-2 drop-shadow-lg">
                    Mantén pulsado para volar
                  </h2>
                  <p className="text-white/80 text-sm">Clic/Touch/Space/↑ (suelta para descender)</p>
                </div>
              ) : (
                <motion.div
                  className="text-center bg-slate-900/50 border border-white/10 rounded-2xl p-8 shadow-2xl"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-3">Game Over</h2>
                  <div className="text-white/80 mb-6 text-lg">
                    Puntaje: <span className="text-cyan-300 font-bold">{score}</span> · Mejor:{" "}
                    <span className="text-amber-300 font-bold">{Math.max(best, score)}</span>
                  </div>
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={restart}
                      className="px-6 py-2 rounded-md font-semibold border-2 border-cyan-400 text-cyan-300 hover:bg-cyan-400/10 transition"
                    >
                      Reintentar
                    </button>
                    {onTerminar && (
                      <button
                        onClick={onTerminar}
                        className="px-6 py-2 rounded-md font-semibold bg-green-500 hover:bg-green-600 text-white transition"
                      >
                        Continuar
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CaveFlyer;
