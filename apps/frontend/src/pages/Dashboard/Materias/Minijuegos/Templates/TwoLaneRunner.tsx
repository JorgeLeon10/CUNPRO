import React, { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ====================== Tipos & Constantes ====================== */
type Props = { onTerminar?: () => void };
type Size = { w: number; h: number };
type Lane = "left" | "right";
type Obstacle = { id: number; lane: Lane; y: number; h: number };

const LS_BEST_KEY = "twolane_best";
const INVULN_ON_START_MS = 800;

/* ====================== Fondo Parallax ====================== */
const ParallaxBackground = ({ speed }: { speed: number }) => {
  useEffect(() => {
    const id = "twolane-kf";
    if (!document.getElementById(id)) {
      const style = document.createElement("style");
      style.id = id;
      style.innerHTML = `
        @keyframes auroraShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes starDrift  { from{transform:translateX(0)} to{transform:translateX(-200px)} }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const auroraDur = `${Math.max(30 / speed, 12).toFixed(1)}s`;
  const starsDur  = `${Math.max(120 / speed, 20).toFixed(1)}s`;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-400/20 blur-3xl rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-400/20 blur-3xl rounded-full" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            `radial-gradient(80% 100% at 50% 120%, rgba(4,197,255,0.06) 0%, rgba(0,0,0,0) 70%),
             radial-gradient(60% 80% at 20% 20%,  rgba(120,0,255,0.10) 0%, rgba(0,0,0,0) 60%),
             radial-gradient(60% 80% at 80% 30%,  rgba(0,255,245,0.08) 0%, rgba(0,0,0,0) 60%)`,
          backgroundSize: "200% 200%",
          animation: `auroraShift ${auroraDur} ease-in-out infinite`,
          mixBlendMode: "screen",
        }}
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            `radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,.9) 50%, transparent 51%),
             radial-gradient(1.6px 1.6px at 180px 120px, rgba(255,255,255,.7) 50%, transparent 51%),
             radial-gradient(1.8px 1.8px at 360px 60px, rgba(255,255,255,.8) 50%, transparent 51%)`,
          backgroundSize: "220px 220px",
        }}
      >
        <div className="absolute inset-0" style={{ animation: `starDrift ${starsDur} linear infinite` }} />
      </div>
    </div>
  );
};

/* ====================== Juego ====================== */
const TwoLaneRunner: React.FC<Props> = ({ onTerminar }) => {
  /* ----- Layout responsivo ----- */
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ w: 800, h: 450 });

  useEffect(() => {
    const r = () => {
      const el = wrapRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = Math.round(Math.max(320, Math.min((w * 9) / 16, 540)));
      setSize({ w, h });
    };
    r();
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
  }, []);

  /* ----- Config dependiente del tamaño ----- */
  const cfg = useMemo(() => {
    const laneXLeft  = Math.round(size.w * 0.32);
    const laneXRight = Math.round(size.w * 0.68);
    const playerR    = Math.round(size.h * 0.035);
    const playerY    = Math.round(size.h * 0.14);     // jugador en el 14% inferior
    const obstacleW  = Math.max(56, Math.round(size.w * 0.22));
    return {
      laneXLeft,
      laneXRight,
      playerR,
      playerY,
      obstacleW,
      baseSpeed: Math.max(220, Math.round(size.h * 0.55)),   // px/s
      speedInc: 4.5,                                         // por punto
      spawnEveryBase: 880,                                   // ms
      spawnEveryMin: 420,                                    // ms
      spawnBufferTop: Math.round(size.h * 0.35),             // distancia segura al iniciar
      obstacleHMin: Math.max(22, Math.round(size.h * 0.045)),
      obstacleHMax: Math.max(34, Math.round(size.h * 0.07)),
      hitTolX: Math.round(size.w * 0.02),                    // tolerancia horizontal
    };
  }, [size]);

  /* ----- Estado y refs ----- */
  const [gameState, setGameState] = useState<"ready" | "running" | "dead">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(LS_BEST_KEY) || 0));

  const [lane, setLane] = useState<Lane>("left");
  const laneRef = useRef<Lane>("left");

  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const lastSpawnRef = useRef<number>(0);  // tiempo en ms del rAF (t)
  const spawnIdRef = useRef<number>(1);

  const rafRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);
  const invulnUntilRef = useRef<number>(0); // en ms (performance.now)

  /* ----- Helpers ----- */
  const resetGame = () => {
    setLane("left");
    laneRef.current = "left";
    setScore(0);

    // Obstáculo inicial (apenas arriba de pantalla, aparecerá a los ~1-2s)
    const h0 = Math.round((cfg.obstacleHMin + cfg.obstacleHMax) / 2);
    const first: Obstacle = {
      id: spawnIdRef.current++,
      lane: Math.random() < 0.5 ? "left" : "right",
      y: size.h + cfg.spawnBufferTop,
      h: h0,
    };
    obstaclesRef.current = [first];
    setObstacles([first]);

    lastSpawnRef.current = -1e9; // forzar que el primer spawn ocurra pronto usando el reloj del rAF
    invulnUntilRef.current = performance.now() + INVULN_ON_START_MS;
    lastTRef.current = null;
  };

  useEffect(() => {
    if (gameState !== "ready") return;
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, size]);

  const toggleLane = () => {
    if (gameState === "dead") return;
    if (gameState === "ready") setGameState("running");

    const next: Lane = laneRef.current === "left" ? "right" : "left";
    laneRef.current = next;
    setLane(next);
    setScore((s) => s + 1);

    // micro invulnerabilidad al cambiar de carril
    invulnUntilRef.current = Math.max(invulnUntilRef.current, performance.now() + 120);
  };

  /* ----- Inputs ----- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "Enter") {
        e.preventDefault();
        toggleLane();
      }
      if (gameState === "dead" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        setGameState("ready");
      }
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  }, [gameState]);

  /* ----- Loop principal ----- */
  useEffect(() => {
    if (gameState === "dead") return;

    const loop = (t: number) => {
      const last = lastTRef.current ?? t;
      const dt = Math.min(40, t - last) / 1000;
      lastTRef.current = t;

      if (gameState === "running") {
        const v = cfg.baseSpeed + cfg.speedInc * score;

        // mover obstáculos (fuente de verdad en ref)
        const moved = obstaclesRef.current
          .map((o) => ({ ...o, y: o.y - v * dt }))
          .filter((o) => o.y + o.h > 0);

        obstaclesRef.current = moved;
        setObstacles(moved);

        // spawns usando el mismo reloj del rAF (t)
        const spawnEvery = Math.max(cfg.spawnEveryMin, cfg.spawnEveryBase - score * 10);
        if (t - lastSpawnRef.current >= spawnEvery) {
          lastSpawnRef.current = t;
          const laneSpawn: Lane = Math.random() < 0.5 ? "left" : "right";
          const h = Math.round(cfg.obstacleHMin + Math.random() * (cfg.obstacleHMax - cfg.obstacleHMin));
          const y = size.h + h + 40;
          const newObs: Obstacle = { id: spawnIdRef.current++, lane: laneSpawn, y, h };
          const arr = [...obstaclesRef.current, newObs];
          obstaclesRef.current = arr;
          setObstacles(arr);
        }

        // colisiones (si no invulnerable)
        const now = performance.now();
        if (now >= invulnUntilRef.current) {
          const myX = laneRef.current === "left" ? cfg.laneXLeft : cfg.laneXRight;
          const pLeft = myX - cfg.obstacleW / 2;
          const pRight = myX + cfg.obstacleW / 2;

          const hit = obstaclesRef.current.some((o) => {
            if (o.lane !== laneRef.current) return false;
            const oBottom = o.y - o.h;
            const oTop = o.y;
            const overlapY = !(oTop < cfg.playerY - cfg.playerR || oBottom > cfg.playerY + cfg.playerR);
            if (!overlapY) return false;
            const oX = o.lane === "left" ? cfg.laneXLeft : cfg.laneXRight;
            const oLeft = oX - cfg.obstacleW / 2 - cfg.hitTolX;
            const oRight = oX + cfg.obstacleW / 2 + cfg.hitTolX;
            return !(oRight < pLeft || oLeft > pRight);
          });

          if (hit) {
            setGameState("dead");
            const nb = Math.max(best, score);
            setBest(nb);
            localStorage.setItem(LS_BEST_KEY, String(nb));
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
            return;
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTRef.current = null;
    };
  }, [gameState, size, cfg, score, best]);



  /* ----- Render ----- */
  const playerX = lane === "left" ? cfg.laneXLeft : cfg.laneXRight;

  const lanesStyle: CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
  };

  return (
    <div
      ref={wrapRef}
      className="w-full select-none"
      onMouseDown={toggleLane}
      onTouchStart={(e) => { e.preventDefault(); toggleLane(); }}
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-[#040b1e] via-[#0a1b3d] to-[#050b1e] shadow-[0_0_60px_rgba(0,255,255,.1)]"
        style={{ width: "100%", height: size.h }}
      >
        {/* Fondo */}
        <ParallaxBackground speed={0.8} />

        {/* HUD */}
        <div className="absolute top-4 left-4 z-30 text-white/90 text-sm sm:text-base bg-black/25 px-3 py-1 rounded-md">
          Puntaje: <span className="font-bold text-cyan-300 text-lg">{score}</span>
        </div>
        <div className="absolute top-4 right-4 z-30 text-white/70 text-sm sm:text-base bg-black/25 px-3 py-1 rounded-md">
          Mejor: <span className="font-semibold text-amber-300 text-lg">{Math.max(best, score)}</span>
        </div>

        {/* Carriles */}
        <div style={lanesStyle} className="z-10">
          {/* guías visuales de carriles */}
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/30"
            style={{ left: cfg.laneXLeft }}
          />
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/30"
            style={{ left: cfg.laneXRight }}
          />

        {/* Obstáculos (más visibles) */}
        {obstacles.map((o) => {
          const x = o.lane === "left" ? cfg.laneXLeft : cfg.laneXRight;
          return (
            <div
              key={o.id}
              className="absolute rounded-lg border-2 border-rose-300/70 bg-rose-500/60 shadow-[0_0_16px_rgba(244,63,94,.5)]"
              style={{
                width: cfg.obstacleW,
                height: o.h,
                left: x - cfg.obstacleW / 2,
                bottom: o.y - o.h,
              }}
            />
          );
        })}

          {/* Jugador */}
          <motion.div
            className="absolute rounded-full bg-cyan-300 border border-white/30 shadow-[0_0_18px_rgba(0,255,255,.6)]"
            style={{
              left: playerX - cfg.playerR,
              bottom: cfg.playerY - cfg.playerR,
              width: cfg.playerR * 2,
              height: cfg.playerR * 2,
            }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
          />
        </div>

        {/* Overlay */}
        <AnimatePresence>
          {gameState !== "running" && (
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {gameState === "ready" ? (
                <div className="text-center">
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-2 drop-shadow-lg">
                    ¡Toca o presiona Space para cambiar de carril!
                  </h2>
                  <p className="text-white/80 text-sm">Evita los bloques que bajan. Cada cambio suma 1 punto.</p>
                </div>
              ) : (
                <motion.div
                  className="text-center bg-slate-900/50 border border-white/10 rounded-2xl p-8 shadow-2xl"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-3">Game Over</h2>
                  <div className="text-white/80 mb-6 text-lg">
                    Puntaje: <span className="text-cyan-300 font-bold">{score}</span> · Mejor:{" "}
                    <span className="text-amber-300 font-bold">{Math.max(best, score)}</span>
                  </div>
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={() => setGameState("ready")}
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

export default TwoLaneRunner;
