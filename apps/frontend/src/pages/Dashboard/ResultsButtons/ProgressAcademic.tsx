// src/pages/Dashboard/ResultsButtons/ProgressAcademic.tsx
import { useMemo, useState, useEffect, type ReactNode } from "react";
import {
  FiMenu,
  FiCheckCircle,
  FiBookOpen,
  FiTrendingUp,
  FiArrowLeft,
  FiChevronDown,
  FiLoader,
} from "react-icons/fi";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import { useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "@/context/useAuth";
import Menu from "../../../components/Ui/Menu";

import { fetchAcademicData } from "@/services/ProgressServices";
import { semesterLabels } from "@/types/progreso";
import type {
  AcademicDataResponse,
  Course,
  Announcement,
  PerformanceData,
} from "../../../types/progreso";

import { getLastAttemptSummary } from "@/services/attemptsService";

import TrophyImage from "@/assets/images/copaprogresoacademico.svg";
import CharacterAnimation from "@/assets/Rive/cunjr.riv";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import Banner3D from "@/assets/images/Prueba1.svg";
import Banner4D from "@/assets/images/Prueba2.svg";

// Utils
const formatDuration = (ms: number) => {
  const sec = Math.max(0, Math.round(ms / 1000));
  const mm = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const ss = (sec % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
};
const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return "—";
  }
};

// Atoms
const AnimatedNumber = ({ to }: { to: number }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  useEffect(() => {
    const controls = animate(count, to, { duration: 1.2, ease: "easeOut" });
    return controls.stop;
  }, [to, count]);
  return <motion.span>{rounded}</motion.span>;
};

