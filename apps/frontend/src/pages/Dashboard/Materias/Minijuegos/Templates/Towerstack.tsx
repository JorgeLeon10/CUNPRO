// src/pages/Dashboard/Materias/Minijuegos/templates/TowerStack.tsx
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { motion, AnimatePresence } from "framer-motion";

type Props = { onTerminar?: () => void };
type Size = { w: number; h: number };
type Block = { x: number; width: number; y: number; fixed: boolean };
type ActiveBlock = { x: number; width: number; y: number; dir: 1 | -1 };
type Fragment = { id: number; x: number; width: number; y: number; side: "left" | "right" };

const LS_BEST_KEY = "towerstack_best";

/* -------------------- Fondo (Aurora + Estrellas + Nubes/Colinas) -------------------- */
const ParallaxBackground = ({ speed }: { speed: number }) => {
  useEffect(() => {
    const id = "towerstack-kf";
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
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-400/20 blur-3xl rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-purple-400/20 blur-3xl rounded-full" />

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
const TowerStack: React.FC<Props> = ({ onTerminar }) => {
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
  const blockHeight = Math.max(18, Math.round(size.h * 0.06));
  return {
    blockHeight,
    baseSpeed: Math.max(150, Math.round(size.w * 0.22)),
    speedInc: 6,
    minWidth: Math.max(6, Math.round(size.w * 0.02)), // ↓ antes 0.12; ahora ~4% del ancho
    perfectTol: 6, 
  };
}, [size]);

  // Estado
  const [gameState, setGameState] = useState<"ready" | "running" | "dead">(
    "ready"
  );
  const [stack, setStack] = useState<Block[]>([]);
  const stackRef = useRef<Block[]>([]);
    useEffect(() => {stackRef.current = stack;}, [stack]);
  const isDroppingRef = useRef(false);  
  const [active, setActive] = useState<ActiveBlock | null>(null);
  const activeRef = useRef<ActiveBlock | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() =>
    Number(localStorage.getItem(LS_BEST_KEY) || 0)
  );
  const [perfectFlash, setPerfectFlash] = useState<{ x: number; y: number } | null>(null);

  // NUEVO: fragmentos que caen al cortar
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const fragIdRef = useRef(1);

  const tickRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);

  // Cámara: desplaza torre hacia abajo si crece
  const camOffset = useMemo(() => {
    const level = stack.length; // incluye base
    const targetY = level * cfg.blockHeight;
    const threshold = size.h * 0.55;
    return Math.max(0, targetY - threshold);
  }, [stack.length, cfg.blockHeight, size.h]);

  // Inicializa base y primer bloque móvil
  const resetGame = () => {
    const baseW = Math.round(size.w * 0.6);
    const baseX = Math.round((size.w - baseW) / 2);
    const base: Block = { x: baseX, width: baseW, y: 0, fixed: true };

    const firstY = cfg.blockHeight;
    const firstW = baseW;
    const startX = 0;
    const first: ActiveBlock = { x: startX, width: firstW, y: firstY, dir: 1 };

    setStack([base]);
    setActive(first);
    activeRef.current = first;
    setScore(0);
    setPerfectFlash(null);
    setFragments([]);
    lastTRef.current = null;
  };

  useEffect(() => {
    if (gameState !== "ready") return;
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, size]);

  const speedForLevel = (lvl: number) => cfg.baseSpeed + cfg.speedInc * lvl;

  // Soltar bloque (versión robusta)
