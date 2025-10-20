// src/pages/Dashboard/ResultadosHomologacion.tsx
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowLeft,
  FiPercent,
  FiCheckCircle,
  FiBookOpen,
  FiTrendingUp,
  FiArrowRight,
  FiChevronDown,
  FiMenu, // Se importa el ícono del menú
} from "react-icons/fi";

import Card from "../../../components/Stadistics/Card";
import { mockHomologation } from "../../../types/homologationResult";

// Importa tu componente de Menú
// Asegúrate de que la ruta sea la correcta para tu proyecto
import Menu from "../../../components/Ui/Menu";

/* ===================== Tipos derivados del mock ===================== */
type H = typeof mockHomologation;
type Summary = H["summary"];
type ImprovementItem = H["improvements"][number];
type EquivalenceRule = H["equivalenceRules"][number];
type SemesterBlock = H["bySemester"][number];
type CourseStatus = SemesterBlock["courses"][number]["status"]; // 'Aprobado' | 'En curso' | 'En riesgo'

/* ===================== Helpers UI ===================== */
const Badge = ({
  tone = "slate",
  children,
}: {
  tone?: "green" | "red" | "yellow" | "slate";
  children: ReactNode;
}) => {
  const map = {
    green: "text-emerald-300 bg-emerald-500/20",
    red: "text-rose-300 bg-rose-500/20",
    yellow: "text-amber-300 bg-amber-500/20",
    slate: "text-slate-300 bg-white/10",
  } as const;
  return (
    <span
      className={`px-2 py-0.5 text-xs font-medium rounded-full ${map[tone]}`}
    >
      {children}
    </span>
  );
};

const toneByStatus = (s: CourseStatus): "green" | "red" | "yellow" =>
  s === "Aprobado" ? "green" : s === "En riesgo" ? "red" : "yellow";

/* ===================== Subcomponentes ===================== */
function Kpis({ summary }: { summary: Summary }) {
  const Item = ({
    icon,
    label,
    value,
  }: {
    icon: ReactNode;
    label: string;
    value: string;
  }) => (
    <Card className="p-4 flex items-center gap-3">
      <div className="p-2 rounded-xl bg-white/10 text-cyan-300">{icon}</div>
      <div>
        <p className="text-xs text-white/70">{label}</p>
        <p className="text-xl font-semibold">{value}</p>
      </div>
    </Card>
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Item
        icon={<FiPercent size={18} />}
        label="Correctas / Total"
        value={`${summary.correct}/${summary.total}`}
      />
      <Item
        icon={<FiTrendingUp size={18} />}
        label="Acierto global"
        value={`${summary.pct.toFixed(1)}%`}
      />
      <Item
        icon={<FiCheckCircle size={18} />}
        label="Cursos aprobados"
        value={`${summary.approvedCourses}/${summary.totalCourses}`}
      />
      <Item
        icon={<FiBookOpen size={18} />}
        label="Avance homologado"
        value={`${summary.pctApproved.toFixed(0)}%`}
      />
    </div>
  );
}