const Card = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl ${className}`}
  >
    {children}
  </div>
);

const SoftBadge = ({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "green" | "red" | "yellow" | "slate";
}) => {
  const map: Record<string, string> = {
    green: "text-emerald-300 bg-emerald-400/10 border border-emerald-300/20",
    red: "text-rose-300 bg-rose-400/10 border border-rose-300/20",
    yellow: "text-amber-300 bg-amber-400/10 border border-amber-300/20",
    slate: "text-slate-300 bg-slate-400/10 border border-slate-300/20",
  };
  return (
    <span
      className={`px-2 py-0.5 text-xs font-medium rounded-full ${map[tone]}`}
    >
      {children}
    </span>
  );
};

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="px-2 py-1 text-xs rounded-full border border-white/10 bg-white/5 text-slate-200">
    {children}
  </span>
);

// Rachas stepper
const RachaStepper = ({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) => {
  const segs = Array.from(
    { length: Math.max(1, total) },
    (_, i) => i < completed
  );
  return (
    <div className="flex items-center gap-1">
      {segs.map((on, idx) => (
        <div
          key={idx}
          className={`h-2.5 w-4 rounded-[3px] ${
            on ? "bg-emerald-400" : "bg-white/10"
          }`}
        />
      ))}
      <span className="ml-2 text-xs text-slate-300">
        {completed}/{total}
      </span>
    </div>
  );
};

const AnimatedMetricCard = ({
  icon,
  title,
  value,
  unit,
}: {
  icon: ReactNode;
  title: string;
  value: string | number;
  unit?: string;
}) => {
  const isNumeric = typeof value === "number";
  return (
    <Card className="p-4 flex items-center gap-3 hover:bg-white/10 transition-colors">
      <div className="p-2 rounded-xl bg-white/10 text-cyan-300">{icon}</div>
      <div>
        <p className="text-[12px] tracking-wide text-white/70">{title}</p>
        <p className="text-xl font-semibold text-white">
          {isNumeric ? <AnimatedNumber to={value as number} /> : value}
          {unit ? (
            <span className="ml-1 text-sm text-white/50 font-normal">
              {unit}
            </span>
          ) : null}
        </p>
      </div>
    </Card>
  );
};

const RiveCharacterAnimation = () => {
  const { RiveComponent } = useRive({
    src: CharacterAnimation,
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
  });
  return <RiveComponent className="w-full h-full" />;
};

    // Radar
const RadarPerformanceChart = ({
  performanceData,
}: {
  performanceData: PerformanceData[];
}) => {
  // Normaliza y evita edge cases
  const data = (performanceData ?? []).filter(Boolean);
  const n = Math.max(3, data.length); // mínimo 3 lados

  // Geometría base (más espacio y el gráfico un poco más abajo)
  const view = 200;
  const pad = 42;                 // margen extra para etiquetas
  const cx = view / 2;            // centro X
  const cy = view / 2 + 12;       // centro Y (bajamos el radar)
  const radius = view / 2 - pad;

  // Helper: partir texto en varias líneas
  function wrapLabel(label: string, maxChars = 22): string[] {
    const words = (label ?? "").split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const next = line ? line + " " + w : w;
      if (next.length <= maxChars) {
        line = next;
      } else {
        if (line) lines.push(line);
        line = w; // si la palabra sola ya es larga, va sola
      }
    }
    if (line) lines.push(line);
    return lines.slice(0, 3); // máx. 3 líneas
  }

  // Helpers de trigonometría
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const angleFor = (i: number) => (360 / n) * i - 90; // arranca arriba

  // Anillos concéntricos
  const ringLevels = 4;
  const ringPoints = (lvl: number) => {
    const r = (radius * lvl) / ringLevels;
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = toRad(angleFor(i));
      pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
    }
    return pts.join(" ");
  };

  // Polígono de datos
  const dataPoints = (() => {
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const v = Math.max(0, Math.min(100, data[i]?.value ?? 0)); // 0..100
      const r = (v / 100) * radius;
      const a = toRad(angleFor(i));
      pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
    }
    return pts.join(" ");
  })();

  // Ejes
  const axes = Array.from({ length: n }, (_, i) => {
    const a = toRad(angleFor(i));
    return {
      x: cx + radius * Math.cos(a),
      y: cy + radius * Math.sin(a),
      angle: a,
    };
  });

  return (
    <Card className="p-5 h-full">
      <h3 className="text-sm font-semibold text-white mb-3 text-center tracking-wide">
        Desempeño por materia
      </h3>

      <div className="relative w-full h-80">
        <svg viewBox={`0 0 ${view} ${view}`} className="w-full h-full">
          {/* Anillos */}
          {Array.from({ length: ringLevels }, (_, i) => (
            <polygon
              key={i}
              points={ringPoints(ringLevels - i)}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.7"
            />
          ))}

          {/* Ejes */}
          {axes.map((p, i) => (
            <line
              key={`axis-${i}`}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.6"
            />
          ))}

          {/* Polígono de datos */}
          <polygon
            points={dataPoints}
            fill="rgba(34,211,238,0.35)"
            stroke="rgb(34,211,238)"
            strokeWidth="1.2"
          />

          {/* Etiquetas multilínea */}
          {data.map((d, i) => {
            const a = toRad(angleFor(i));

            // saca la etiqueta bien fuera del polígono
            const labelR = radius + 42;
            const x = cx + labelR * Math.cos(a);
            const y = cy + labelR * Math.sin(a);

            // ancla izquierda/derecha según el cuadrante
            const cos = Math.cos(a);
            let anchor: "start" | "middle" | "end" = "middle";
            if (cos >= 0.2) anchor = "start";
            else if (cos <= -0.2) anchor = "end";

            // pequeño ajuste vertical para la primera línea
            const sin = Math.sin(a);
            const dy0Px = sin < -0.6 ? -6 : sin > 0.6 ? 10 : 2;

            const lines = wrapLabel(d.label, 22);

            return (
              <text
                key={`lbl-${i}`}
                x={x}
                y={y}
                textAnchor={anchor}
                fontSize="10"
                fill="rgba(226,232,240,0.95)"
                dominantBaseline="middle"
                style={{ userSelect: "none", pointerEvents: "none" }}
              >
                <title>{d.label}</title>
                {lines.map((ln, idx) => (
                  <tspan key={idx} x={x} dy={idx === 0 ? `${dy0Px}px` : "1.1em"}>
                    {ln}
                  </tspan>
                ))}
              </text>
            );
          })}

          {/* Conectores hacia las etiquetas */}
          {data.map((_, i) => {
            const a = toRad(angleFor(i));
            const vx = cx + radius * Math.cos(a);
            const vy = cy + radius * Math.sin(a);
            const lx = cx + (radius + 38) * Math.cos(a);
            const ly = cy + (radius + 38) * Math.sin(a);
            return (
              <line
                key={`lbl-line-${i}`}
                x1={vx}
                y1={vy}
                x2={lx}
                y2={ly}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="0.6"
              />
            );
          })}
        </svg>
      </div>
    </Card>
  );
};


// Selector y tabla
const SemesterSelector = ({
  semesters,
  selected,
  onSelect,
}: {
  semesters: string[];
  selected: string;
  onSelect: (semester: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative w-full sm:w-64">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-2 text-left bg-[#0E1231] border border-white/10 rounded-lg text-white font-semibold"
      >
        <div className="flex items-center gap-3">
          <FiMenu className="text-white/70" />
          <span>{semesterLabels[selected] || `Semestre ${selected}`}</span>
        </div>
        <FiChevronDown
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-10 w-full mt-2 bg-[#1A1F4D] border border-white/10 rounded-lg shadow-lg overflow-hidden"
          >
            {semesters.map((semester) => (
              <li
                key={semester}
                onClick={() => {
                  onSelect(semester);
                  setIsOpen(false);
                }}
                className="px-4 py-2 text-sm text-white/90 hover:bg-white/10 cursor-pointer"
              >
                {semesterLabels[semester] || `Semestre ${semester}`}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

const ResponsiveCoursesTable = ({
  allCourses,
}: {
  allCourses: Record<string, Course[]>;
}) => {
  // Semestres disponibles, ordenados numéricamente
  const availableSemesters = useMemo(
    () => Object.keys(allCourses).sort((a, b) => Number(a) - Number(b)),
    [allCourses]
  );

  // Calcula el semestre "mejor" (mayor suma de progressValue)
  const bestSemester = useMemo(() => {
    if (availableSemesters.length === 0) return "1";
    let best = availableSemesters[0];
    let bestScore = -1;
    for (const sem of availableSemesters) {
      const sum = (allCourses[sem] ?? []).reduce(
        (acc, c) => acc + (c.progressValue ?? 0),
        0
      );
      if (sum > bestScore) {
        bestScore = sum;
        best = sem;
      }
    }
    return best;
  }, [availableSemesters, allCourses]);

  // Estado local: inicia con el semestre "mejor"
  const [selectedSemester, setSelectedSemester] = useState(bestSemester);

  // Si cambian los datos (p. ej., acabas de presentar un semestre nuevo), resincroniza
  useEffect(() => {
    setSelectedSemester(bestSemester);
  }, [bestSemester]);

  const courses = allCourses[selectedSemester] || [];

  const statusTone = (
    s: Course["status"]
  ): "green" | "red" | "yellow" | "slate" => {
    if (s === "Completado") return "green";
    if (s === "En curso") return "yellow";
    if (s === "Pendiente") return "slate";
    return "slate";
  };

  const barColor = (p: number) =>
    p < 40 ? "bg-rose-500" : p < 80 ? "bg-amber-400" : "bg-emerald-500";

  return (
    <Card className="p-5 sm:p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <SemesterSelector
          semesters={availableSemesters}
          selected={selectedSemester}
          onSelect={setSelectedSemester}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[780px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Curso
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Progreso
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Rachas
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Resultado final
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? (
              courses.map((c) => (
                <tr
                  key={`${c.subjectId}-${c.name}`}
                  className="border-b border-white/5 hover:bg-white/5 hover:ring-1 hover:ring-cyan-400/20 transition-all"
                >
                  <td className="p-3 font-medium text-white">{c.name}</td>

                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-28 bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`${barColor(
                            c.progressValue
                          )} h-1.5 rounded-full`}
                          style={{ width: `${c.progressValue}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-300">
                        {c.progressValue}%
                      </span>
                    </div>
                  </td>

                  <td className="p-3 text-slate-200">
                    <RachaStepper
                      completed={c.rachas.completed}
                      total={c.rachas.total}
                    />
                  </td>

                  <td className="p-3">
                    {c.status === "Completado" ? (
                      <SoftBadge tone="green">Listo</SoftBadge>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>

                  <td className="p-3">
                    <SoftBadge tone={statusTone(c.status)}>{c.status}</SoftBadge>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-400">
                  No hay cursos para mostrar en este semestre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};


// Anuncios
const AnnouncementsCarousel = ({ items }: { items: Announcement[] }) => {
  const settings: Settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    arrows: false,
    appendDots: (dots) => (
      <div>
        <ul className="m-0 p-0 absolute bottom-4 w-full flex justify-center">
          {dots}
        </ul>
      </div>
    ),
    customPaging: () => <div className="w-2 h-2 rounded-full bg-white/60" />,
  };
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%)]" />
      <Slider {...settings}>
        {items.map((it, idx) => (
          <div key={idx} className="relative h-[240px] md:h-[300px]">
            <img
              src={it.url}
              alt={it.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
              <h3 className="text-lg font-bold text-white mb-1">{it.title}</h3>
              <p className="text-sm text-slate-200">{it.description}</p>
            </div>
          </div>
        ))}
      </Slider>
    </Card>
  );
};