const drop = () => {
  if (gameState === "dead") return;

  // primer clic desde READY: solo arranca el juego
  if (gameState === "ready") {
    setGameState("running");
    return;
  }

  // evita múltiples drops en el mismo frame
  if (isDroppingRef.current) return;
  isDroppingRef.current = true;

  const cur = activeRef.current;
  if (!cur) {
    isDroppingRef.current = false;
    return;
  }

  // ⚠️ USAR SIEMPRE EL STACK MÁS RECIENTE
  const stackNow = stackRef.current;
  const prev = stackNow[stackNow.length - 1];

  const prevL = prev.x;
  const prevR = prev.x + prev.width;
  const curL  = cur.x;
  const curR  = cur.x + cur.width;

  // solape crudo
  let overlapL = Math.max(prevL, curL);
  let overlapR = Math.min(prevR, curR);

  // tolerancia de “perfect” dependiente del ancho del bloque anterior
  const prevWidth  = prev.width;
  const perfectTol = Math.max(3, Math.round(Math.min(10, prevWidth * 0.12)));
  const perfect =
    Math.abs(prevL - curL) <= perfectTol &&
    Math.abs(prevR - curR) <= perfectTol;

  // si es perfect, no recortamos
  if (perfect) {
    overlapL = prevL;
    overlapR = prevR;
  }

  // solape final (evita caer a 0 por redondeo)
  const overlapW = Math.max(0, Math.floor((overlapR - overlapL) + 0.0001));

  // derrota si no hay solape o es muy chico (solo si NO es perfect)
  if (!perfect && (overlapW <= 0 || overlapW < cfg.minWidth)) {
    setGameState("dead");
    const nb = Math.max(best, score);
    setBest(nb);
    localStorage.setItem(LS_BEST_KEY, String(nb));
    isDroppingRef.current = false;
    return;
  }

  // -------- Fragmentos visuales si hubo recorte (y no fue perfect) --------
  if (!perfect && overlapW > 0 && overlapW < cur.width) {
    const frags: Fragment[] = [];

    if (curL < overlapL) {
      const cutW = Math.min(overlapL - curL, cur.width);
      if (cutW > 0) {
        frags.push({
          id: fragIdRef.current++,
          x: curL,
          width: cutW,
          y: cur.y,
          side: "left",
        });
      }
    }
    if (curR > overlapR) {
      const cutW = Math.min(curR - overlapR, cur.width);
      if (cutW > 0) {
        frags.push({
          id: fragIdRef.current++,
          x: overlapR,
          width: cutW,
          y: cur.y,
          side: "right",
        });
      }
    }

    if (frags.length) {
      setFragments((old) => [...old, ...frags]);
      setTimeout(() => {
        setFragments((old) => old.filter((f) => !frags.some((nf) => nf.id === f.id)));
      }, 600);
    }
  }
  // -----------------------------------------------------------------------

  // fijar bloque (si fue perfect, conserva el ancho anterior)
  const fixedWidth = perfect ? prevWidth : overlapW;
  const fixed: Block = { x: overlapL, width: fixedWidth, y: cur.y, fixed: true };

  setStack((s) => [...s, fixed]); // estado
  stackRef.current = [...stackNow, fixed]; // ref (inmediato)

  // “Perfect!” feedback
  if (perfect) {
    const centerX = overlapL + fixedWidth / 2;
    setPerfectFlash({ x: centerX, y: cur.y });
    setTimeout(() => setPerfectFlash(null), 600);
  }

  // crear siguiente bloque activo
  const nextWidth = fixedWidth;
  const nextY = cur.y + cfg.blockHeight;
  const nextDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;

  let startX = nextDir === 1 ? 0 : Math.max(0, size.w - nextWidth);
  if (perfect) startX = Math.max(0, Math.min(size.w - nextWidth, overlapL));

  const next: ActiveBlock = { x: startX, width: nextWidth, y: nextY, dir: nextDir };
  activeRef.current = next;
  setActive(next);

  setScore((s) => s + 1);

  // libera el debounce al siguiente frame
  requestAnimationFrame(() => { isDroppingRef.current = false; });
};

  // Controles
  const onPointerDown = () => drop();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter" || e.code === "ArrowDown") {
        e.preventDefault();
        drop();
      }
      if (gameState === "dead" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        setGameState("ready");
      }
    };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", onKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  // Bucle de animación (FIX: usar `w` en vez de `width` para evitar subrayado)
  useEffect(() => {
    if (gameState === "dead") return;

    const loop = (t: number) => {
      const last = lastTRef.current ?? t;
      const dt = Math.min(40, t - last) / 1000;
      lastTRef.current = t;

      if (gameState === "running") {
        const cur = activeRef.current;
        if (cur) {
          const lvl = stack.length - 1;
          const v = speedForLevel(lvl);

          let x = cur.x;
          // eslint-disable-next-line prefer-const
          let w = cur.width;      
          // eslint-disable-next-line prefer-const  
          let y = cur.y;
          let dir: 1 | -1 = cur.dir;

          x += dir * v * dt;

          if (x <= 0) { x = 0; dir = 1; }
          if (x + w >= size.w) { x = size.w - w; dir = -1; }

          const next: ActiveBlock = { x, width: w, y, dir };
          activeRef.current = next;
          setActive(next);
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
  }, [gameState, size, stack.length]);

  const handleRestart = () => setGameState("ready");

  // Render — cámara con offset POSITIVO (mantiene visible la parte alta)
  const viewTransform: CSSProperties = {
    transform: `translateY(${camOffset}px)`,
    transition: "transform 220ms ease-out",
    willChange: "transform",
  };

  return (
    <div
      ref={wrapRef}
      className="w-full select-none"
      onMouseDown={onPointerDown}
      onTouchStart={(e) => {
        e.preventDefault();
        onPointerDown();
      }}
    >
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
          Mejor:{" "}
          <span className="font-semibold text-amber-300 text-lg">
            {Math.max(best, score)}
          </span>
        </div>

        {/* Torre */}
        <div className="absolute inset-0 z-10" style={viewTransform}>
          {/* Bloques fijos */}
          {stack.map((b, i) => (
            <div
              key={`fixed-${i}`}
              className="absolute rounded-lg border-2 border-cyan-400/40 bg-gradient-to-b from-cyan-900/50 to-indigo-900/60 shadow-lg"
              style={{
                left: b.x,
                bottom: b.y,
                width: b.width,
                height: cfg.blockHeight - 2,
              }}
            />
          ))}

          {/* Bloque activo */}
          {active && (
            <motion.div
              className="absolute rounded-lg border-2 border-cyan-400 bg-gradient-to-b from-cyan-400/60 to-indigo-400/70 shadow-2xl"
              style={{
                left: active.x,
                bottom: active.y,
                width: active.width,
                height: cfg.blockHeight - 2,
              }}
              animate={{
                boxShadow: [
                  "0 0 8px rgba(0,255,255,.4)",
                  "0 0 18px rgba(0,255,255,.6)",
                  "0 0 8px rgba(0,255,255,.4)",
                ],
              }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}

          {/* NUEVO: Fragmentos que caen cuando hay recorte */}
          <AnimatePresence>
            {fragments.map((f) => (
              <motion.div
                key={f.id}
                className="absolute rounded-lg border-2 border-rose-400/60 bg-gradient-to-b from-rose-500/70 to-rose-700/70 shadow-xl"
                style={{
                  left: f.x,
                  bottom: f.y,
                  width: f.width,
                  height: cfg.blockHeight - 2,
                }}
                initial={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
                animate={{
                  opacity: 0,
                  y: -60, // cae hacia abajo (con bottom + transform, un valor negativo sube visualmente; si lo prefieres, usa y: 60)
                  rotate: f.side === "left" ? -10 : 10,
                  filter: "blur(1px)",
                }}
                transition={{ duration: 0.55, ease: "easeIn" }}
                exit={{ opacity: 0 }}
              />
            ))}
          </AnimatePresence>

          {/* Perfect Flash */}
          <AnimatePresence>
            {perfectFlash && (
              <motion.div
                className="absolute z-20 text-cyan-300 font-extrabold"
                style={{
                  left: perfectFlash.x - 30,
                  bottom: perfectFlash.y + cfg.blockHeight + 8,
                }}
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.95 }}
                transition={{ duration: 0.5 }}
              >
                Perfect!
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Línea base sutil */}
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
                    Toca para soltar
                  </h2>
                  <p className="text-white/80 text-sm">
                    Click/Touch/Space/Enter para apilar
                  </p>
                </div>
              ) : (
                <motion.div
                  className="text-center bg-slate-900/50 border border-white/10 rounded-2xl p-8 shadow-2xl"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <h2 className="text-white text-3xl sm:text-4xl font-extrabold mb-3">
                    Game Over
                  </h2>
                  <div className="text-white/80 mb-6 text-lg">
                    Puntaje:{" "}
                    <span className="text-cyan-300 font-bold">{score}</span> ·
                    Mejor:{" "}
                    <span className="text-amber-300 font-bold">
                      {Math.max(best, score)}
                    </span>
                  </div>
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={handleRestart}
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

export default TowerStack;
