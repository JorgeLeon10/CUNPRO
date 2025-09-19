// apps/backend/src/seed-data/questions.data.ts
import { Prisma, QuestionType } from "@prisma/client";

export type QuestionSeedData =
  Omit<Prisma.QuestionCreateManyInput, "subjectId" | "answer" | "options"> & {
    answer: Prisma.InputJsonValue;
    options?: Prisma.InputJsonValue;
  };

/* ---------- MULTIPLE CHOICE ---------- */
type MCQSeed = {
  a: string; b: string; c: string; d: string; correct: string;
  context?: string;
  question?: string;
};

const mcq = (text: string, block: number, opts: MCQSeed): QuestionSeedData => ({
  text,
  type: QuestionType.MULTIPLE_CHOICE,
  block,
  options: opts as Prisma.InputJsonValue,
  answer: opts.correct as Prisma.InputJsonValue, // 👈 JSON (string)
});

/* ---------- INTERACTIVE: ORDERING ---------- */
type InteractiveItemSeed = { id: string; label: string; icon: string };

const interactiveOrdering = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  instruction = "Arrastra los conceptos al orden correcto"
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ORDERING",
    instruction,
    items,
  } as Prisma.InputJsonValue,
  answer: items.map((i) => i.id) as Prisma.InputJsonValue, // 👈 array JSON, NO stringify
});

/* ---------- INTERACTIVE: ELIMINATION ---------- */
const interactiveElimination = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  correctId: string,
  instruction = "Elimina todas las opciones incorrectas y deja la correcta"
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ELIMINATION",
    instruction,
    items,
  } as Prisma.InputJsonValue,
  answer: correctId as Prisma.InputJsonValue, // 👈 string JSON
});

/* ---------- INTERACTIVE: FILL_IN_BLANKS ---------- */
type FillChoice = { id: string; label: string };

const interactiveFillBlanks = (
  text: string,
  block: number,
  textWithBlanks: string, // usa __BLANK__ para los huecos
  choices: FillChoice[],
  answerIds: string[]       // ids en orden de los blanks
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "FILL_IN_BLANKS",
    text: textWithBlanks,
    choices,
  } as Prisma.InputJsonValue,
  answer: answerIds as Prisma.InputJsonValue, // 👈 array JSON
});

/* ---------- CASE STUDY ---------- */
type CaseStudySeed = {
  context: string;
  contextExtended?: string;
  question: string;
  choices: string[];
  answer: string;
};

const caseStudy = (text: string, block: number, opts: CaseStudySeed): QuestionSeedData => ({
  text,
  type: QuestionType.CASE_STUDY,
  block,
  options: {
    context: opts.context,
    contextExtended: opts.contextExtended,
    question: opts.question,
    choices: opts.choices,
  } as Prisma.InputJsonValue,
  answer: opts.answer as Prisma.InputJsonValue, // 👈 string JSON
});

