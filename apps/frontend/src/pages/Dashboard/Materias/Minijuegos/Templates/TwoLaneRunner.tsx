// src/pages/Dashboard/Materias/Minijuegos/templates/TwoLaneRunner.tsx
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MinijuegoCommonProps } from "../minijuego.registry";

/* ====================== Tipos & Constantes ====================== */
type Props = MinijuegoCommonProps;
type Size = { w: number; h: number };
type Lane = "left" | "right";
type Obstacle = { id: number; lane: Lane; yTop: number; h: number; w: number };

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
  const starsDur = `${Math.max(120 / speed, 20).toFixed(1)}s`;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-400/20 blur-3xl rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-400/20 blur-3xl rounded-full" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: `radial-gradient(80% 100% at 50% 120%, rgba(4,197,255,0.06) 0%, rgba(0,0,0,0) 70%),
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
          backgroundImage: `radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,.9) 50%, transparent 51%),
             radial-gradient(1.6px 1.6px at 180px 120px, rgba(255,255,255,.7) 50%, transparent 51%),
             radial-gradient(1.8px 1.8px at 360px 60px, rgba(255,255,255,.8) 50%, transparent 51%)`,
          backgroundSize: "220px 220px",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ animation: `starDrift ${starsDur} linear infinite` }}
        />
      </div>
    </div>
  );
};

