import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Personaje from "@/assets/images/PersonajePose2.svg"; 

type Props = { onTerminar?: () => void };
type Pipe = { x: number; gapY: number; passed: boolean };
type Size = { w: number; h: number };

const LS_BEST_KEY = "flappykun_best";

// --- Fondo con Parallax (Aurora + estrellas + glow) ---
const ParallaxBackground = ({ speed }: { speed: number }) => {
  // Inyecta keyframes necesarios 
  useEffect(() => {
    const id = "flappykun-aurora-kf";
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
          from { background-position:   0px 0; }
          to   { background-position: -600px 0; }
        }
        @keyframes bgScrollFast {
          from { background-position:   0px 0; }
          to   { background-position: -800px 0; }
            `;
      document.head.appendChild(style);
    }
  }, []);

  // Duraciones relativas a la "velocidad" que le pases
  const auroraDur = `${Math.max(30 / speed, 12).toFixed(1)}s`;
  const starsDur  = `${Math.max(120 / speed, 20).toFixed(1)}s`;

   return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Glow suave en esquinas */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-400/20 blur-3xl rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-400/20 blur-3xl rounded-full" />

      {/* Capa Aurora (degradados animados) */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            `radial-gradient(80% 100% at 50% 120%, rgba(4,197,255,0.06) 0%, rgba(0,0,0,0) 70%),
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

      {/* Capa Estrellas sutil (se mueve lentamente) */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            `radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0) 51%),
             radial-gradient(1.5px 1.5px at 80px 120px, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0) 51%),
             radial-gradient(1.8px 1.8px at 160px 60px, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 51%),
             radial-gradient(1.2px 1.2px at 240px 180px, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0) 51%)`,
          backgroundSize: "200px 200px, 200px 200px, 200px 200px, 200px 200px",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ animation: `starDrift ${starsDur} linear infinite` }}
        />
      </div>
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

{/* Capa Colinas — scroll un poco más rápido (parallax) */}
<div
  className="absolute inset-x-0 bottom-0 h-1/3 opacity-35"
  style={{
    backgroundImage:
      `url("data:image/svg+xml;utf8,` +
      `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='180' viewBox='0 0 800 180'>` +
      `  <path d='M0 120 C 80 80, 160 140, 240 110 C 320 90, 400 140, 480 115 C 560 95, 640 130, 720 110 L 800 180 L 0 180 Z' fill='%2307223a' fill-opacity='0.55'/>` +
      `</svg>")`,
    backgroundRepeat: "repeat-x",
    backgroundSize: "800px 100%",
    animation: `bgScrollFast ${Math.max(45 / speed, 16).toFixed(1)}s linear infinite`,
  }}
/>
    </div>
  );
};


