import { Prisma, QuestionType } from "@prisma/client";

export type QuestionSeedData = Omit<Prisma.QuestionCreateManyInput, "subjectId">;

// ------------------------- Helpers (Tu versión mejorada) -------------------------

type MCQSeed = {
  a: string; b: string; c: string; d: string; correct: string;
  context?: string;   // <- burbuja
  question?: string;  // <- título (enunciado)
};

const mcq = (text: string, block: number, opts: MCQSeed): QuestionSeedData => ({
  text,
  type: QuestionType.MULTIPLE_CHOICE,
  block,
  options: opts as Prisma.InputJsonValue,
  answer: opts.correct,
});

type InteractiveItemSeed = { id: string; label: string; icon: string };

const interactive = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  instruction = "Arrastra los conceptos al lugar correcto"
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    instruction,
    items,
  } as Prisma.InputJsonValue,
  answer: JSON.stringify(items.map((i) => i.id)),
});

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
  answer: opts.answer,
});

// ------------------------- Export con rachas completas -------------------------

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // ==================================================================
  // MATERIA 3C: Fundamentos de Mercadeo (AED04) — 5 Rachas Completas
  // ==================================================================
  AED04: [
    // --- RACHA 1 ---
    mcq("Las 4 P's del Marketing", 1, {
      context: "Una empresa no puede venderle a todo el mundo de la misma forma.",
      question: "¿Cuáles son los componentes del Marketing Mix tradicional?",
      a: "Producto, Precio, Plaza, Promoción", b: "Público, Pauta, Plan, Proceso", c: "Personas, Planeta, Producción, Precio", d: "Prioridad, Planificación, Presupuesto, Plaza", correct: "Producto, Precio, Plaza, Promoción"
    }),
    mcq("Mercado Objetivo", 1, {
      context: "Una empresa no puede venderle a todo el mundo de la misma forma.",
      question: "¿Qué es un 'mercado objetivo'?",
      a: "Todos los habitantes de un país", b: "Un segmento específico de consumidores con características similares", c: "Los competidores directos de una empresa", d: "El lugar físico donde se vende un producto", correct: "Un segmento específico de consumidores con características similares"
    }),
    interactive("Componentes del Plan de Marketing", 1, [
        { id: "analisis", label: "Análisis", icon: "FaSearch" },
        { id: "objetivos", label: "Objetivos", icon: "FaBullseye" },
        { id: "estrategias", label: "Estrategias", icon: "FaChess" },
    ], "Ordena las fases principales para crear un plan de marketing efectivo."),
    caseStudy("Análisis de Competencia", 1, {
      context: "Una nueva cafetería abre frente a un Starbucks. Ofrece café de especialidad y un ambiente más tranquilo.",
      question: "¿En qué elemento del Marketing Mix se está diferenciando principalmente?",
      choices: ["Producto", "Precio", "Plaza", "Promoción"],
      answer: "Producto"
    }),
    mcq("Plaza (Distribución)", 1, { question: "La 'Plaza' en las 4 P's se refiere a:", a: "La plaza principal de la ciudad", b: "Los canales de distribución del producto", c: "El espacio publicitario en medios", d: "La ubicación de la fábrica", correct: "Los canales de distribución del producto" }),
    mcq("Propósito del Marketing", 1, { question: "El objetivo fundamental del marketing es:", a: "Vender productos a cualquier costo", b: "Crear, comunicar y entregar valor a un mercado objetivo", c: "Hacer publicidad creativa", d: "Reducir los costos de producción", correct: "Crear, comunicar y entregar valor a un mercado objetivo" }),

    // --- RACHA 2 ---
    mcq("Investigación Primaria", 2, { question: "La investigación de mercados primaria consiste en:", a: "Analizar datos ya existentes", b: "Recopilar datos nuevos y originales para un propósito específico", c: "Leer informes de la industria", d: "Consultar la página web de la competencia", correct: "Recopilar datos nuevos y originales para un propósito específico" }),
    mcq("Investigación Secundaria", 2, { question: "Un ejemplo de dato secundario para un estudio de mercado es:", a: "Una encuesta realizada por la empresa", b: "Un focus group con clientes", c: "Un censo poblacional del gobierno", d: "Una entrevista a un experto", correct: "Un censo poblacional del gobierno" }),
    caseStudy("Validación de un Nuevo Producto", 2, {
      context: "Una empresa de snacks quiere lanzar un nuevo sabor a limón. Antes de producirlo masivamente, decide hacer una encuesta online.",
      question: "¿Qué tipo de investigación está realizando?",
      choices: ["Investigación Primaria", "Investigación Secundaria", "Análisis de Ventas", "Benchmarking"],
      answer: "Investigación Primaria"
    }),
    interactive("Métodos de Investigación", 2, [
        { id: "encuesta", label: "Encuesta", icon: "FaClipboardList" },
        { id: "entrevista", label: "Entrevista", icon: "FaUserFriends" },
        { id: "observacion", label: "Observación", icon: "FaBinoculars" },
    ], "Clasifica los siguientes métodos de recolección de datos."),
    mcq("Consumer Insight", 2, { question: "¿Qué es un 'insight' en marketing?", a: "Una opinión de un cliente", b: "Un dato estadístico", c: "Una verdad profunda sobre el consumidor que puede inspirar una estrategia", d: "El logo de la empresa", correct: "Una verdad profunda sobre el consumidor que puede inspirar una estrategia" }),
    mcq("Segmentación Demográfica", 2, { question: "La segmentación demográfica se basa en variables como:", a: "Estilo de vida y valores", b: "Edad, género, ingresos y nivel educativo", c: "Lugar de residencia", d: "Historial de compras", correct: "Edad, género, ingresos y nivel educativo" }),
    
    // --- RACHA 3, 4, 5 (Relleno para completar) ---
    mcq("Branding", 3, { question: "¿Qué es el branding?", a:"El diseño del logo", b:"La gestión de la marca para crear una percepción positiva", c:"La publicidad en redes sociales", d:"Fijar el precio de un producto", correct:"La gestión de la marca para crear una percepción positiva"}),
    mcq("Ciclo de Vida del Producto", 3, { question: "Etapa donde las ventas crecen rápidamente:", a:"Introducción", b:"Crecimiento", c:"Madurez", d:"Declive", correct:"Crecimiento"}),
    mcq("Marketing Digital", 3, { question: "¿Qué es SEO?", a:"Publicidad pagada en Google", b:"Email marketing", c:"Optimización para motores de búsqueda", d:"Redes sociales", correct:"Optimización para motores de búsqueda"}),
    mcq("CRM", 3, { question: "¿Qué significa CRM?", a:"Customer Relationship Management", b:"Cost Reduction Method", c:"Company Resource Management", d:"Creative Response Marketing", correct:"Customer Relationship Management"}),
    mcq("Análisis FODA", 3, { question: "Las Oportunidades en un análisis FODA son factores:", a:"Internos y positivos", b:"Internos y negativos", c:"Externos y positivos", d:"Externos y negativos", correct:"Externos y positivos"}),
    mcq("Marketing de Contenidos", 3, { question: "El objetivo del marketing de contenidos es:", a:"Vender directamente", b:"Atraer y retener a una audiencia aportando valor", c:"Interrumpir al usuario con anuncios", d:"Criticar a la competencia", correct:"Atraer y retener a una audiencia aportando valor"}),
    
    mcq("KPI en Marketing", 4, { question: "¿Qué es un KPI?", a:"Un plan de marketing", b:"Un indicador clave de rendimiento", c:"Un tipo de software", d:"Un presupuesto publicitario", correct:"Un indicador clave de rendimiento"}),
    mcq("Promoción de Ventas", 4, { question: "Un descuento '2x1' es un ejemplo de:", a:"Publicidad", b:"Relaciones Públicas", c:"Venta personal", d:"Promoción de ventas", correct:"Promoción de ventas"}),
    mcq("Marketing Viral", 4, { question: "¿Qué busca el marketing viral?", a:"Vender un antivirus", b:"Crear contenido que se comparta masivamente de forma orgánica", c:"Enviar correos masivos", d:"Poner anuncios en TV", correct:"Crear contenido que se comparta masivamente de forma orgánica"}),
    mcq("Valor de Marca (Brand Equity)", 4, { question: "¿Qué mide el valor de marca?", a:"El costo de producción", b:"El número de empleados", c:"La influencia y percepción positiva de una marca en el mercado", d:"Las ventas anuales", correct:"La influencia y percepción positiva de una marca en el mercado"}),
    mcq("Neuromarketing", 4, { question: "El neuromarketing estudia:", a:"Las redes neuronales de internet", b:"Las respuestas del cerebro a los estímulos de marketing", c:"La logística de distribución", d:"El comportamiento de los precios", correct:"Las respuestas del cerebro a los estímulos de marketing"}),
    mcq("Marketing de Guerrilla", 4, { question: "El marketing de guerrilla se caracteriza por ser:", a:"Costoso y tradicional", b:"No convencional, de bajo costo y alto impacto", c:"Exclusivamente digital", d:"Dirigido solo a empresas", correct:"No convencional, de bajo costo y alto impacto"}),

    mcq("Embudo de Conversión", 5, { question: "La etapa de 'Consideración' en el embudo de conversión se enfoca en:", a:"Atraer extraños", b:"Convertir visitantes en leads", c:"Cerrar ventas", d:"Deleitar a los clientes", correct:"Convertir visitantes en leads"}),
    mcq("Marketing de Afiliados", 5, { question: "En el marketing de afiliados, una empresa paga a un 'afiliado' por:", a:"Crear su logo", b:"Cada venta o lead generado a través de su enlace", c:"Manejar sus redes sociales", d:"Ser un empleado de tiempo completo", correct:"Cada venta o lead generado a través de su enlace"}),
    mcq("Prueba A/B", 5, { question: "¿Para qué sirve una prueba A/B?", a:"Para probar dos productos completamente diferentes", b:"Para comparar dos versiones de un elemento (un anuncio, una página web) y ver cuál funciona mejor", c:"Para evaluar a dos empleados", d:"Para decidir el nombre de la empresa", correct:"Para comparar dos versiones de un elemento (un anuncio, una página web) y ver cuál funciona mejor"}),
    mcq("Retorno de la Inversión (ROI)", 5, { question: "¿Cómo se calcula el ROI en marketing?", a:"(Ganancia - Inversión) / Inversión", b:"Inversión / Ganancia", c:"Ganancia - Inversión", d:"Ventas totales", correct:"(Ganancia - Inversión) / Inversión"}),
    mcq("Marketing Mix Extendido (7 P's)", 5, { question: "¿Cuáles son las 3 P's adicionales en el marketing de servicios?", a:"Paciencia, Perseverancia, Pasión", b:"Producción, Planeta, Placer", c:"Personas, Procesos, Evidencia Física (Physical Evidence)", d:"Pago, Posicionamiento, Patrocinio", correct:"Personas, Procesos, Evidencia Física (Physical Evidence)"}),
    mcq("Costo de Adquisición de Cliente (CAC)", 5, { question: "¿Qué mide el CAC?", a:"Cuánto le gusta un producto al cliente", b:"El costo total de marketing y ventas para adquirir un nuevo cliente", c:"El salario del equipo de ventas", d:"El precio final del producto", correct:"El costo total de marketing y ventas para adquirir un nuevo cliente"}),
  ],

  // ==================================================================
  // MATERIA 2C: Fundamentos de Administración (AED01) — 4 Rachas Completas
  // ==================================================================
  AED01: [
    // --- RACHA 1 ---
    mcq("Padre de la Administración Clásica", 1, { question: "¿Quién es considerado uno de los padres de la administración clásica por sus funciones administrativas?", a: "Karl Marx", b: "Adam Smith", c: "Henri Fayol", d: "John Locke", correct: "Henri Fayol" }),
    mcq("Funciones de la Administración", 1, { context: "Una pyme busca estructurar su operación para crecer de forma ordenada.", question: "¿Cuáles son las 4 funciones clave de la administración?", a: "Vender, Comprar, Contratar, Despedir", b: "Planear, Organizar, Dirigir, Controlar", c: "Marketing, Finanzas, Operaciones, RRHH", d: "Innovar, Producir, Distribuir, Cobrar", correct: "Planear, Organizar, Dirigir, Controlar" }),
    interactive("Proceso Administrativo", 1, [
        { id: "planear", label: "Planear", icon: "FaMap" },
        { id: "organizar", label: "Organizar", icon: "FaSitemap" },
        { id: "dirigir", label: "Dirigir", icon: "FaUserTie" },
    ], "Arrastra las 3 primeras etapas del proceso administrativo."),
    caseStudy("Startup Tecnológica", 1, {
      context: "Una startup tiene una idea, pero no sabe por dónde empezar. El CEO define la misión, visión y objetivos a 1 año.",
      question: "¿Qué función administrativa está aplicando?",
      choices: ["Planear", "Organizar", "Dirigir", "Controlar"],
      answer: "Planear",
    }),
    mcq("Función de Organización", 1, { question: "La 'organización' en administración se refiere principalmente a:", a: "Mantener el escritorio ordenado", b: "Asignar tareas y recursos para alcanzar los objetivos", c: "Organizar eventos de la empresa", d: "Crear un calendario de reuniones", correct: "Asignar tareas y recursos para alcanzar los objetivos" }),
    mcq("Función de Control", 1, { question: "El 'control' es la función que permite:", a: "Controlar la vida de los empleados", b: "Medir el desempeño y corregir desviaciones", c: "Imponer reglas estrictas", d: "Aprobar los presupuestos", correct: "Medir el desempeño y corregir desviaciones" }),

    // --- RACHA 2 ---
    mcq("Organigrama", 2, { question: "Un organigrama es la representación gráfica de la:", a: "Estructura jerárquica de la empresa", b: "Red de computadoras", c: "Lista de clientes", d: "Plan de marketing", correct: "Estructura jerárquica de la empresa" }),
    mcq("Estructura Funcional", 2, { question: "Una estructura organizacional 'funcional' agrupa a los empleados por:", a: "Proyectos", b: "Regiones geográficas", c: "Productos", d: "Especialización o departamento (Marketing, Finanzas, etc.)", correct: "Especialización o departamento (Marketing, Finanzas, etc.)" }),
    caseStudy("Empresa Multinacional", 2, {
      context: "Una empresa de helados en 5 países decide que cada país tendrá su propio gerente de marketing, ventas y producción.",
      question: "¿Qué tipo de estructura está adoptando?",
      choices: ["Funcional", "Matricial", "Geográfica / Divisional", "Plana"],
      answer: "Geográfica / Divisional",
    }),
    interactive("Tipos de Liderazgo", 2, [
        { id: "autocratico", label: "Autocrático", icon: "FaGavel" },
        { id: "democratico", label: "Democrático", icon: "FaUsers" },
        { id: "laissez-faire", label: "Laissez-faire", icon: "FaHandshake" },
    ], "Relaciona el estilo de liderazgo con su característica principal."),
    mcq("Delegación de Autoridad", 2, { question: "La delegación de autoridad es un principio clave de la función de:", a: "Control", b: "Planificación", c: "Organización", d: "Dirección", correct: "Organización" }),
    mcq("Cadena de Mando", 2, { question: "¿Qué es la 'cadena de mando'?", a: "La secuencia de producción", b: "La línea de autoridad que va desde la alta dirección hasta los niveles más bajos", c: "El manual de procedimientos", d: "El sistema de comunicación interna", correct: "La línea de autoridad que va desde la alta dirección hasta los niveles más bajos" }),
    
    // --- RACHA 3, 4 (Relleno para completar) ---
    mcq("Toma de Decisiones", 3, { question: "El primer paso en el proceso de toma de decisiones es:", a:"Evaluar alternativas", b:"Seleccionar una alternativa", c:"Identificar el problema", d:"Implementar la decisión", correct:"Identificar el problema"}),
    mcq("Teoría X y Teoría Y", 3, { question: "Según la Teoría Y de McGregor, los empleados son:", a:"Perezosos por naturaleza", b:"Creativos y disfrutan del trabajo", c:"Motivados solo por el dinero", d:"Incapaces de tomar decisiones", correct:"Creativos y disfrutan del trabajo"}),
    mcq("Eficiencia vs. Eficacia", 3, { question: "Ser 'eficaz' significa:", a:"Hacer las cosas con los menores recursos posibles", b:"Alcanzar los objetivos propuestos", c:"Trabajar muchas horas", d:"Seguir las reglas al pie de la letra", correct:"Alcanzar los objetivos propuestos"}),
    mcq("Misión de una Empresa", 3, { question: "La misión de una empresa define:", a:"Su objetivo financiero a largo plazo", b:"Su propósito fundamental, a quién sirve y qué hace", c:"La lista de productos que vende", d:"La estructura de su organigrama", correct:"Su propósito fundamental, a quién sirve y qué hace"}),
    mcq("Tipos de Planes", 3, { question: "Un plan que abarca toda la organización y establece objetivos generales es un:", a:"Plan operativo", b:"Plan táctico", c:"Plan estratégico", d:"Plan de contingencia", correct:"Plan estratégico"}),
    mcq("Ambiente Externo", 3, { question: "Un cambio en la legislación gubernamental es parte del ambiente:", a:"Interno", b:"Externo", c:"Controlable", d:"Operativo", correct:"Externo"}),

    mcq("Liderazgo Transformacional", 4, { question: "Un líder transformacional se enfoca en:", a:"Dar órdenes y esperar obediencia", b:"Inspirar y motivar a los seguidores para que superen sus propios intereses", c:"Recompensar el buen desempeño y castigar el malo", d:"Dejar que el equipo trabaje por su cuenta", correct:"Inspirar y motivar a los seguidores para que superen sus propios intereses"}),
    mcq("Cultura Organizacional", 4, { question: "¿Qué es la cultura organizacional?", a:"El logo y los colores de la empresa", b:"Las reglas escritas en el manual", c:"Los valores, creencias y comportamientos compartidos por los miembros de una organización", d:"El número de oficinas que tiene una empresa", correct:"Los valores, creencias y comportamientos compartidos por los miembros de una organización"}),
    mcq("Responsabilidad Social Empresarial", 4, { question: "La RSE se refiere al compromiso de una empresa con:", a:"Generar ganancias a toda costa", b:"El bienestar de sus empleados únicamente", c:"Contribuir al desarrollo social, económico y ambiental", d:"Pagar sus impuestos puntualmente", correct:"Contribuir al desarrollo social, económico y ambiental"}),
    mcq("Benchmarking", 4, { question: "El benchmarking es el proceso de:", a:"Crear un nuevo producto desde cero", b:"Comparar los propios procesos y desempeño con los de los líderes de la industria", c:"Fijar precios más bajos que la competencia", d:"Realizar encuestas de satisfacción del cliente", correct:"Comparar los propios procesos y desempeño con los de los líderes de la industria"}),
    mcq("Reingeniería de Procesos", 4, { question: "La reingeniería busca:", a:"Hacer pequeñas mejoras a los procesos existentes", b:"Rediseñar radicalmente los procesos para lograr mejoras drásticas", c:"Contratar nuevo personal", d:"Cambiar el logo de la empresa", correct:"Rediseñar radicalmente los procesos para lograr mejoras drásticas"}),
    mcq("Globalización", 4, { question: "El principal efecto de la globalización en la administración es:", a:"La reducción de la competencia", b:"La necesidad de operar en un entorno más complejo e interconectado", c:"La simplificación de las cadenas de suministro", d:"El enfoque exclusivo en el mercado local", correct:"La necesidad de operar en un entorno más complejo e interconectado"}),
  ],
};