// Estados
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center h-full w-full absolute inset-0">
    <FiLoader className="text-4xl text-cyan-300 animate-spin" />
    <p className="mt-4 text-white/80">Cargando progreso académico...</p>
  </div>
);

const ErrorMessage = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center h-full w-full absolute inset-0">
    <p className="text-rose-400">{message}</p>
  </div>
);

const EmptyState = ({ onStart }: { onStart: () => void }) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
    <div className="max-w-xl">
      <img
        src={TrophyImage}
        alt="Progreso"
        className="w-28 h-28 mx-auto mb-4 opacity-90"
      />
      <h2 className="text-2xl font-bold mb-2">Aún no hay resultados</h2>
      <p className="text-white/80">
        Cuando completes tu primera racha, verás aquí tu progreso y
        recomendaciones. ¡Empecemos!
      </p>
      <button
        onClick={onStart}
        className="mt-6 px-6 py-2 rounded-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold shadow"
      >
        Ir al Dashboard
      </button>
    </div>
  </div>
);

// Tarjeta “Última racha” (neutra, sin aciertos ni heatmap)
const LastAttemptSummaryCard = ({
  subjects,
}: {
  subjects: { subjectId: number; name: string }[];
}) => {
  const [selected, setSelected] = useState<number | null>(
    subjects[0]?.subjectId ?? null
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<{
    attemptId: number;
    subjectId: number;
    block: number;
    total: number;
    correctCount: number;
    score: number;
    timedOut: boolean;
    startedAt: string;
    finishedAt: string | null;
    durationMs: number;
    perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[];
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!selected) return;
      try {
        setLoading(true);
        setErr(null);
        const res = await getLastAttemptSummary(selected);
        if (!mounted) return;
        setData(res);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        setData(null);
        setErr(
          e?.response?.status === 404
            ? "Aún no has finalizado una racha en esta materia."
            : "No se pudo cargar el resumen."
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [selected]);

  return (
    <Card className="p-0 overflow-hidden h-full">
      <div className="px-6 py-4 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 border-b border-white/10 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white tracking-wide">
          Actividad reciente
        </h3>

        {subjects.length > 0 && (
          <select
            value={selected ?? ""}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="text-sm bg-[#0E1231] border border-white/10 rounded-md px-2 py-1 text-white"
          >
            {subjects.map((s) => (
              <option key={s.subjectId} value={s.subjectId}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="p-6">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-300">
            <FiLoader className="animate-spin" /> Cargando…
          </div>
        ) : err ? (
          <p className="text-slate-300">{err}</p>
        ) : !data ? (
          <p className="text-slate-300">Selecciona una materia.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <Chip>Bloque #{data.block}</Chip>
              <Chip>ID {data.attemptId}</Chip>
              {data.timedOut && <Chip>Tiempo agotado</Chip>}
            </div>

            <div className="grid grid-cols-3 gap-3 mb-2">
              <Card className="p-4 text-center bg-white/5">
                <p className="text-xs text-slate-300">Duración</p>
                <p className="text-2xl font-bold">
                  {formatDuration(data.durationMs)}
                </p>
              </Card>
              <Card className="p-4 text-center bg-white/5">
                <p className="text-xs text-slate-300">Preguntas vistas</p>
                <p className="text-2xl font-bold">{data.total}</p>
              </Card>
              <Card className="p-4 text-center bg-white/5">
                <p className="text-xs text-slate-300">Fecha</p>
                <p className="text-sm font-semibold">
                  {formatDate(data.finishedAt)}
                </p>
              </Card>
            </div>

            <p className="text-[12px] text-slate-400">
              Este resumen es informativo. Los resultados finales de la materia
              se mostrarán al completar todas las rachas.
            </p>
          </>
        )}
      </div>
    </Card>
  );
};

// Header
const ProgressHeader = ({
  user,
  onBack,
  onOpenMenu,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  onBack: () => void;
  onOpenMenu: () => void;
}) => (
  <header className="mb-8">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <motion.button
          onClick={onBack}
          className="hidden md:inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
        >
          <FiArrowLeft className="text-lg" />
          <span className="font-medium">Volver</span>
        </motion.button>

        <img
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
            user?.fullName || "Estudiante"
          )}`}
          alt="Perfil"
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/5 p-1 border border-white/10"
        />

        <div>
          <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
            Hola,{" "}
            <span className="text-white/90">{user?.name || "Estudiante"}</span>
          </h1>
          <p className="text-sm text-slate-300/90">{user?.lastName || ""}</p>
        </div>
      </div>

      <button
        className="p-2 rounded-xl hover:bg-white/10 transition-colors"
        onClick={onOpenMenu}
      >
        <FiMenu size={28} />
      </button>
    </div>
  </header>
);

// Main
const ProgressAcademic = () => {
  const navigate = useNavigate();
  const { user, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [data, setData] = useState<AcademicDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  if (isAuthLoading) return;

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await fetchAcademicData();
      setData(result);
      setError(null);
    } catch (err) {
      setError("No se pudo cargar la información. Inténtalo más tarde.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (user) loadData();
  else setLoading(false);

// 👇 ahora dependemos también de "refresh"
}, [user, isAuthLoading, location.state?.refresh]);

  const heroBanners: Announcement[] = [
    {
      title: "Sigue con tu siguiente racha",
      description: "Completa tus rachas para mejorar tu puntaje.",
      url: Banner3D,
    },
    {
      title: "Explora tu progreso",
      description: "Revisa tus materias y estadísticas del semestre.",
      url: Banner4D,
    },
  ];

  const renderContent = () => {
    if (isAuthLoading || loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;
    if (!data) return null;

    const { student, coursesBySemester, performanceData } = data;
    const semesters = Object.keys(coursesBySemester).sort((a, b) => Number(a) - Number(b));
    const allCourses = semesters.flatMap((k) => coursesBySemester[k] || []);
    const hasAnyProgress = allCourses.some((c) => Number(c.progressValue ?? 0) > 0);

    const header = (
      <ProgressHeader
        user={user}
        onBack={() => navigate("/dashboard")}
        onOpenMenu={() => setIsMenuOpen(true)}
      />
    );

    if (!hasAnyProgress) {
      return (
        <>
          {header}
          <div className="mb-8">
            <AnnouncementsCarousel items={[]} />
          </div>
          <EmptyState onStart={() => navigate("/dashboard")} />
        </>
      );
    }

    const selectableSubjects = Array.from(
      new Map(allCourses.map((c) => [c.subjectId, { subjectId: c.subjectId, name: c.name }])).values()
    );

    return (
      <>
        {header}

        <div className="mb-8">
          <AnnouncementsCarousel items={heroBanners} />
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-5 xl:grid-cols-12 gap-6">
            <div className="md:col-span-2 xl:col-span-4 relative overflow-hidden rounded-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-indigo-500/10 to-transparent" />
              <div className="relative flex flex-col xl:flex-row items-center gap-6 h-full p-8 bg-white/5 backdrop-blur-xl border border-white/10">
                <img
                  src={TrophyImage}
                  alt="Trofeo de Progreso"
                  className="w-28 h-28 md:w-32 md:h-32 object-contain"
                />
                <div className="text-center xl:text-left">
                  <h2 className="text-2xl font-bold mb-1 tracking-tight">
                    Tu progreso académico
                  </h2>
                  <p className="text-slate-200/85 mb-4">
                    Resumen actualizado de tu avance.
                  </p>
                  <div>
                    <p className="text-slate-300 text-sm">Avance general</p>
                    <p className="text-4xl font-extrabold">
                      <AnimatedNumber to={student.progress} />%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden xl:flex xl:col-span-2 items-center justify-center min-h-[280px]">
              <Card className="w-full h-full p-0 overflow-hidden">
                <RiveCharacterAnimation />
              </Card>
            </div>

            <div className="md:col-span-3 xl:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1 space-y-4">
                <AnimatedMetricCard
                  icon={<FiCheckCircle size={18} />}
                  title="Materias presentadas"
                  value={student.approvedSubjects}
                />
                <AnimatedMetricCard
                  icon={<FiBookOpen size={18} />}
                  title="Créditos cursados"
                  value={student.credits}
                />
                <AnimatedMetricCard
                  icon={<FiTrendingUp size={18} />}
                  title="Rendimiento global"
                  value={student.performance}
                />
              </div>
              <div className="sm:col-span-2">
                <RadarPerformanceChart performanceData={performanceData} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="md:col-span-3">
              <ResponsiveCoursesTable allCourses={coursesBySemester} />
            </div>

            <div className="md:col-span-2">
              <LastAttemptSummaryCard subjects={selectableSubjects} />
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <div
      className="h-screen text-white font-sans relative flex flex-col overflow-x-hidden"
      style={{
        background: "linear-gradient(to bottom, #001f4d, #0b0046, #0a1a2f)",
      }}
    >
      <Menu isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      <main className="flex-1 overflow-y-auto pt-14 px-4 sm:px-6 md:px-8 relative">
        {renderContent()}
      </main>
    </div>
  );
};

export default ProgressAcademic;