/* ====================== Juego ====================== */
const TwoLaneRunner: React.FC<Props> = ({ onLoseLife, onGameStart }) => {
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
    const laneXLeft = Math.round(size.w * 0.32);
    const laneXRight = Math.round(size.w * 0.68);
    const laneGap = Math.max(20, laneXRight - laneXLeft);

    const baseObstacleW = Math.max(56, Math.round(size.w * 0.22));
    const maxAllowed = Math.max(24, laneGap - Math.round(size.w * 0.04) - 8);
    const obstacleW = Math.min(baseObstacleW, maxAllowed);

    const playerR = Math.round(size.h * 0.035);
    const playerY = Math.round(size.h * 0.14);

    return {
      laneXLeft,
      laneXRight,
      laneGap,
      playerR,
      playerY,
      obstacleWBase: obstacleW,
      baseSpeed: Math.max(240, Math.round(size.h * 0.60)),
      speedInc: 6.0,
      spawnEveryBase: 820, // ms
      spawnEveryMin: 320,  // ms
      spawnBufferTop: Math.round(size.h * 0.35),
      obstacleHMin: Math.max(26, Math.round(size.h * 0.05)),
      obstacleHMax: Math.max(40, Math.round(size.h * 0.08)),
      hitTolX: Math.max(0, Math.round(size.w * 0.012)),
    };
  }, [size]);

  /* ----- Estado y refs ----- */
  const [gameState, setGameState] = useState<"ready" | "running">("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() =>
    Number(localStorage.getItem(LS_BEST_KEY) || 0),
  );

  const [lane, setLane] = useState<Lane>("left");
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);

  // Refs para el loop
  const laneRef = useRef<Lane>("left");
  const obstaclesRef = useRef<Obstacle[]>([]);
  const lastSpawnRef = useRef<number>(0);
  const lastTopByLaneRef = useRef<{ left: number; right: number }>({
    left: -Infinity,
    right: -Infinity,
  });
  const spawnIdRef = useRef<number>(1);
  const rafRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);
  const invulnUntilRef = useRef<number>(0);
  const gameStateRef = useRef<typeof gameState>(gameState);
  const scoreRef = useRef<number>(score);
  const bestRef = useRef<number>(best);
  const cfgRef = useRef(cfg);
  const sizeRef = useRef(size);
  const runStartMsRef = useRef<number>(performance.now());
  const surgeUntilRef = useRef<number>(0);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { bestRef.current = best; }, [best]);
  useEffect(() => { cfgRef.current = cfg; sizeRef.current = size; }, [cfg, size]);

  /* ----- Dificultad + Fairness ----- */
  const getDifficulty = (nowMs: number) => {
    const tSec = Math.max(0, (nowMs - runStartMsRef.current) / 1000);
    return Math.min(1 + tSec / 12 + scoreRef.current * 0.03, 6);
  };

  // “tiempo mínimo” para poder cambiar de carril y posicionarse
  const getMinGapPx = (v: number, d: number) => {
    const baseT = 0.52;                  // s base
    const t = Math.max(0.40, baseT - 0.03 * (d - 1)); // más difícil ⇒ menos gap, pero nunca imposible
    return v * t;                         // píxeles
  };

  const scheduleSurgeMaybe = (nowMs: number, d: number) => {
    if (nowMs < surgeUntilRef.current) return;
    const p = Math.min(0.1 + 0.05 * (d - 1), 0.45);
    if (Math.random() < p) surgeUntilRef.current = nowMs + 3000;
  };

  /* ----- Helpers ----- */
  const resetGame = () => {
    const C = cfgRef.current;
    const S = sizeRef.current;

    setLane("left");
    laneRef.current = "left";
    setScore(0);
    runStartMsRef.current = performance.now();
    surgeUntilRef.current = 0;

    const h0 = Math.round((C.obstacleHMin + C.obstacleHMax) / 2);
    const first: Obstacle = {
      id: spawnIdRef.current++,
      lane: Math.random() < 0.5 ? "left" : "right",
      yTop: S.h + C.spawnBufferTop,
      h: h0,
      w: C.obstacleWBase,
    };
    obstaclesRef.current = [first];
    setObstacles([first]);

    lastTopByLaneRef.current = { left: first.lane === "left" ? first.yTop : -Infinity,
                                 right: first.lane === "right" ? first.yTop : -Infinity };

    lastSpawnRef.current = -1e9;
    invulnUntilRef.current = performance.now() + INVULN_ON_START_MS;
    lastTRef.current = null;
  };

  useEffect(() => {
    if (gameState !== "ready") return;
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, size]);

  const toggleLane = () => {
    if (gameStateRef.current === "ready") {
      setGameState("running");
      runStartMsRef.current = performance.now();
      onGameStart?.();             // <-- avisa al contenedor que arranque su cronómetro
    }
    const next: Lane = laneRef.current === "left" ? "right" : "left";
    laneRef.current = next;
    setLane(next);
    setScore((s) => s + 1);

    const now = performance.now();
    const d = getDifficulty(now);
    const extra = Math.max(40, 140 - d * 20);
    invulnUntilRef.current = Math.max(invulnUntilRef.current, now + extra);
  };

  /* ----- Inputs ----- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.code === "Space" ||
        e.code === "ArrowUp" ||
        e.code === "ArrowLeft" ||
        e.code === "ArrowRight" ||
        e.code === "Enter"
      ) {
        e.preventDefault();
        toggleLane();
      }
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ----- Loop principal (estable + fairness) ----- */
  useEffect(() => {
    const loop = (t: number) => {
      const last = lastTRef.current ?? t;
      const dt = Math.min(40, t - last) / 1000; // s
      lastTRef.current = t;

      if (gameStateRef.current === "running") {
        const C = cfgRef.current;
        const S = sizeRef.current;

        const d = getDifficulty(performance.now());
        const surgeMul = performance.now() < surgeUntilRef.current ? 1.35 : 1;

        const v =
          (C.baseSpeed * (1 + 0.22 * (d - 1)) + C.speedInc * scoreRef.current) *
          surgeMul;

        // mover y limpiar
        const moved = obstaclesRef.current
          .map((o) => ({ ...o, yTop: o.yTop - v * dt }))
          .filter((o) => o.yTop + o.h > 0);
        obstaclesRef.current = moved;
        setObstacles(moved);

        // —— SPAWN con garantías ——
        const minGapPx = getMinGapPx(v, d);
        const minSameLanePx = minGapPx * 0.8; // el mismo carril exige un poco menos
        const minCrossLanePx = minGapPx;      // entre carriles mantenemos el gap completo

        const spawnEvery =
          Math.max(C.spawnEveryMin, C.spawnEveryBase - d * 140 - scoreRef.current * 8) /
          surgeMul;

        if (t - lastSpawnRef.current >= spawnEvery) {
          lastSpawnRef.current = t;

          const wFactor = Math.min(1 + 0.25 * (d - 1), 1.0);
          const obsW = Math.min(C.obstacleWBase * wFactor, C.laneGap - 12);
          const h = Math.round(
            C.obstacleHMin +
              Math.random() * (C.obstacleHMax - C.obstacleHMin) * (0.6 + 0.6 * (d - 1) / 5),
          );

          const yBase = S.h + h + 40;

          const addObstacle = (lane: Lane, yTopSeed: number) => {
            // fair placement: respeta separación con últimos de ambos carriles
            const lastSame = lastTopByLaneRef.current[lane];
            const lastOther = lastTopByLaneRef.current[lane === "left" ? "right" : "left"];
            const yTop = Math.max(
              yTopSeed,
              isFinite(lastSame) ? lastSame + minSameLanePx : yTopSeed,
              isFinite(lastOther) ? lastOther + minCrossLanePx : yTopSeed,
            );

            const o: Obstacle = {
              id: spawnIdRef.current++,
              lane,
              yTop,
              h,
              w: obsW,
            };
            obstaclesRef.current = [...obstaclesRef.current, o];
            setObstacles(obstaclesRef.current);

            // actualiza último por carril
            lastTopByLaneRef.current[lane] = yTop;
          };

          const chanceDouble = Math.min((d - 1) / 3.5, 0.6);
          const willDouble = Math.random() < chanceDouble;

          const firstLane: Lane = Math.random() < 0.5 ? "left" : "right";
          addObstacle(firstLane, yBase);

          if (willDouble) {
            const otherLane: Lane = firstLane === "left" ? "right" : "left";
            const extra = Math.random() * (v * 0.25);
            const ySecondSeed = yBase + minCrossLanePx + extra;
            addObstacle(otherLane, ySecondSeed);
          }

          scheduleSurgeMaybe(performance.now(), d);
        }

        // colisiones (AABB correcto usando radio del jugador)
        const now = performance.now();
        if (now >= invulnUntilRef.current) {
          const myX = laneRef.current === "left" ? C.laneXLeft : C.laneXRight;
          const pLeft = myX - C.playerR;
          const pRight = myX + C.playerR;
          const pTop = C.playerY + C.playerR;
          const pBottom = C.playerY - C.playerR;

          const hit = obstaclesRef.current.some((o) => {
            if (o.lane !== laneRef.current) return false;
            const oX = o.lane === "left" ? C.laneXLeft : C.laneXRight;
            const oLeft = oX - o.w / 2 - C.hitTolX;
            const oRight = oX + o.w / 2 + C.hitTolX;
            const oTop = o.yTop;
            const oBottom = o.yTop - o.h;
            const overlapX = !(oRight < pLeft || oLeft > pRight);
            const overlapY = !(oTop < pBottom || oBottom > pTop);
            return overlapX && overlapY;
          });

          if (hit) {
            const nb = Math.max(bestRef.current, scoreRef.current);
            if (nb !== bestRef.current) {
              setBest(nb);
              bestRef.current = nb;
              localStorage.setItem(LS_BEST_KEY, String(nb));
            }
            onLoseLife?.();
            setGameState("ready");
            lastTRef.current = null;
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
  }, [onLoseLife]);

  /* ----- Render ----- */
  const C = cfg;
  const playerX = lane === "left" ? C.laneXLeft : C.laneXRight;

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
      onTouchStart={(e) => {
        e.preventDefault();
        toggleLane();
      }}
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-[#040b1e] via-[#0a1b3d] to-[#050b1e] shadow-[0_0_60px_rgba(0,255,255,.1)]"
        style={{ width: "100%", height: size.h }}
      >
        {/* Fondo */}
        <ParallaxBackground speed={0.9} />

        {/* HUD */}
        <div className="absolute top-4 left-4 z-30 text-white/90 text-sm sm:text-base bg-black/25 px-3 py-1 rounded-md">
          Puntaje:{" "}
          <span className="font-bold text-cyan-300 text-lg">{score}</span>
        </div>
        <div className="absolute top-4 right-4 z-30 text-white/70 text-sm sm:text-base bg-black/25 px-3 py-1 rounded-md">
          Mejor:{" "}
          <span className="font-semibold text-amber-300 text-lg">
            {Math.max(best, score)}
          </span>
        </div>

        {/* Carriles */}
        <div style={lanesStyle} className="z-10">
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/30"
            style={{ left: C.laneXLeft }}
          />
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/30"
            style={{ left: C.laneXRight }}
          />

          {/* Obstáculos */}
          {obstacles.map((o) => {
            const x = o.lane === "left" ? C.laneXLeft : C.laneXRight;
            return (
              <div
                key={o.id}
                className="absolute rounded-lg border-2 border-rose-300/70 bg-rose-500/60 shadow-[0_0_16px_rgba(244,63,94,.5)]"
                style={{
                  width: o.w,
                  height: o.h,
                  left: x - o.w / 2,
                  bottom: o.yTop - o.h,
                }}
              />
            );
          })}

          {/* Jugador */}
          <motion.div
            className="absolute rounded-full bg-cyan-300 border border-white/30 shadow-[0_0_18px_rgba(0,255,255,.6)]"
            style={{
              left: playerX - C.playerR,
              bottom: C.playerY - C.playerR,
              width: C.playerR * 2,
              height: C.playerR * 2,
            }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
          />
        </div>

        {/* Overlay (solo READY) */}
        <AnimatePresence>
          {gameState !== "running" && (
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center px-4">
                <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-2 drop-shadow-lg">
                  ¡Toca o presiona Space para cambiar de carril!
                </h2>
                <p className="text-white/80 text-sm">
                  Evita los bloques que bajan. Cada cambio suma 1 punto.
                </p>
                <p className="text-white/60 text-xs mt-2">
                  ¡Ten cuidado con las Rafagas! 😉
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TwoLaneRunner;