function ImprovementsPanel({ items }: { items: ImprovementItem[] }) {
  return (
    <Card className="p-6">
      <h3 className="text-sm font-semibold text-white/90 mb-4 tracking-wide">
        Temas a mejorar
      </h3>
      <div className="space-y-4">
        {items.map((it, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="text-sm text-white/70">{it.band}</div>
            <div className="font-semibold">{it.topic}</div>
            {"reason" in it && it.reason && (
              <div className="text-xs text-white/60 mt-1">
                Causa: {it.reason}
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {it.actions.map((a, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 text-xs"
                >
                  <FiArrowRight /> {a}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function RulesPanel({ rules }: { rules: EquivalenceRule[] }) {
  const typeTone = (t: EquivalenceRule["ruleType"]) =>
    t === "Regla 1:1" ? "green" : t === "Regla de Fusión" ? "yellow" : "slate";

  return (
    <Card className="p-6">
      <h3 className="text-sm font-semibold text-white/90 mb-4 tracking-wide">
        Reglas de homologación
      </h3>

      <div className="space-y-4">
        {rules.map((r) => {
          const totalSourceCredits = r.sources.reduce(
            (acc, s) => acc + s.credits,
            0
          );

          return (
            <div
              key={r.id}
              className="rounded-2xl bg-white/5 border border-white/10 p-4"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center gap-3 justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-white/80 font-semibold">
                    {r.ruleType}
                  </span>
                  <span className="text-xs text-white/60">#{r.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={r.applies ? "green" : "slate"}>
                    {r.applies ? "Aplica" : "No aplica"}
                  </Badge>
                  <Badge tone={typeTone(r.ruleType)}>{r.ruleType}</Badge>
                </div>
              </div>

              {/* Cuerpo */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Destino */}
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-white/60 mb-1">
                    Destino (malla nueva)
                  </div>
                  <div className="font-semibold">{r.target.courseName}</div>
                  <div className="text-sm text-white/80 mt-1">
                    {r.target.programCode} · Malla {r.target.meshCode} · Código{" "}
                    {r.target.courseCode}
                  </div>
                  <div className="mt-2 text-xs text-white/60">
                    Créditos destino: {r.target.credits}
                  </div>
                </div>

                {/* Origen */}
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-white/60 mb-1">
                    Origen {r.sources.length > 1 ? "(fusión)" : ""}
                  </div>

                  <div className="space-y-2">
                    {r.sources.map((s, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-white/5 border border-white/10 p-2"
                      >
                        <div className="font-medium">{s.courseName}</div>
                        <div className="text-xs text-white/70">
                          {s.programCode} · Malla {s.meshCode} · Código{" "}
                          {s.courseCode}
                        </div>
                        <div className="text-xs text-white/60 mt-1">
                          Créditos: {s.credits}
                        </div>
                      </div>
                    ))}
                  </div>

                  {r.sources.length > 1 && (
                    <div className="mt-2 text-xs text-white/60">
                      Créditos origen (suma): {totalSourceCredits}
                    </div>
                  )}
                </div>
              </div>

              {/* Justificación / Resultado */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-white/60 mb-1">
                    Justificación
                  </div>
                  <div className="text-sm text-white/80">{r.justification}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-white/60 mb-1">Resultado</div>
                  <div className="text-sm text-white/80">{r.resultText}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function JustificationAccordion({ items }: { items: H["justification"] }) {
  const [open, setOpen] = useState(true);
  return (
    <Card className="p-6">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-left"
      >
        <h3 className="text-sm font-semibold text-white/90 tracking-wide">
          Cómo se calificó
        </h3>
        <FiChevronDown
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul className="mt-4 list-disc pl-5 space-y-1 text-white/80 text-sm">
          {items.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function SemesterProgress({ blocks }: { blocks: H["bySemester"] }) {
  return (
    <Card className="p-6">
      <h3 className="text-sm font-semibold text-white/90 mb-4 tracking-wide">
        Progreso por semestre
      </h3>
      <div className="space-y-6">
        {blocks.map((b) => (
          <div key={b.semester}>
            <div className="mb-3 text-white/80 text-sm">
              Semestre {b.semester}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {b.courses.map((c) => (
                <div
                  key={c.courseId}
                  className="p-4 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">{c.name}</h4>
                    <Badge tone={toneByStatus(c.status)}>{c.status}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-white/80">
                    <span>
                      {c.correct}/{c.total} correctas
                    </span>
                    <span className="font-semibold">{Math.round(c.pct)}%</span>
                  </div>
                  <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-2 bg-gradient-to-r from-cyan-400 to-indigo-500"
                      style={{ width: `${Math.round(c.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ===================== Página ===================== */
export default function ResultadosHomologacion() {
  const navigate = useNavigate();
  const [data, setData] = useState<H | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setData(mockHomologation), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="min-h-screen text-white relative pt-10" // <-- MODIFICACIÓN AQUÍ
      style={{
        background: "linear-gradient(to bottom, #001f4d, #0b0046, #0a1a2f)",
      }}
    >
      <Menu isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

      {/* --- MODIFICADO --- Header con fecha y botón de menú */}
      <header className="p-6 flex items-center justify-between">
        {/* Lado izquierdo del header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="hidden md:inline-flex items-center gap-2 text-white/80 hover:text-white"
          >
            <FiArrowLeft /> Volver
          </button>
          <div>
            <h1 className="text-2xl font-bold leading-tight">
              Resultados de homologación
            </h1>
            <p className="text-white/70 text-sm">
              {data?.summary.programName ?? "Programa"}
            </p>
          </div>
        </div>

        {/* Lado derecho del header */}
        <div className="flex items-center gap-4">
          {/* La fecha, que se oculta en pantallas pequeñas (sm) para no saturar */}
          <div className="hidden sm:block text-sm text-white/60">
            {data
              ? `Actualizado: ${new Date(
                  data.summary.lastComputedAt
                ).toLocaleString()}`
              : "Cargando..."}
          </div>
          {/* El botón del menú */}
          <button
            className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            onClick={() => setIsMenuOpen(true)}
          >
            <FiMenu size={28} />
          </button>
        </div>
      </header>

      {/* Contenido */}
      <motion.main
        className="px-6 pb-10 space-y-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {data ? (
          <>
            <Kpis summary={data.summary} />
            <ImprovementsPanel items={data.improvements} />
            <RulesPanel rules={data.equivalenceRules} />
            <JustificationAccordion items={data.justification} />
            <SemesterProgress blocks={data.bySemester} />
          </>
        ) : (
          <div className="text-center text-white/70">Cargando datos...</div>
        )}
      </motion.main>
    </div>
  );
}
