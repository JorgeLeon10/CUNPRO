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
  // MATERIA: Fundamentos de Mercadeo (AED04) - 6 RACHAS COMPLETAS
  // ==================================================================
  AED04: [
    // --- RACHA 1 (1 Interactiva, 1 Opción Múltiple, 4 Casos de Estudio) ---
    interactiveOrdering("El Circuito Económico", 1, [
      { id: "prod", label: "Producción", icon: "FaIndustry" },
      { id: "dist", label: "Distribución", icon: "FaTruck" },
      { id: "cons", label: "Consumo", icon: "FaShoppingCart" },
    ], "Ordena los componentes del circuito económico."),
    mcq("Marketing Mix (4 P's)", 1, {
      question: "¿Cuáles son los componentes del Marketing Mix tradicional?",
      context: "Herramientas tácticas para alcanzar al mercado meta.",
      a: "Producto, Precio, Plaza, Promoción",
      b: "Público, Pauta, Plan, Proceso",
      c: "Personas, Planeta, Producción, Precio",
      d: "Prioridad, Planificación, Presupuesto, Plaza",
      correct: "Producto, Precio, Plaza, Promoción",
    }),
    caseStudy("Diferenciación de Producto", 1, {
      context: "Una nueva cafetería ofrece café de especialidad y ambiente tranquilo frente a un Starbucks.",
      question: "¿En qué elemento del Marketing Mix se está diferenciando?",
      choices: ["Producto", "Precio", "Plaza", "Promoción"],
      answer: "Producto",
    }),
    caseStudy("Segmentación de Mercado", 1, {
      context: "Una marca de autos de lujo enfoca su publicidad en revistas de negocios y torneos de golf.",
      question: "¿Qué estrategia fundamental está aplicando la marca?",
      choices: ["Marketing de Masas", "Segmentación de Mercado", "Marketing Viral", "Promoción de Ventas"],
      answer: "Segmentación de Mercado",
    }),
    caseStudy("Valor Percibido por el Cliente", 1, {
      context: "Un consumidor paga $1000 por un smartphone de marca, aunque uno similar de otra marca cuesta $600.",
      question: "¿Qué concepto explica mejor esta decisión?",
      choices: ["Costo de Producción", "Valor Percibido", "Análisis de Competencia", "Elasticidad de la Demanda"],
      answer: "Valor Percibido",
    }),
    caseStudy("Canal de Distribución (Plaza)", 1, {
      context: "Una empresa de cosméticos vende por web, en tiendas por departamento y por catálogo.",
      question: "¿Qué elemento del Marketing Mix describe esta estrategia?",
      choices: ["Producto", "Precio", "Plaza (Distribución)", "Promoción"],
      answer: "Plaza (Distribución)",
    }),

    // --- RACHA 2 (1 Opción Múltiple, 5 Casos de Estudio) ---
    mcq("Análisis FODA", 2, {
        question: "En un análisis FODA, ¿qué representan las Oportunidades y Amenazas?",
        context: "Es una herramienta de planificación estratégica que analiza factores internos y externos.",
        a: "Factores internos que la empresa puede controlar.",
        b: "Factores externos que la empresa no puede controlar.",
        c: "Factores positivos (Fortalezas y Oportunidades).",
        d: "Factores negativos (Debilidades y Amenazas).",
        correct: "Factores externos que la empresa no puede controlar.",
    }),
    caseStudy("Branding y Posicionamiento", 2, {
        context: "Una marca de bebidas energéticas asocia consistentemente su imagen con deportes extremos y atletas de alto rendimiento.",
        question: "¿Qué está construyendo la marca en la mente del consumidor?",
        choices: ["Una estrategia de bajo costo", "Un posicionamiento de marca claro", "Un canal de distribución masivo", "Una promoción de ventas"],
        answer: "Un posicionamiento de marca claro",
    }),
    caseStudy("Marketing Digital: SEO", 2, {
        context: "Una tienda de flores online ha trabajado para que su sitio web aparezca en los primeros resultados de Google cuando alguien busca 'enviar rosas a domicilio'.",
        question: "¿Qué técnica de marketing digital está utilizando?",
        choices: ["Marketing de Afiliados", "Publicidad en Redes Sociales (SMM)", "Optimización para Motores de Búsqueda (SEO)", "Email Marketing"],
        answer: "Optimización para Motores de Búsqueda (SEO)",
    }),
    caseStudy("Ciclo de Vida del Producto", 2, {
        context: "Las ventas de un modelo de smartphone han comenzado a disminuir rápidamente, y la empresa está planeando lanzar una nueva versión mejorada.",
        question: "¿En qué etapa del ciclo de vida se encuentra probablemente el producto actual?",
        choices: ["Introducción", "Crecimiento", "Madurez", "Declive"],
        answer: "Declive",
    }),
    caseStudy("Fijación de Precios Psicológicos", 2, {
        context: "Un producto en un supermercado tiene un precio de $9.99 en lugar de $10.00.",
        question: "¿Qué estrategia de fijación de precios se está aplicando?",
        choices: ["Precio de penetración", "Precio de prestigio", "Precio psicológico", "Precio basado en el costo"],
        answer: "Precio psicológico",
    }),
    caseStudy("Investigación de Mercados", 2, {
        context: "Antes de lanzar un nuevo sabor de refresco, una empresa realiza encuestas y focus groups para conocer la opinión de los consumidores.",
        question: "¿Qué proceso crucial está llevando a cabo la empresa?",
        choices: ["Promoción de ventas", "Relaciones públicas", "Investigación de mercados", "Publicidad"],
        answer: "Investigación de mercados",
    }),

    // --- RACHA 3 (Repite estructura de Racha 1) ---
    interactiveOrdering("Embudo de Ventas (AIDA)", 3, [
        { id: "a1", label: "Atención", icon: "FaEye" },
        { id: "a2", label: "Interés", icon: "FaHandPointRight" },
        { id: "a3", label: "Deseo", icon: "FaHeart" },
        { id: "a4", label: "Acción", icon: "FaShoppingCart" },
    ], "Ordena las fases del modelo AIDA en el embudo de ventas."),
    mcq("Tipos de Mercado", 3, {
        question: "¿Cómo se denomina al mercado compuesto por empresas que compran bienes para usarlos en sus propios procesos de producción?",
        context: "Los mercados pueden clasificarse según el tipo de comprador.",
        a: "Mercado de consumo (B2C)",
        b: "Mercado de revendedores",
        c: "Mercado industrial (B2B)",
        d: "Mercado gubernamental",
        correct: "Mercado industrial (B2B)",
    }),
    caseStudy("Marketing de Contenidos", 3, {
        context: "Una empresa de software de contabilidad publica regularmente artículos de blog y videos tutoriales sobre 'Cómo gestionar las finanzas de tu pyme'.",
        question: "¿Qué estrategia de marketing inbound está utilizando?",
        choices: ["Publicidad pagada (PPC)", "Marketing de contenidos", "Relaciones públicas", "Venta directa"],
        answer: "Marketing de contenidos",
    }),
    caseStudy("Elasticidad del Precio", 3, {
        context: "Cuando una panadería sube el precio del pan en un 50%, sus ventas caen drásticamente. Sin embargo, un hospital puede subir el precio de una cirugía y la demanda apenas cambia.",
        question: "El pan tiene una demanda ____, mientras que la cirugía tiene una demanda ____.",
        choices: ["Elástica / Inelástica", "Inelástica / Elástica", "Perfecta / Imperfecta", "Unitaria / Nula"],
        answer: "Elástica / Inelástica",
    }),
    caseStudy("Comunicación Integrada de Marketing (CIM)", 3, {
        context: "Una campaña de lanzamiento de un producto incluye anuncios de TV, posts patrocinados en Instagram, vallas publicitarias y un evento con influencers, todos con el mismo mensaje y estética visual.",
        question: "¿Qué enfoque estratégico se está aplicando?",
        choices: ["Marketing de Guerrilla", "Comunicación Integrada de Marketing", "Venta Personal", "Promoción Única"],
        answer: "Comunicación Integrada de Marketing",
    }),
    caseStudy("Propuesta Única de Venta (PUV)", 3, {
        context: "Domino's Pizza tuvo éxito con el eslogan: 'Pizza caliente en 30 minutos o es gratis'.",
        question: "¿Qué concepto de marketing define claramente este eslogan?",
        choices: ["Análisis de la competencia", "Propuesta Única de Venta", "Segmentación demográfica", "Estrategia de precios bajos"],
        answer: "Propuesta Única de Venta",
    }),

    // --- RACHA 4 (Repite estructura de Racha 2) ---
    mcq("CRM (Customer Relationship Management)", 4, {
        question: "¿Cuál es el objetivo principal de un sistema CRM?",
        context: "Son plataformas tecnológicas utilizadas para gestionar las interacciones con los clientes.",
        a: "Reducir los costos de producción.",
        b: "Automatizar la contabilidad.",
        c: "Gestionar y analizar las relaciones con los clientes para mejorar la retención.",
        d: "Diseñar nuevos productos.",
        correct: "Gestionar y analizar las relaciones con los clientes para mejorar la retención.",
    }),
    caseStudy("Marketing de Influencers", 4, {
        context: "Una marca de ropa deportiva le paga a un famoso atleta para que publique fotos usando sus productos en sus redes sociales.",
        question: "¿Qué táctica de promoción se está utilizando?",
        choices: ["Publicidad tradicional", "Relaciones públicas", "Venta personal", "Marketing de influencers"],
        answer: "Marketing de influencers",
    }),
    caseStudy("Estrategia de Precios: Descremado", 4, {
        context: "Cuando Apple lanza un nuevo iPhone, su precio inicial es muy alto y solo accesible para los 'early adopters'. Con el tiempo, el precio va bajando.",
        question: "¿Qué estrategia de fijación de precios se describe?",
        choices: ["Precio de penetración", "Precio de descremado (skimming)", "Precio competitivo", "Precio por paquete"],
        answer: "Precio de descremado (skimming)",
    }),
    caseStudy("Benchmarking", 4, {
        context: "Una cadena de hoteles analiza y compara constantemente sus procesos de check-in, limpieza y servicio al cliente con los de su competidor más exitoso para identificar áreas de mejora.",
        question: "¿Qué práctica de gestión estratégica está realizando?",
        choices: ["Análisis FODA", "Benchmarking", "Outsourcing", "Diversificación"],
        answer: "Benchmarking",
    }),
    caseStudy("Marketing Verde (Green Marketing)", 4, {
        context: "Una empresa de productos de limpieza reformula todos sus productos para que sean biodegradables y utiliza empaques reciclados, destacando estos atributos en su publicidad.",
        question: "¿Qué tipo de marketing está practicando la empresa?",
        choices: ["Marketing Social", "Marketing Verde", "Marketing Directo", "Marketing de Afiliados"],
        answer: "Marketing Verde",
    }),
    caseStudy("Customer Journey Map", 4, {
        context: "Una aerolínea crea un diagrama visual que detalla todos los puntos de contacto de un cliente, desde que busca un vuelo en la web, hasta que recoge su equipaje en el destino.",
        question: "¿Qué herramienta están utilizando para entender la experiencia del cliente?",
        choices: ["Organigrama", "Flujo de caja", "Customer Journey Map", "Balance general"],
        answer: "Customer Journey Map",
    }),

    // --- RACHA 5 (Repite estructura de Racha 1) ---
    interactiveOrdering("Jerarquía de Necesidades de Maslow", 5, [
        { id: "n1", label: "Fisiológicas", icon: "FaUtensils" },
        { id: "n2", label: "Seguridad", icon: "FaHome" },
        { id: "n3", label: "Sociales", icon: "FaUsers" },
        { id: "n4", label: "Estima", icon: "FaTrophy" },
        { id: "n5", label: "Autorrealización", icon: "FaStar" },
    ], "Ordena la pirámide de Maslow desde la base hasta la cima."),
    mcq("KPI (Key Performance Indicator)", 5, {
        question: "En una campaña de marketing digital, ¿cuál de los siguientes es un KPI típico para medir el engagement?",
        context: "Los KPIs son métricas clave utilizadas para medir el éxito de un objetivo.",
        a: "Número de empleados en el equipo de marketing.",
        b: "Costo del software de diseño.",
        c: "Tasa de clics (CTR) en un anuncio.",
        d: "Ubicación de las oficinas de la empresa.",
        correct: "Tasa de clics (CTR) en un anuncio.",
    }),
    caseStudy("Marketing de Guerrilla", 5, {
        context: "Para promocionar una película sobre tiburones, una agencia colocó tablas de surf con una mordida gigante en varias playas populares.",
        question: "¿Qué tipo de táctica de marketing no convencional se utilizó?",
        choices: ["Marketing de Guerrilla", "Publicidad en TV", "Email Marketing", "Venta por catálogo"],
        answer: "Marketing de Guerrilla",
    }),
    caseStudy("Marca Blanca o del Distribuidor", 5, {
        context: "Un supermercado vende una línea de productos de limpieza con su propio nombre y logo (ej. 'Limpieza Total Carrefour'), que son fabricados por otra empresa.",
        question: "¿Cómo se conoce a este tipo de marca?",
        choices: ["Marca del fabricante", "Marca blanca", "Co-branding", "Licencia de marca"],
        answer: "Marca blanca",
    }),
    caseStudy("Retorno de la Inversión (ROI)", 5, {
        context: "Una empresa invierte $1,000 en una campaña de anuncios en Google y genera $5,000 en ventas directamente atribuibles a esa campaña.",
        question: "¿Cuál es el ROI de esta campaña?",
        choices: ["400%", "500%", "100%", "40%"],
        answer: "400%",
    }),
    caseStudy("Neuromarketing", 5, {
        context: "Un estudio utiliza seguimiento ocular (eye-tracking) para determinar qué partes del empaque de un producto captan más la atención de los consumidores en un estante.",
        question: "¿Qué disciplina se está aplicando para entender al consumidor?",
        choices: ["Contabilidad", "Logística", "Neuromarketing", "Recursos Humanos"],
        answer: "Neuromarketing",
    }),

    // --- RACHA 6 (Repite estructura de Racha 2) ---
    mcq("Logística Inversa", 6, {
        question: "¿Qué proceso describe la logística inversa?",
        context: "Es una parte importante de la cadena de suministro moderna.",
        a: "El movimiento de materias primas desde el proveedor al fabricante.",
        b: "El proceso de gestionar la devolución de productos desde el consumidor de vuelta a la empresa.",
        c: "La distribución de productos terminados a las tiendas minoristas.",
        d: "La publicidad de los productos en medios masivos.",
        correct: "El proceso de gestionar la devolución de productos desde el consumidor de vuelta a la empresa.",
    }),
    caseStudy("Upselling y Cross-selling", 6, {
        context: "Al comprar una hamburguesa, el cajero pregunta: '¿Te gustaría agrandar tu combo por $1 más?'. Luego, al pagar, sugiere: '¿Quieres añadir un postre por solo $0.50?'.",
        question: "Estas dos tácticas son, respectivamente:",
        choices: ["Upselling y Cross-selling", "Cross-selling y Upselling", "Ambas son Upselling", "Ambas son Cross-selling"],
        answer: "Upselling y Cross-selling",
    }),
    caseStudy("Marketing de Nicho", 6, {
        context: "Una empresa se especializa en vender exclusivamente ropa y accesorios para perros de raza galgo.",
        question: "¿Qué estrategia de mercado está utilizando?",
        choices: ["Marketing de masas", "Marketing de nicho", "Marketing indiferenciado", "Marketing global"],
        answer: "Marketing de nicho",
    }),
    caseStudy("Valor de Vida del Cliente (CLV)", 6, {
        context: "Una empresa de suscripción de café calcula que un cliente promedio gasta $30 al mes y permanece activo durante 3 años. Este cálculo es crucial para decidir cuánto invertir en adquirir nuevos clientes.",
        question: "¿Qué métrica clave están calculando?",
        choices: ["Costo por Adquisición (CPA)", "Tasa de Rebote", "Valor de Vida del Cliente (CLV)", "Share of Voice"],
        answer: "Valor de Vida del Cliente (CLV)",
    }),
    caseStudy("Prueba Social (Social Proof)", 6, {
        context: "Un sitio de e-commerce muestra debajo de un producto la frase: '¡Más de 5,000 personas han comprado este artículo este mes!' y muestra testimonios de clientes satisfechos.",
        question: "¿Qué principio de influencia psicológica está utilizando?",
        choices: ["Escasez", "Autoridad", "Prueba Social", "Simpatía"],
        answer: "Prueba Social",
    }),
    caseStudy("Co-branding", 6, {
        context: "Nike y Apple colaboraron para crear el producto 'Nike+ iPod', un kit deportivo que conectaba zapatillas con un iPod para registrar el rendimiento.",
        question: "¿Qué tipo de alianza de marca es esta?",
        choices: ["Marca blanca", "Licencia", "Co-branding", "Franquicia"],
        answer: "Co-branding",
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

