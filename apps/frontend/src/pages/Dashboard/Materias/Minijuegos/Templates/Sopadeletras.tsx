import React, { useMemo, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ===== Config =====
const GRID_SIZE = 10;
const PALABRAS: string[] = ["REACT", "VITE", "CUN", "FLUJO", "RACHA", "JUEGO"].map(w => w.toUpperCase());
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIRS: Array<[number, number]> = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

// ===== Tipos =====
type Cell = { x: number; y: number; ch: string; solved?: boolean };
type Coord = { x: number; y: number };
type Colocacion = { start: Coord; dir: [number, number]; len: number };

// ===== Utilidades =====
const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && x < GRID_SIZE && y < GRID_SIZE;

const randInt = (n: number) => Math.floor(Math.random() * n);
const randItem = <T,>(a: T[]) => a[randInt(a.length)];

function colocarPalabra(board: (string | null)[][], word: string): Colocacion | null {
  const tries = 300;
  for (let t = 0; t < tries; t++) {
    const dir = randItem(DIRS);
    const len = word.length;
    // márgenes para no salirnos
    const x0 = randInt(GRID_SIZE);
    const y0 = randInt(GRID_SIZE);
    const xEnd = x0 + dir[0] * (len - 1);
    const yEnd = y0 + dir[1] * (len - 1);
    if (!inBounds(xEnd, yEnd)) continue;

    let ok = true;
    for (let i = 0; i < len; i++) {
      const x = x0 + dir[0] * i;
      const y = y0 + dir[1] * i;
      const celda = board[y][x];
      if (celda !== null && celda !== word[i]) { ok = false; break; }
    }
    if (!ok) continue;

    for (let i = 0; i < len; i++) {
      const x = x0 + dir[0] * i;
      const y = y0 + dir[1] * i;
      board[y][x] = word[i];
    }
    return { start: { x: x0, y: y0 }, dir, len };
  }
  return null; // no cupo tras varios intentos (raro con estas palabras)
}

function generarTableroYColocaciones() {
  const board: (string | null)[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => null as string | null)
  );
  const colocaciones: Record<string, Colocacion> = {};

  for (const w of PALABRAS) {
    const placed = colocarPalabra(board, w);
    if (placed) colocaciones[w] = placed;
  }
  // Rellenar huecos
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (board[y][x] === null) board[y][x] = ABC[randInt(ABC.length)];
    }
  }
  // A plano de celdas
  const cells: Cell[][] = board.map((row, y) => row.map((ch, x) => ({ x, y, ch: ch! })));
  return { cells, colocaciones };
}

function esLineaRecta(a: Coord, b: Coord): [number, number] | null {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (dx === 0 && dy === 0) return null;
  // horizontal, vertical, diagonal
  if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) {
    const sx = dx === 0 ? 0 : dx / Math.abs(dx);
    const sy = dy === 0 ? 0 : dy / Math.abs(dy);
    return [sx, sy];
  }
  return null;
}

function trazarLinea(a: Coord, b: Coord): Coord[] | null {
  const step = esLineaRecta(a, b);
  if (!step) return null;
  const [sx, sy] = step;
  const len = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) + 1;
  const path: Coord[] = [];
  for (let i = 0; i < len; i++) {
    const x = a.x + sx * i, y = a.y + sy * i;
    if (!inBounds(x, y)) return null;
    path.push({ x, y });
  }
  return path;
}

const keyOf = (c: Coord) => `${c.x},${c.y}`;

// ===== Componente =====
const SopaDeLetras: React.FC = () => {
  const [{ cells, colocaciones }, setBoard] = useState(() => generarTableroYColocaciones());
  const [found, setFound] = useState<string[]>([]);
  const [start, setStart] = useState<Coord | null>(null);
  const [preview, setPreview] = useState<Coord[] | null>(null);

  const reset = useCallback(() => {
    setBoard(generarTableroYColocaciones());
    setFound([]);
    setStart(null);
    setPreview(null);
  }, []);

  const restante = useMemo(() => PALABRAS.filter(w => !found.includes(w)), [found]);

  const onCellEnter = (x: number, y: number) => {
    if (!start) return;
    const path = trazarLinea(start, { x, y });
    setPreview(path);
  };

  const onCellClick = (x: number, y: number) => {
    if (!start) { setStart({ x, y }); return; }
    const path = trazarLinea(start, { x, y });
    setPreview(path);
    setStart(null);

    if (!path) { setPreview(null); return; }
    // construir palabra
    const texto = path.map(p => cells[p.y][p.x].ch).join("");
    const textoRev = [...texto].reverse().join("");

    // ¿coincide con alguna pendiente?
    const match = restante.find(w => w === texto || w === textoRev);
    if (match) {
      // marcar celdas resueltas
      setBoard(prev => {
        const next = prev.cells.map(row => row.map(c => ({ ...c })));
        for (const p of path) next[p.y][p.x].solved = true;
        return { cells: next, colocaciones: prev.colocaciones };
      });
      setFound(prev => [...prev, match]);
    }
    setPreview(null);
  };

  useEffect(() => {
    // si completó todo, podrías lanzar algún sonido/feedback aquí
  }, [found]);

  const completed = found.length === PALABRAS.length;

  return (
    <div className="w-full flex flex-col md:flex-row gap-8 md:items-start items-center">
      {/* Tablero */}
      <div className="mx-auto md:mx-0">
        <div className="flex justify-between items-center mb-3">
          <p className="text-white/90">Encontradas: <span className="font-bold text-cyan-300">{found.length}</span> / {PALABRAS.length}</p>
          <button
            onClick={reset}
            className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-md font-semibold transition"
          >
            Reiniciar
          </button>
        </div>

        <div
          className="grid gap-1 p-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm shadow-inner"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {cells.flat().map((cell) => {
            const isPreview = !!preview?.some(p => p.x === cell.x && p.y === cell.y);
            const clsBase = "select-none w-9 h-9 sm:w-12 sm:h-12 md:w-12 md:h-12 rounded-md border flex items-center justify-center font-bold";
            const clsState = cell.solved
              ? "bg-green-500/40 border-green-400 text-white"
              : isPreview
              ? "bg-cyan-500/30 border-cyan-400 text-white ring-1 ring-cyan-400/40"
              : "bg-indigo-900/40 border-white/10 text-white hover:bg-cyan-400/20";
            return (
              <button
                key={keyOf(cell)}
                onMouseEnter={() => onCellEnter(cell.x, cell.y)}
                onClick={() => onCellClick(cell.x, cell.y)}
                className={`${clsBase} ${clsState} transition`}
              >
                {cell.ch}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              className="text-center text-green-400 font-extrabold text-xl mt-4"
            >
              ¡Juego completado! 🎉
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panel lateral */}
      <div className="w-full md:w-64">
        <h3 className="font-bold text-xl text-white mb-3">Palabras</h3>
        <ul className="space-y-2">
          {PALABRAS.map((w) => {
            const ok = found.includes(w);
            return (
              <li
                key={w}
                className={`px-3 py-2 rounded-md text-sm font-semibold flex items-center justify-between
                  ${ok ? "bg-green-500/30 text-white line-through" : "bg-white/10 text-white/90"}`}
              >
                <span>{w}</span>
                <span className={`ml-3 inline-block w-5 text-center ${ok ? "text-green-300" : "text-white/40"}`}>
                  {ok ? "✓" : "•"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default SopaDeLetras;