const FlappyKun: React.FC<Props> = ({ onTerminar }) => {
  // ----- Layout y configuración (manteniendo tus valores visuales) -----
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ w: 800, h: 450 });

  useEffect(() => {
    const resize = () => {
      const el = wrapRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = Math.round(Math.max(320, Math.min((w * 9) / 16, 540)));
      setSize({ w, h });
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const cfg = useMemo(() => {
    const pipeWidth = Math.max(56, Math.min(80, Math.round(size.w * 0.08)));
    return {
      gravity: 1800,
      jumpVel: -520,
      baseSpeed: 240,
      pipeWidth,
      spawnEvery: 1300,
      baseGap: Math.max(130, Math.min(230, Math.round(size.h * 0.33))),
      minGap: Math.max(100, Math.round(size.h * 0.22)),
      birdRadius: Math.max(18, Math.min(24, Math.round(size.h * 0.05))), // un poco más grande para tu imagen
      hTol: 1.5, // tolerancia horizontal
    };
  }, [size]);

  // ----- Estado y refs (física y juego) -----
  const [gameState, setGameState] = useState<"ready" | "running" | "dead">("ready");
  const [birdY, setBirdY] = useState(size.h / 2);
  const birdYRef = useRef(size.h / 2);
  const birdVel = useRef(0);
  const pipes = useRef<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(LS_BEST_KEY) || 0));
  const tickRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);
  const spawnTimerRef = useRef(0);

  // Reset al entrar en READY o cambiar de tamaño
  useEffect(() => {
    if (gameState !== "ready") return;
    const y0 = size.h / 2;
    setBirdY(y0);
    birdYRef.current = y0;
    birdVel.current = 0;
    pipes.current = [];
    setScore(0);
    spawnTimerRef.current = 0;
    lastTRef.current = null;
  }, [gameState, size]);

  // ----- Helpers del juego -----
  const flap = () => {
    if (gameState === "dead") return;
    if (gameState === "ready") setGameState("running");
    birdVel.current = cfg.jumpVel;
  };

  const addPipe = () => {
    const margin = Math.round(size.h * 0.15);
    const gapY = Math.floor(Math.random() * (size.h - margin * 2)) + margin;
    pipes.current.push({ x: size.w + cfg.pipeWidth, gapY, passed: false });
  };

  const gapForScore = (s: number) => Math.max(cfg.minGap, cfg.baseGap - s * 4);
  const speedForScore = (s: number) => cfg.baseSpeed + s * 2.5;

  const kill = () => {
    setGameState("dead");
    const nb = Math.max(best, score);
    setBest(nb);
    localStorage.setItem(LS_BEST_KEY, String(nb));
  };

  const restart = () => {
    setGameState("ready");
  };

  // ----- Bucle principal (rAF) -----
  useEffect(() => {
    if (gameState === "dead") return;

    const loop = (t: number) => {
      const last = lastTRef.current ?? t;
      const dtMs = Math.min(40, t - last); // cap delta ms
      lastTRef.current = t;

      if (gameState === "running") {
        const dt = dtMs / 1000;
        const r = cfg.birdRadius;

        // Física del pájaro con refs (evita desfase de estado)
        birdVel.current += cfg.gravity * dt;
        let y = birdYRef.current + birdVel.current * dt;

        // choque con techo/suelo (clamp y muere al suelo)
        if (y - r <= 0) { y = r; birdVel.current = 0; }
        if (y + r >= size.h) { y = size.h - r; setBirdY(y); birdYRef.current = y; kill(); }
        birdYRef.current = y;
        setBirdY(y);

        // Spawning
        spawnTimerRef.current += dtMs;
        if (spawnTimerRef.current >= cfg.spawnEvery) {
          spawnTimerRef.current = 0;
          addPipe();
        }

        // Movimiento de tubos y colisiones
        const v = speedForScore(score);
        const gap = gapForScore(score);
        const newPipes: Pipe[] = [];
        const birdX = size.w * 0.2;
        const birdLeft = birdX - r;
        const birdRight = birdX + r;

        for (const p of pipes.current) {
          p.x -= v * dt;

          // Puntaje al pasar por el centro del pipe
          if (!p.passed && p.x + cfg.pipeWidth < birdLeft) {
            p.passed = true;
            setScore((s) => s + 1);
          }

          // Colisión precisa con banda segura
          const pipeLeft = p.x - cfg.hTol;
          const pipeRight = p.x + cfg.pipeWidth + cfg.hTol;
          const overlapX = birdRight > pipeLeft && birdLeft < pipeRight;

          if (overlapX) {
            const gapTop = p.gapY - gap / 2;
            const gapBottom = p.gapY + gap / 2;
            const safeTop = gapTop + r;
            const safeBottom = gapBottom - r;
            const yC = birdYRef.current;
            if (yC < safeTop || yC > safeBottom) {
              kill();
            }
          }

          if (p.x + cfg.pipeWidth > -40) newPipes.push(p);
        }
        pipes.current = newPipes;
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

  // ----- Controles (teclado) -----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        flap();
      }
      if (gameState === "dead" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        restart();
      }
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  // ----- Render (manteniendo tu UI) -----
  const birdX = size.w * 0.2; // un poco más a la izquierda como pediste
  const birdRotation = Math.max(-30, Math.min(90, birdVel.current * 0.1));

  return (
    <div
      ref={wrapRef}
      className="w-full"
      onMouseDown={flap}
      onTouchStart={(e) => { e.preventDefault(); flap(); }}
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-[#040b1e] via-[#0a1b3d] to-[#050b1e] shadow-[0_0_60px_rgba(0,255,255,.1)]"
        style={{ width: "100%", height: size.h }}
      >
        {/* Fondo con Parallax (tu diseño) */}
        <ParallaxBackground speed={0.5} />
        <ParallaxBackground speed={0.8} />

        {/* HUD (tu diseño) */}
        <div className="absolute top-4 left-4 z-20 text-white/90 text-sm sm:text-base bg-black/20 px-3 py-1 rounded-md">
          Puntaje: <span className="font-bold text-cyan-300 text-lg">{score}</span>
        </div>
        <div className="absolute top-4 right-4 z-20 text-white/70 text-sm sm:text-base bg-black/20 px-3 py-1 rounded-md">
          Mejor: <span className="font-semibold text-amber-300 text-lg">{Math.max(best, score)}</span>
        </div>

        {/* Personaje (tu img + rotación) */}
        <motion.div
          className="absolute z-20"
          style={{
            left: birdX - cfg.birdRadius,
            top: birdY - cfg.birdRadius,
            width: cfg.birdRadius * 2,
            height: cfg.birdRadius * 2,
          }}
          animate={{ rotate: birdRotation }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <img src={Personaje} alt="Kun" className="w-full h-full drop-shadow-lg" />
        </motion.div>

        {/* Tubos (tu diseño) */}
        {pipes.current.map((p, i) => {
          const gap = gapForScore(score);
          return (
            <React.Fragment key={i}>
              <div
                className="absolute z-10 rounded-b-xl border-2 border-cyan-400/50 bg-gradient-to-b from-cyan-900/50 to-indigo-900/50 shadow-lg"
                style={{
                  left: p.x, top: 0, width: cfg.pipeWidth,
                  height: Math.max(0, p.gapY - gap / 2),
                }}
              />
              <div
                className="absolute z-10 rounded-t-xl border-2 border-cyan-400/50 bg-gradient-to-t from-cyan-900/50 to-indigo-900/50 shadow-lg"
                style={{
                  left: p.x, bottom: 0, width: cfg.pipeWidth,
                  height: Math.max(0, size.h - (p.gapY + gap / 2)),
                }}
              />
            </React.Fragment>
          );
        })}

        {/* Línea base sutil (tu diseño) */}
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-b from-transparent to-black/20" />

        {/* Overlays (tu diseño) */}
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
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-2 drop-shadow-lg">¡Toca para volar!</h2>
                  <p className="text-white/80 text-sm">Clic, tocar, Space o ↑ para saltar</p>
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

export default FlappyKun;
