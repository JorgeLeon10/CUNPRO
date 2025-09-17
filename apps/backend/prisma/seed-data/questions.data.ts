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

// ------------------------- Export con rachas completas y estructuradas -------------------------

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // ==================================================================
  // MATERIA 3C: Fundamentos de Mercadeo (AED04) — 5 Rachas Completas
  // ==================================================================
  AED04: [
    // --- RACHA 1 (Tipo A: 1 Int, 1 MCQ, 4 CS) ---
    interactive("Plan de Marketing", 1, [
        { id: "analisis", label: "Análisis", icon: "FaSearch" },
        { id: "objetivos", label: "Objetivos", icon: "FaBullseye" },
        { id: "estrategias", label: "Estrategias", icon: "FaChess" },
        { id: "control", label: "Control", icon: "FaChartLine" },
    ], "Ordena las fases principales para crear un plan de marketing efectivo."),
    mcq("Marketing Mix", 1, {
      question: "¿Cuáles son los componentes del Marketing Mix tradicional (4 P's)?",
      context: "Es el conjunto de herramientas tácticas que la empresa combina para producir la respuesta deseada en el mercado meta.",
      a: "Producto, Precio, Plaza, Promoción", b: "Público, Pauta, Plan, Proceso", c: "Personas, Planeta, Producción, Precio", d: "Prioridad, Planificación, Presupuesto, Plaza", correct: "Producto, Precio, Plaza, Promoción"
    }),
    caseStudy("Diferenciación", 1, {
      context: "Una nueva cafetería abre frente a un Starbucks. Ofrece café de especialidad y un ambiente más tranquilo.",
      contextExtended: "El 'Producto' no es solo el bien tangible (el café), sino toda la experiencia que lo rodea: la calidad del grano, el ambiente del local y el servicio. Al ofrecer un producto diferenciado, la nueva cafetería atrae a un nicho que busca una experiencia que la gran cadena no satisface.",
      question: "¿En qué elemento del Marketing Mix se está diferenciando principalmente?",
      choices: ["Producto", "Precio", "Plaza", "Promoción"],
      answer: "Producto"
    }),
    caseStudy("Segmentación", 1, {
      context: "Una marca de autos de lujo dirige toda su publicidad a revistas de negocios y eventos de golf.",
      contextExtended: "La segmentación de mercado consiste en dividir un mercado amplio en grupos más pequeños con necesidades o características similares. Esto permite a la empresa enfocar sus recursos de manera más eficiente y crear mensajes que resuenen más con su público.",
      question: "¿Qué estrategia de marketing está aplicando la marca?",
      choices: ["Marketing de Masas", "Segmentación de Mercado", "Marketing Viral", "Promoción de Ventas"],
      answer: "Segmentación de Mercado"
    }),
    caseStudy("Valor Percibido", 1, {
        context: "Un cliente paga más por un smartphone de marca reconocida, aunque un modelo menos conocido ofrece características técnicas similares a menor precio.",
        contextExtended: "El valor percibido por el cliente es la diferencia entre los beneficios que espera recibir de un producto y el costo total que implica adquirirlo. Este valor incluye factores funcionales, emocionales y sociales, no solo el precio.",
        question: "¿Qué concepto explica mejor la decisión del cliente?",
        choices: ["Costo de Producción", "Valor Percibido", "Investigación Secundaria", "Análisis de Competencia"],
        answer: "Valor Percibido"
    }),
    caseStudy("Canal de Distribución", 1, {
        context: "Para vender sus productos, una empresa utiliza su propia página web, tiendas minoristas y una app móvil.",
        contextExtended: "La 'Plaza' o distribución se refiere a cómo un producto llega al consumidor final. Utilizar múltiples canales (multicanalidad u omnicanalidad) permite a las empresas alcanzar a diferentes segmentos de clientes donde ellos prefieran comprar.",
        question: "¿Qué elemento del Marketing Mix se describe en esta situación?",
        choices: ["Producto", "Precio", "Plaza (Distribución)", "Promoción"],
        answer: "Plaza (Distribución)"
    }),

    // --- RACHA 2 (Tipo B: 1 MCQ, 5 CS) ---
    mcq("Investigación de Mercados", 2, {
        question: "Un censo poblacional del gobierno es un ejemplo de:",
        context: "Antes de gastar dinero en nueva investigación, es sabio ver qué información ya está disponible públicamente.",
        a: "Dato Primario", b: "Dato Secundario", c: "Insight del Consumidor", d: "Prueba A/B", correct: "Dato Secundario"
    }),
    caseStudy("Validación de Sabor", 2, {
      context: "Una empresa de snacks realiza un focus group para que los consumidores prueben tres nuevos sabores de papas fritas antes de decidir cuál lanzar al mercado.",
      contextExtended: "La investigación primaria, como los focus groups o encuestas, es crucial para reducir el riesgo de un lanzamiento fallido. Permite obtener retroalimentación directa y cualitativa de los consumidores sobre el nuevo producto antes de incurrir en altos costos de producción.",
      question: "¿Qué tipo de investigación está realizando principalmente?",
      choices: ["Investigación Primaria", "Investigación Secundaria", "Análisis de Ventas Pasadas", "Benchmarking"],
      answer: "Investigación Primaria"
    }),
    caseStudy("Insight del Consumidor", 2, {
        context: "Una marca de pañales descubre que los padres no solo buscan 'absorción', sino la 'tranquilidad de una noche de sueño ininterrumpida'.",
        contextExtended: "Un insight no es un dato, es una revelación. Es una verdad humana profunda y no obvia que conecta con las emociones del consumidor y permite a la marca comunicar un beneficio mucho más potente que las características técnicas del producto.",
        question: "¿Qué ha descubierto la marca?",
        choices: ["Un dato demográfico", "Un Insight del Consumidor", "Un KPI de ventas", "Un canal de distribución"],
        answer: "Un Insight del Consumidor"
    }),
    caseStudy("Análisis FODA", 2, {
        context: "Una empresa de software identifica que una nueva ley de privacidad de datos podría afectar su modelo de negocio.",
        contextExtended: "El análisis FODA (Fortalezas, Oportunidades, Debilidades, Amenazas) es una herramienta de planificación estratégica. Las amenazas son factores externos e incontrolables que podrían perjudicar a la organización, como cambios en la regulación, nuevos competidores o crisis económicas.",
        question: "¿En qué cuadrante del análisis FODA se clasificaría esta nueva ley?",
        choices: ["Fortaleza", "Oportunidad", "Debilidad", "Amenaza"],
        answer: "Amenaza"
    }),
    caseStudy("Segmentación Psicográfica", 2, {
        context: "Una agencia de viajes crea un paquete de 'aventura extrema' dirigido a personas que valoran las experiencias y el riesgo por encima del lujo y el confort.",
        contextExtended: "La segmentación psicográfica va más allá de la demografía (edad, género) y se enfoca en el estilo de vida, los valores, las actitudes y la personalidad de los consumidores para crear ofertas y mensajes altamente relevantes.",
        question: "¿Qué tipo de segmentación se está utilizando principalmente?",
        choices: ["Demográfica", "Geográfica", "Psicográfica", "Conductual"],
        answer: "Psicográfica"
    }),
    caseStudy("Benchmarking", 2, {
        context: "Un hotel analiza en detalle los tiempos de check-in, la calidad del desayuno y las calificaciones de los clientes de su competidor más exitoso para mejorar sus propios servicios.",
        contextExtended: "El benchmarking es el proceso de comparar los propios procesos y métricas de rendimiento con los de los líderes de la industria. El objetivo no es copiar, sino identificar las mejores prácticas y adaptarlas para alcanzar un nivel superior de desempeño.",
        question: "¿Qué técnica de análisis estratégico está aplicando el hotel?",
        choices: ["Análisis FODA", "Benchmarking", "Investigación Primaria", "Marketing Mix"],
        answer: "Benchmarking"
    }),

    // --- RACHA 3 (Tipo A: 1 Int, 1 MCQ, 4 CS) ---
    interactive("Embudo de Conversión (AIDA)", 3, [
        { id: "atencion", label: "Atención", icon: "FaEye" },
        { id: "interes", label: "Interés", icon: "FaHandPointRight" },
        { id: "deseo", label: "Deseo", icon: "FaHeart" },
        { id: "accion", label: "Acción", icon: "FaShoppingCart" },
    ], "Ordena las etapas clásicas del embudo de conversión."),
    mcq("Branding", 3, {
        question: "¿Qué es el branding?",
        context: "Va mucho más allá de la creación de un logotipo atractivo.",
        a: "El diseño del logo y los colores corporativos", b: "La gestión estratégica de la marca para crear una percepción única y positiva en la mente del consumidor", c: "La publicidad en redes sociales", d: "La fijación del precio de un producto", correct: "La gestión estratégica de la marca para crear una percepción única y positiva en la mente del consumidor"
    }),
    caseStudy("Ciclo de Vida del Producto", 3, {
        context: "Un modelo de smartphone que fue líder en ventas hace 3 años ahora se vende con grandes descuentos y su fabricante ha anunciado un sucesor.",
        contextExtended: "Todos los productos pasan por un ciclo de vida: Introducción, Crecimiento, Madurez y Declive. En la etapa de declive, las ventas caen, la competencia es intensa y las empresas suelen reducir precios para liquidar inventario mientras preparan nuevos productos.",
        question: "¿En qué etapa del ciclo de vida se encuentra probablemente este smartphone?",
        choices: ["Introducción", "Crecimiento", "Madurez", "Declive"],
        answer: "Declive"
    }),
    caseStudy("Marketing de Contenidos", 3, {
        context: "Una empresa de software de nutrición, en lugar de poner anuncios de 'compre ahora', crea un blog con recetas saludables y guías de ejercicio gratuitas.",
        contextExtended: "El marketing de contenidos se enfoca en atraer y retener a una audiencia aportando valor de forma consistente. Al posicionarse como un experto y ayudar a los clientes potenciales, la empresa construye confianza, lo que eventualmente conduce a la lealtad y a la compra.",
        question: "¿Qué estrategia de marketing está aplicando principalmente?",
        choices: ["Publicidad Directa", "Promoción de Ventas", "Marketing de Contenidos", "Venta Personal"],
        answer: "Marketing de Contenidos"
    }),
    caseStudy("KPIs", 3, {
        context: "El gerente de marketing de un e-commerce quiere medir el éxito de su última campaña de anuncios en Facebook.",
        contextExtended: "Un KPI (Key Performance Indicator) debe ser una métrica medible y directamente relacionada con un objetivo. Para una campaña de anuncios, métricas como el 'Costo por Adquisición' (CPA) o el 'Retorno de la Inversión Publicitaria' (ROAS) son mucho más relevantes que métricas de vanidad como los 'likes'.",
        question: "¿Cuál de los siguientes sería el KPI más relevante para evaluar el impacto en el negocio?",
        choices: ["Número de 'likes' en el anuncio", "Retorno de la Inversión Publicitaria (ROAS)", "Número de veces que se compartió", "El alcance total de la publicación"],
        answer: "Retorno de la Inversión Publicitaria (ROAS)"
    }),
    caseStudy("Prueba A/B", 3, {
        context: "Una página web muestra a la mitad de sus visitantes un botón de compra de color rojo y a la otra mitad un botón de color verde para ver cuál genera más clics.",
        contextExtended: "Una prueba A/B (o split testing) es un experimento controlado donde se comparan dos versiones de una única variable para determinar cuál tiene un mejor rendimiento. Es una herramienta fundamental en el marketing digital para optimizar sitios web, correos y anuncios basándose en datos reales.",
        question: "¿Qué técnica de optimización se está utilizando?",
        choices: ["Focus Group", "Análisis de Sentimiento", "Prueba A/B", "Segmentación Demográfica"],
        answer: "Prueba A/B"
    }),

    // --- RACHA 4 (Tipo B: 1 MCQ, 5 CS) ---
    mcq("Marketing Mix Extendido (7 P's)", 4, {
        question: "¿Cuáles son las 3 P's adicionales en el marketing de servicios?",
        context: "Vender un servicio intangible, como una consultoría o un corte de pelo, requiere considerar más factores que vender un producto físico.",
        a: "Paciencia, Perseverancia, Pasión", b: "Producción, Planeta, Placer", c: "Personas, Procesos, Evidencia Física (Physical Evidence)", d: "Pago, Posicionamiento, Patrocinio", correct: "Personas, Procesos, Evidencia Física (Physical Evidence)"
    }),
    caseStudy("Personas", 4, {
        context: "La experiencia de un cliente en un restaurante de lujo depende en gran medida de la amabilidad, conocimiento y profesionalismo del mesero.",
        contextExtended: "En el marketing de servicios, el personal que interactúa con el cliente (las 'Personas') es parte integral del 'producto'. Su capacitación y actitud son cruciales para la satisfacción y la percepción de calidad del servicio.",
        question: "¿A qué elemento del Marketing Mix Extendido se refiere este ejemplo?",
        choices: ["Precio", "Proceso", "Evidencia Física", "Personas"],
        answer: "Personas"
    }),
    caseStudy("Procesos", 4, {
        context: "Una aerolínea de bajo costo optimiza su proceso de embarque para que sea extremadamente rápido y eficiente, aunque ofrezca menos comodidades.",
        contextExtended: "Los 'Procesos' son los sistemas y flujos de trabajo utilizados para entregar el servicio. Un proceso bien diseñado puede ser una ventaja competitiva clave, ya sea enfocado en la eficiencia (bajo costo) o en una experiencia de alta calidad.",
        question: "¿Qué P del marketing de servicios está optimizando la aerolínea?",
        choices: ["Promoción", "Procesos", "Evidencia Física", "Personas"],
        answer: "Procesos"
    }),
    caseStudy("Evidencia Física", 4, {
        context: "Un bufete de abogados invierte en una oficina elegante, con muebles de alta calidad y diplomas enmarcados en las paredes.",
        contextExtended: "Dado que los servicios son intangibles, los clientes buscan pistas tangibles para juzgar la calidad. La 'Evidencia Física' (Physical Evidence) se refiere al entorno donde se presta el servicio y cualquier elemento tangible que lo acompañe, como folletos, uniformes o el diseño de un sitio web.",
        question: "¿Qué está gestionando el bufete de abogados?",
        choices: ["Precio", "Plaza", "Evidencia Física", "Promoción"],
        answer: "Evidencia Física"
    }),
    caseStudy("Marketing de Guerrilla", 4, {
        context: "Una marca de zapatillas pinta pasos de cebra en la calle como si fueran las rayas de sus zapatillas, generando sorpresa y fotos en redes sociales.",
        contextExtended: "El marketing de guerrilla busca generar el máximo impacto con un presupuesto mínimo, utilizando tácticas creativas, no convencionales y a menudo localizadas que sorprendan al público y generen 'buzz' o ruido mediático de forma orgánica.",
        question: "¿Qué tipo de táctica de marketing es esta?",
        choices: ["Publicidad Tradicional", "Marketing de Guerrilla", "Relaciones Públicas", "Venta Personal"],
        answer: "Marketing de Guerrilla"
    }),
    caseStudy("Costo de Adquisición (CAC)", 4, {
        context: "Una startup invierte $5,000 en marketing digital en un mes y consigue 50 nuevos clientes de pago.",
        contextExtended: "El Costo de Adquisición de Cliente (CAC) es una métrica vital que se calcula dividiendo el costo total de marketing y ventas entre el número de clientes nuevos adquiridos en un periodo. En este caso, el CAC es de $100 por cliente. Es crucial que este valor sea inferior al valor de vida del cliente (LTV) para que el negocio sea rentable.",
        question: "¿Cuál es el Costo de Adquisición de Cliente (CAC) para esta startup?",
        choices: ["$5,000", "$50", "$100", "No se puede calcular"],
        answer: "$100"
    }),

    // --- RACHA 5 (Tipo A: 1 Int, 1 MCQ, 4 CS) ---
    interactive("Canales de Marketing Digital", 5, [
      { id: "seo", label: "SEO", icon: "FaGoogle" },
      { id: "sem", label: "SEM", icon: "FaAd" },
      { id: "social", label: "Redes Sociales", icon: "FaShareAlt" },
      { id: "email", label: "Email", icon: "FaEnvelope" },
    ], "Clasifica estos canales de marketing digital."),
    mcq("Top of Mind", 5, {
        question: "Si te piden nombrar una marca de gaseosas y lo primero que dices es 'Coca-Cola', esa marca ha logrado:",
        context: "Se refiere a la primera marca que viene a la mente de un consumidor cuando se le pregunta por una categoría de producto específica.",
        a: "Un bajo precio", b: "Marketing de guerrilla", c: "Posicionamiento 'Top of Mind'", d: "Una buena distribución", correct: "Posicionamiento 'Top of Mind'"
    }),
    caseStudy("Marketing de Afiliados", 5, {
        context: "Un blogger de tecnología escribe una reseña de un nuevo portátil y pone un enlace especial. Si un lector hace clic y compra el portátil, el blogger recibe una comisión.",
        contextExtended: "El marketing de afiliados es un modelo basado en el rendimiento donde una empresa recompensa a uno o más afiliados por cada visitante o cliente traído por los propios esfuerzos de marketing del afiliado. Es muy común en la creación de contenido online.",
        question: "¿Qué modelo de marketing se está utilizando?",
        choices: ["Marketing de Contenidos", "SEO", "Marketing de Afiliados", "Publicidad Nativa"],
        answer: "Marketing de Afiliados"
    }),
    caseStudy("Neuromarketing", 5, {
        context: "Un supermercado pone la panadería cerca de la entrada para que el olor a pan recién hecho estimule el apetito de los compradores.",
        contextExtended: "El neuromarketing aplica los principios de la neurociencia al marketing para entender cómo el cerebro de los consumidores responde a los estímulos publicitarios y de marca. El uso de olores, colores y sonidos para influir en las decisiones de compra es una aplicación clásica.",
        question: "¿Qué disciplina de marketing estudia este tipo de tácticas sensoriales?",
        choices: ["Logística", "Neuromarketing", "Branding", "Relaciones Públicas"],
        answer: "Neuromarketing"
    }),
    caseStudy("Retorno de la Inversión (ROI)", 5, {
        context: "Una empresa invirtió $1,000 en una campaña de anuncios que generó $5,000 en ganancias.",
        contextExtended: "El ROI se calcula con la fórmula: (Ganancia - Inversión) / Inversión. En este caso, ($5000 - $1000) / $1000 = 4. A menudo se expresa como porcentaje, por lo que un ROI de 4 equivale a un 400%. Significa que por cada dólar invertido, se recuperó ese dólar y se ganaron cuatro adicionales.",
        question: "¿Cuál fue el Retorno de la Inversión (ROI) de la campaña?",
        choices: ["500%", "400%", "100%", "No se puede calcular"],
        answer: "400%"
    }),
    caseStudy("Marketing Viral", 5, {
        context: "El 'Ice Bucket Challenge' fue una campaña en redes sociales que se extendió masivamente, donde la gente se retaba a tirarse un cubo de agua helada para concienciar sobre la ELA.",
        contextExtended: "El marketing viral se basa en crear contenido o campañas que sean tan entretenidas, emotivas o novedosas que los propios usuarios se convierten en el principal canal de distribución al compartirlo de forma exponencial con sus redes de contactos.",
        question: "¿Qué tipo de fenómeno de marketing ejemplifica esta campaña?",
        choices: ["Publicidad Pagada", "Marketing Viral", "Venta Directa", "Promoción de Ventas"],
        answer: "Marketing Viral"
    }),
  ],
};