/* ------------------------- Ejemplo por materia ------------------------- */

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // ==================================================================
  // MATERIA: Fundamentos de Mercadeo (AED04)
  // ==================================================================
  AED04: [
    // --- RACHA 1 COMPLETA (1 Interactiva, 1 Opción Múltiple, 4 Casos de Estudio) ---
    interactiveOrdering("El Circuito Económico", 1, [
      { id: "prod", label: "Producción", icon: "FaIndustry" },
      { id: "dist", label: "Distribución", icon: "FaTruck" },
      { id: "cons", label: "Consumo", icon: "FaShoppingCart" },
    ], "Ordena los tres componentes principales del circuito económico para representar el flujo correcto de bienes y servicios."),
    
    mcq("Marketing Mix", 1, {
      question: "¿Cuáles son los componentes del Marketing Mix tradicional (4 P's)?",
      context: "Es el conjunto de herramientas tácticas que la empresa combina para producir la respuesta deseada en el mercado meta.",
      a: "Producto, Precio, Plaza, Promoción",
      b: "Público, Pauta, Plan, Proceso",
      c: "Personas, Planeta, Producción, Precio",
      d: "Prioridad, Planificación, Presupuesto, Plaza",
      correct: "Producto, Precio, Plaza, Promoción",
    }),
    
    caseStudy("Diferenciación de Producto", 1, {
      context: "Una nueva cafetería abre frente a un Starbucks. En lugar de competir por precio, ofrece café de especialidad de origen único, un ambiente tranquilo para trabajar y pastelería artesanal.",
      // 👇 CONTEXTO AMPLIADO RESTAURADO
      contextExtended: "El 'Producto' no es solo el bien tangible, sino toda la experiencia. Al ofrecer un producto diferenciado (mejor calidad, ambiente, exclusividad), la nueva cafetería atrae a un nicho de mercado que busca algo más que la oferta estandarizada de la gran cadena.",
      question: "¿En qué elemento del Marketing Mix se está diferenciando principalmente?",
      choices: ["Producto", "Precio", "Plaza", "Promoción"],
      answer: "Producto",
    }),

    caseStudy("Segmentación de Mercado", 1, {
      context: "Una marca de autos de lujo enfoca toda su publicidad en revistas de negocios, patrocinios de torneos de golf y eventos exclusivos para ejecutivos.",
      // 👇 CONTEXTO AMPLIADO RESTAURADO
      contextExtended: "La segmentación consiste en dividir un mercado amplio en grupos más pequeños con necesidades o características similares. Al dirigirse a un segmento específico (ejecutivos de altos ingresos), la marca puede usar sus recursos de marketing de manera más eficiente y con un mensaje mucho más relevante.",
      question: "¿Qué estrategia de marketing fundamental está aplicando la marca?",
      choices: ["Marketing de Masas", "Segmentación de Mercado", "Marketing Viral", "Promoción de Ventas"],
      answer: "Segmentación de Mercado",
    }),

    caseStudy("Valor Percibido por el Cliente", 1, {
      context: "Un consumidor elige comprar un smartphone de una marca reconocida por $1000, aunque otro dispositivo con características técnicas casi idénticas de una marca menos conocida cuesta $600.",
      // 👇 CONTEXTO AMPLIADO RESTAURADO
      contextExtended: "El valor percibido es la evaluación que hace un cliente de los beneficios de un producto frente a su costo. Este valor incluye factores emocionales y sociales, como la confianza en la marca, el estatus y la calidad percibida, que a menudo superan una simple comparación de características técnicas.",
      question: "¿Qué concepto económico y de marketing explica mejor esta decisión de compra?",
      choices: ["Costo de Producción", "Valor Percibido", "Análisis de Competencia", "Elasticidad de la Demanda"],
      answer: "Valor Percibido",
    }),

    caseStudy("Canal de Distribución (Plaza)", 1, {
      context: "Una empresa de cosméticos vende sus productos a través de su propia página web con envío directo, en grandes tiendas por departamento y mediante una red de vendedoras por catálogo.",
      // 👇 CONTEXTO AMPLIADO RESTAURADO
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "¿Qué elemento del Marketing Mix describe esta estrategia de múltiples puntos de venta?",
      choices: ["Producto", "Precio", "Plaza (Distribución)", "Promoción"],
      answer: "Plaza (Distribución)",
    }),
  ],

   // ==================================================================
  // MATERIA: Fundamentos de Administración (AED01) - (NUEVO)
  // ==================================================================
  AED01: [
    // --- RACHA 1 COMPLETA ---
    interactiveOrdering("Proceso Administrativo", 1, [
        { id: "plan", label: "Planeación", icon: "FaClipboardList" },
        { id: "org", label: "Organización", icon: "FaSitemap" },
        { id: "dir", label: "Dirección", icon: "FaBullhorn" },
        { id: "ctrl", label: "Control", icon: "FaTasks" },
    ], "Ordena las fases del proceso administrativo según el modelo clásico."),

    mcq("Teorías Clásicas", 1, {
      question: "¿Quién es considerado el padre de la Teoría de la Administración Científica?",
      context: "Esta teoría se enfoca en la eficiencia y la productividad a través de la racionalización del trabajo del obrero.",
      a: "Henry Fayol",
      b: "Elton Mayo",
      c: "Frederick Taylor",
      d: "Max Weber",
      correct: "Frederick Taylor",
    }),

    caseStudy("Análisis FODA", 1, {
      context: "Una empresa de software identifica que un competidor principal ha quebrado. Al mismo tiempo, se da cuenta de que su equipo de soporte técnico está sobrecargado y mal capacitado.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "El quiebre del competidor y la deficiencia del equipo técnico representan, respectivamente:",
      choices: ["Fortaleza y Debilidad", "Oportunidad y Amenaza", "Oportunidad y Debilidad", "Fortaleza y Amenaza"],
      answer: "Oportunidad y Debilidad",
    }),

    caseStudy("Identificación de Estilo de Liderazgo", 1, {
      context: "Un gerente de proyecto involucra a todo su equipo en el proceso de toma de decisiones, fomentando la colaboración y valorando las opiniones de todos antes de llegar a un consenso.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "¿Qué estilo de liderazgo está aplicando principalmente este gerente?",
      choices: ["Autocrático", "Democrático", "Laissez-faire", "Transaccional"],
      answer: "Democrático",
    }),

    caseStudy("Estructura Organizacional", 1, {
      context: "Una corporación global tiene divisiones separadas para América del Norte, Europa y Asia, cada una con su propio presidente y equipos de marketing, ventas y operaciones.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "¿Qué tipo de estructura organizacional se describe?",
      choices: ["Funcional", "Matricial", "Geográfica", "Plana"],
      answer: "Geográfica",
    }),
    caseStudy("Estructura Organizacionales ejemplos", 1, {
      context: "Una corporación global tiene divisiones separadas para América del Norte, Europa y Asia, cada una con su propio presidente y equipos de marketing, ventas y operaciones.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "¿Qué tipo de estructura organizacional se describe?",
      choices: ["Funcional", "Matricial", "Geográfica", "Plana"],
      answer: "Geográfica",
    }),
  ],

  // ==================================================================
  // MATERIA: Contabilidad Básica (AED02) - (NUEVO)
  // ==================================================================
  AED02: [
    // --- RACHA 1 COMPLETA ---
    interactiveFillBlanks(
      "Ecuación Contable", 1,
      "La ecuación contable fundamental establece que __BLANK__ es igual a __BLANK__ más __BLANK__.",
      [
        { id: "activo", label: "Activo" },
        { id: "pasivo", label: "Pasivo" },
        { id: "patrimonio", label: "Patrimonio" },
        { id: "ingreso", label: "Ingreso" },
      ],
      ["activo", "pasivo", "patrimonio"]
    ),

    mcq("Naturaleza de las Cuentas", 1, {
      question: "¿Cuál es la naturaleza de las cuentas de gastos y cómo aumentan su saldo?",
      context: "En contabilidad de partida doble, cada cuenta tiene una naturaleza 'débito' o 'crédito' que determina cómo se registran los aumentos y disminuciones.",
      a: "Naturaleza crédito, aumentan con créditos",
      b: "Naturaleza débito, aumentan con débitos",
      c: "Naturaleza crédito, aumentan con débitos",
      d: "Naturaleza débito, aumentan con créditos",
      correct: "Naturaleza débito, aumentan con débitos",
    }),
    
    caseStudy("Interpretación del Estado de Resultados", 1, {
      context: "Una empresa reporta Ingresos por Ventas de $50,000 y un Costo de Mercancía Vendida de $20,000. Sus gastos operativos (salarios, alquiler) suman $15,000.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "¿Cuál es la utilidad neta de la empresa antes de impuestos?",
      choices: ["$50,000", "$30,000", "$20,000", "$15,000"],
      answer: "$15,000",
    }),

    caseStudy("Análisis del Balance General", 1, {
      context: "El balance general de una empresa muestra Activos Totales por $100,000 y Pasivos Totales por $40,000.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "Basado en la ecuación contable, ¿cuál es el valor del Patrimonio de la empresa?",
      choices: ["$140,000", "$60,000", "$40,000", "No se puede determinar"],
      answer: "$60,000",
    }),
    caseStudy("analisis interde ejemplo", 1, {
      context: "El balance general de una empresa muestra Activos Totales por $100,000 y Pasivos Totales por $40,000.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "Basado en la ecuación contable, ¿cuál es el valor del Patrimonio de la empresa?",
      choices: ["$140,000", "$60,000", "$40,000", "No se puede determinar"],
      answer: "$60,000",
    }),
    caseStudy("Reconoce los diferentes elementos", 1, {
      context: "El balance general de una empresa muestra Activos Totales por $100,000 y Pasivos Totales por $40,000.",
      contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieren comprar, maximizando su alcance y conveniencia.",
      question: "Basado en la ecuación contable, ¿cuál es el valor del Patrimonio de la empresa?",
      choices: ["$140,000", "$60,000", "$40,000", "No se puede determinar"],
      answer: "$60,000",
    }),
  ],
};

