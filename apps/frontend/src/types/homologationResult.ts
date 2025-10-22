export type EquivalenceRule = {
  id: string;
  target: {
    programCode: string;
    meshCode: string;
    courseCode: string;
    courseName: string;
    credits: number;
  };
  sources: Array<{
    programCode: string;
    meshCode: string;
    courseCode: string;
    courseName: string;
    credits: number;
  }>;
  applies: boolean;
  ruleType: "Regla 1:1" | "Regla de Fusión" | "Regla de Sustitución";
  justification: string;
  resultText: string;
};

export const mockHomologation = {
  summary: {
    correct: 20,
    total: 30,
    pct: 66.7,
    approvedCourses: 5,
    totalCourses: 10,
    pctApproved: 50,
    overallBand: "Básico",
    status: "En curso",
    lastComputedAt: new Date().toISOString(),
    programName: "Contaduría Pública",
  },
  bySemester: [
    {
      semester: 1,
      courses: [
        {
          courseId: "FUND-ADM",
          name: "Fundamentos de administración",
          correct: 14,
          total: 20,
          pct: 70,
          status: "Aprobado",
        },
        {
          courseId: "FUND-ECO",
          name: "Fundamentos de economía",
          correct: 6,
          total: 10,
          pct: 60,
          status: "En curso",
        },
      ],
    },
    {
      semester: 2,
      courses: [
        {
          courseId: "LOGI-BASE",
          name: "Lógica básica",
          correct: 8,
          total: 15,
          pct: 53,
          status: "En curso",
        },
        {
          courseId: "COMU-1",
          name: "Comunicación I",
          correct: 12,
          total: 15,
          pct: 80,
          status: "Aprobado",
        },
      ],
    },
  ],
  domains: [
    { domain: "Lógica", pct: 62 },
    { domain: "Comunicación", pct: 78 },
    { domain: "Álgebra", pct: 48 },
    { domain: "Cálculo", pct: 66 },
    { domain: "Geometría", pct: 58 },
  ],
  improvements: [
    {
      topic: "Álgebra básica",
      band: "Bajo",
      reason: "48% (<50%)",
      actions: ["Revisar Guía 2", "Taller de ecuaciones lineales"],
    },
    {
      topic: "Lógica proposicional",
      reason: "35% (<50%)",
      band: "Básico",
      actions: ["Banco de prácticas 1–3", "Video: Conectores lógicos"],
    },
    {
      topic: "Geometría analítica",
      reason: "28% (<50%)",
      band: "Básico",
      actions: ["Taller 1: Rectas", "Guía de ejercicios 5"],
    },
  ],
  justification: [
    "Las materias se aprueban con ≥ 70% de aciertos.",
    "La banda global se calcula con la rúbrica institucional (0–20 Deficiente, 20–40 Bajo, 40–60 Básico, 60–80 Aceptable, 80–100 Superior).",
    "No se muestran ítems correctos/incorrectos; se reporta desempeño por materias y dominios.",
  ],
  triggeredRules: [
    {
      rule: "Equivalencia básica de negocios",
      explanation:
        "Aprobaste Fund. Adm (70%) y Comun. I (80%) → se homologa “Introducción a Negocios”.",
    },
  ],
  rulesSnapshot: [
    {
      name: "Equivalencia básica de negocios",
      kind: "ALL_OF",
      description: "Aprobar A y B (≥70%) → homologa X.",
    },
    {
      name: "Equivalencia cuantitativa",
      kind: "THRESHOLD",
      description:
        "Si “Matemáticas” ≥80% → homologa “Razonamiento cuantitativo”.",
    },
  ],
  equivalenceRules: [
    {
      id: "R-101",
      target: {
        programCode: "1TC01",
        meshCode: "2033D",
        courseCode: "DIS01",
        courseName: "LÓGICA PARA ESCUELA DE INGENIERÍAS",
        credits: 2,
      },
      sources: [
        {
          programCode: "1TC58",
          meshCode: "2033N",
          courseCode: "DIS01",
          courseName: "LÓGICA PARA ESCUELA DE INGENIERÍAS",
          credits: 2,
        },
      ],
      applies: true,
      ruleType: "Regla 1:1",
      justification:
        "Se aprueba la homologación bajo la Regla 1:1, con equivalencia total en contenidos y créditos.",
      resultText:
        "Asignatura origen → LÓGICA PARA ESCUELA DE INGENIERÍAS (homologada).",
    },
    {
      id: "R-202",
      target: {
        programCode: "1TC01",
        meshCode: "2033N",
        courseCode: "26003",
        courseName: "Fundamentos de Mercadeo",
        credits: 3,
      },
      sources: [
        {
          programCode: "1TC01",
          meshCode: "1011D",
          courseCode: "26003",
          courseName: "DIRECCIÓN DE VENTAS",
          credits: 3,
        },
      ],
      applies: true,
      ruleType: "Regla de Fusión",
      justification:
        "Se valida la suma de contenidos y créditos equivalentes (fusión).",
      resultText: "Asignaturas origen → Fundamentos de Mercadeo (homologada).",
    },
  ],
};
