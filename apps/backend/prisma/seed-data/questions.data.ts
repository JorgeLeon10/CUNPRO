// apps/backend/prisma/seed-data/questions.data.ts
import { Prisma, QuestionType } from '@prisma/client';

// Omitimos subjectId: lo añadirá el seed al mapear.
type QuestionSeedData = Omit<Prisma.QuestionUncheckedCreateInput, 'subjectId'>;

/* =========================================================================
   AED04 — Fundamentos de Mercadeo (3 créditos → podemos usar hasta 5 bloques)
   ========================================================================= */
const AED04_questions: QuestionSeedData[] = [
  // Bloque 1 (6)
  {
    text: '[Mercadeo] Secuencia del embudo AIDA',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena correctamente las etapas del embudo AIDA.',
      choices: [
        { id: 'atencion', label: 'Atención' },
        { id: 'interes', label: 'Interés' },
        { id: 'deseo', label: 'Deseo' },
        { id: 'accion', label: 'Acción' },
      ],
    },
    answer: 'atencion>interes>deseo>accion',
  },
  {
    text: '[Mercadeo] Segmentación más efectiva para marca vegana sostenible',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Psicográfica (valores e intereses en sostenibilidad y veganismo).' },
        { id: 'b', text: 'Demográfica por edad y género únicamente.' },
        { id: 'c', text: 'Geográfica solo en capitales.' },
        { id: 'd', text: 'Campaña masiva sin segmentación.' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Caso: Precio de descremado para producto premium',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context: 'Nueva línea premium de café con alto costo y posicionamiento exclusivo.',
      contextExtended:
        'El descremado fija un precio alto inicial para recuperar costos y reforzar la percepción de exclusividad.',
      question: '¿Qué estrategia de precios conviene al lanzamiento?',
      items: [
        { id: 'a', text: 'Precios de descremado (altos) para reforzar lo premium.' },
        { id: 'b', text: 'Precios de penetración (bajos) para volumen.' },
        { id: 'c', text: 'Igualar al competidor más cercano.' },
        { id: 'd', text: 'Precio psicológico (9.990).' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Mix de marketing: variable que ajusta percepción de valor',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Precio' },
        { id: 'b', text: 'Plaza' },
        { id: 'c', text: 'Promoción' },
        { id: 'd', text: 'Producto' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Ética publicitaria y veracidad de claims',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Un anuncio sugiere habilidades sobrehumanas tras consumir una bebida energética.',
      contextExtended:
        'La publicidad debe ser veraz y no inducir conductas peligrosas con promesas irreales.',
      question: '¿Qué principio ético se vulnera?',
      items: [
        { id: 'a', text: 'Veracidad' },
        { id: 'b', text: 'Competencia leal' },
        { id: 'c', text: 'Autenticidad por uso de actores' },
        { id: 'd', text: 'Responsabilidad por no donar ganancias' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Orden de etapas en investigación de mercados',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena las fases de un estudio de mercado.',
      choices: [
        { id: 'definir', label: 'Definir problema' },
        { id: 'disenar', label: 'Diseñar investigación' },
        { id: 'recoger', label: 'Recoger datos' },
        { id: 'analizar', label: 'Analizar e informar' },
      ],
    },
    answer: 'definir>disenar>recoger>analizar',
  },

  // Bloque 2 (al menos 3 para probar)
  {
    text: '[Mercadeo] KPI para medir éxito de awareness en RRSS',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 2,
    options: {
      items: [
        { id: 'a', text: 'Alcance e impresiones' },
        { id: 'b', text: 'Costo unitario de producción' },
        { id: 'c', text: 'Plazo de pago a proveedores' },
        { id: 'd', text: 'Rotación de inventarios' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Caso: choque cultural en fusión afecta posicionamiento',
    type: QuestionType.CASE_STUDY,
    block: 2,
    options: {
      context:
        'Empresa A (jerárquica) + Empresa B (ágil) fusionadas, impacto en marca y CX.',
      contextExtended:
        'Las fusiones fallan por no integrar culturas; afecta coherencia de marca y experiencia.',
      question: '¿Mayor desafío de marketing interno/externo?',
      items: [
        { id: 'a', text: 'Choque cultural que deteriora coherencia y CX.' },
        { id: 'b', text: 'Mover oficinas a otra sede.' },
        { id: 'c', text: 'Rediseñar logo y nombre.' },
        { id: 'd', text: 'Cambiar ERP contable.' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Mercadeo] Secuencia del customer journey simplificado',
    type: QuestionType.INTERACTIVE,
    block: 2,
    options: {
      instruction: 'Ordena el customer journey.',
      choices: [
        { id: 'awareness', label: 'Awareness' },
        { id: 'consideration', label: 'Consideration' },
        { id: 'purchase', label: 'Purchase' },
        { id: 'loyalty', label: 'Loyalty' },
      ],
    },
    answer: 'awareness>consideration>purchase>loyalty',
  },
];

/* =========================================================================
   AED01 — Fundamentos de Administración (2 créditos → 4 bloques)
   ========================================================================= */
const AED01_questions: QuestionSeedData[] = [
  // Bloque 1
  {
    text: '[Adm] Principios de Fayol: ¿cuál NO aplica?',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Planificación' },
        { id: 'b', text: 'Organización' },
        { id: 'c', text: 'Marketing' },
        { id: 'd', text: 'Control' },
      ],
    },
    answer: 'c',
  },
  {
    text: '[Adm] Benchmarking: definición correcta',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Fijar metas sin mirar la industria' },
        { id: 'b', text: 'Compararse con líderes del sector' },
        { id: 'c', text: 'Método de costeo' },
        { id: 'd', text: 'Subsidios cruzados' },
      ],
    },
    answer: 'b',
  },
  {
    text: '[Adm] Secuencia PDCA (Deming)',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena el ciclo de mejora continua PDCA.',
      choices: [
        { id: 'plan', label: 'Plan' },
        { id: 'do', label: 'Do' },
        { id: 'check', label: 'Check' },
        { id: 'act', label: 'Act' },
      ],
    },
    answer: 'plan>do>check>act',
  },

  // Bloque 2
  {
    text: '[Adm] Caso: estructura adecuada para startup en crecimiento',
    type: QuestionType.CASE_STUDY,
    block: 2,
    options: {
      context: 'Startup pasando de 10 a 60 empleados en 6 meses.',
      contextExtended:
        'La formalización de procesos y roles reduce cuellos de botella y errores.',
      question: '¿Qué acción priorizar?',
      items: [
        { id: 'a', text: 'Definir organigrama y responsabilidades' },
        { id: 'b', text: 'Eliminar reuniones de coordinación' },
        { id: 'c', text: 'Suspender onboarding' },
        { id: 'd', text: 'Solo contratar más juniors' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Adm] Interactiva: niveles de la organización (estratégico→táctico→operativo)',
    type: QuestionType.INTERACTIVE,
    block: 2,
    options: {
      instruction: 'Ordena de mayor a menor nivel.',
      choices: [
        { id: 'estrategico', label: 'Estratégico' },
        { id: 'tactico', label: 'Táctico' },
        { id: 'operativo', label: 'Operativo' },
      ],
    },
    answer: 'estrategico>tactico>operativo',
  },
];

/* =========================================================================
   AE009 — Introducción al Pensamiento Lógico (2 créditos)
   ========================================================================= */
const AE009_questions: QuestionSeedData[] = [
  {
    text: '[Lógica] Identifica la falacia: “Todos los exitosos se levantan a las 5am; si me levanto a las 5am seré exitoso.”',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Post hoc ergo propter hoc (falsa causa)' },
        { id: 'b', text: 'Ad hominem' },
        { id: 'c', text: 'Apelación a la autoridad' },
        { id: 'd', text: 'Hombre de paja' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Lógica] Ordena pasos de un argumento válido (premisas→inferencia→conclusión)',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Arrastra a la secuencia correcta.',
      choices: [
        { id: 'premisas', label: 'Premisas' },
        { id: 'inferencia', label: 'Inferencia' },
        { id: 'conclusion', label: 'Conclusión' },
      ],
    },
    answer: 'premisas>inferencia>conclusion',
  },
  {
    text: '[Lógica] Caso: evaluar coherencia de dos fuentes que se contradicen',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Una fuente reporta menor desempleo y otra mayor informalidad.',
      question: '¿Qué debe considerar?',
      items: [
        { id: 'a', text: 'Revisar metodología, definiciones y periodos comparados.' },
        { id: 'b', text: 'Quedarse solo con datos oficiales.' },
        { id: 'c', text: 'Descartar ambas por contradicción.' },
        { id: 'd', text: 'Asumir que informalidad no afecta desempleo.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   AED02 — Contabilidad Básica (2 créditos)
   ========================================================================= */
const AED02_questions: QuestionSeedData[] = [
  {
    text: '[Contabilidad] Asiento con IVA descontable en compra de inventarios',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'IVA descontable + Inventarios / Proveedores' },
        { id: 'b', text: 'Gasto y IVA generado / Proveedores' },
        { id: 'c', text: 'Inventarios / Caja (sin IVA)' },
        { id: 'd', text: 'Proveedores / Inventarios' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Contabilidad] Principio de devengo (ingresos diferidos)',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Contrato anual por 120M en dic; se prestará el servicio durante el próximo año. 50% cobrado por adelantado.',
      question: '¿Ingreso a reconocer en diciembre?',
      items: [
        { id: 'a', text: '$0, se reconoce cuando se presta el servicio.' },
        { id: 'b', text: '$60.000.000 por el anticipo.' },
        { id: 'c', text: '$120.000.000 por contrato firmado.' },
        { id: 'd', text: '$10.000.000 por un mes.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   AED03 — Fundamentos de Economía (2 créditos)
   ========================================================================= */
const AED03_questions: QuestionSeedData[] = [
  {
    text: '[Economía] Dilema de política monetaria ante inflación',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Banco Central sube tasas para contener inflación; gremios temen menor crecimiento.',
      question: '¿Cuál es el trade-off?',
      items: [
        { id: 'a', text: 'Control de inflación vs. crecimiento económico.' },
        { id: 'b', text: 'Recaudación vs. gasto público.' },
        { id: 'c', text: 'Exportaciones vs. aranceles.' },
        { id: 'd', text: 'Ahorro vs. consumo de gobierno.' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Economía] Efectos de un arancel al calzado',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Perjudica a consumidores con precios más altos.' },
        { id: 'b', text: 'Perjudica a productores locales.' },
        { id: 'c', text: 'Perjudica al gobierno por menor recaudo.' },
        { id: 'd', text: 'Perjudica a trabajadores locales.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   TI010 — Informática y Convergencia Tecnológica (2 créditos)
   ========================================================================= */
const TI010_questions: QuestionSeedData[] = [
  {
    text: '[Informática] Orden correcto de etapas de un pipeline de datos',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena las etapas.',
      choices: [
        { id: 'ingesta', label: 'Ingesta' },
        { id: 'procesamiento', label: 'Procesamiento' },
        { id: 'almacenamiento', label: 'Almacenamiento' },
        { id: 'consumo', label: 'Consumo' },
      ],
    },
    answer: 'ingesta>procesamiento>almacenamiento>consumo',
  },
  {
    text: '[Informática] Caso: diversificar proveedores para resiliencia',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Retrasos de componentes por tensiones geopolíticas afectan producción.',
      question: 'Medida más robusta a largo plazo:',
      items: [
        { id: 'a', text: 'Diversificar proveedores en distintas regiones.' },
        { id: 'b', text: 'Elevar inventario de seguridad indefinidamente.' },
        { id: 'c', text: 'Usar solo envíos aéreos urgentes.' },
        { id: 'd', text: 'Renegociar con el proveedor actual.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   TI008 — Habilidades Comunicativas (2 créditos)
   ========================================================================= */
const TI008_questions: QuestionSeedData[] = [
  {
    text: '[Comunicativas] Completar párrafo FODA (drag & drop)',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Arrastra en orden correcto.',
      text:
        'Fortalezas, Debilidades, Oportunidades, Amenazas en ese orden.',
      choices: [
        { id: 'fortalezas', label: 'Fortalezas' },
        { id: 'debilidades', label: 'Debilidades' },
        { id: 'oportunidades', label: 'Oportunidades' },
        { id: 'amenazas', label: 'Amenazas' },
      ],
    },
    answer: 'fortalezas>debilidades>oportunidades>amenazas',
  },
  {
    text: '[Comunicativas] Lectura crítica de fuentes',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Analizar metodología y sesgos de ambas antes de concluir.' },
        { id: 'b', text: 'Confiar solo en cifras oficiales.' },
        { id: 'c', text: 'Descartar datos por contradictorios.' },
        { id: 'd', text: 'Asumir que informalidad no afecta desempleo.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   TI004 — Proyecto de Vida (2 créditos)
   ========================================================================= */
const TI004_questions: QuestionSeedData[] = [
  {
    text: '[Proyecto de Vida] Matriz de Eisenhower: priorización correcta',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena de mayor a menor prioridad.',
      choices: [
        { id: 'u-i', label: 'Urgente e importante' },
        { id: 'n-i', label: 'No urgente e importante' },
        { id: 'u-ni', label: 'Urgente y no importante' },
        { id: 'n-ni', label: 'No urgente ni importante' },
      ],
    },
    answer: 'u-i>n-i>u-ni>n-ni',
  },
  {
    text: '[Proyecto de Vida] Objetivos SMART — componente que falta',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Específico, Medible, Alcanzable, Relevante, Temporal' },
        { id: 'b', text: 'Simple, Magnífico, Atractivo, Realista, Táctico' },
        { id: 'c', text: 'Sincero, Mantenible, Agradable, Rentable, Técnico' },
        { id: 'd', text: 'Secreto, Mutable, Ambiguo, Rápido, Tenaz' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   AEE01 — Lógica para Ciencias Administrativas (3 créditos)
   ========================================================================= */
const AEE01_questions: QuestionSeedData[] = [
  // Bloque 1 (3 créditos permiten 5 bloques; ponemos 1–2 para probar)
  {
    text: '[Lógica Adm] Identificar falacia de apelación a la autoridad',
    type: QuestionType.MULTIPLE_CHOICE,
    block: 1,
    options: {
      items: [
        { id: 'a', text: 'Aceptar algo por quien lo dice, no por evidencia.' },
        { id: 'b', text: 'Atacar a la persona y no al argumento.' },
        { id: 'c', text: 'Generalizar desde pocos casos.' },
        { id: 'd', text: 'Presentar solo dos opciones falsas.' },
      ],
    },
    answer: 'a',
  },
  {
    text: '[Lógica Adm] Orden de razonamiento hipotético-deductivo',
    type: QuestionType.INTERACTIVE,
    block: 1,
    options: {
      instruction: 'Ordena las fases.',
      choices: [
        { id: 'observacion', label: 'Observación' },
        { id: 'hipotesis', label: 'Hipótesis' },
        { id: 'experimentacion', label: 'Experimentación' },
        { id: 'conclusion', label: 'Conclusión' },
      ],
    },
    answer: 'observacion>hipotesis>experimentacion>conclusion',
  },
  {
    text: '[Lógica Adm] Caso: dos reportes macroeconómicos se contradicen',
    type: QuestionType.CASE_STUDY,
    block: 1,
    options: {
      context:
        'Gobierno reporta menos desempleo; otro reporte indica más informalidad.',
      question: 'Acción adecuada:',
      items: [
        { id: 'a', text: 'Comparar definiciones, periodos y metodología.' },
        { id: 'b', text: 'Quedarse con el informe oficial.' },
        { id: 'c', text: 'Descartar ambos.' },
        { id: 'd', text: 'Asumir independencia entre ambas métricas.' },
      ],
    },
    answer: 'a',
  },
];

/* =========================================================================
   Exportar mapeo por código de materia
   ========================================================================= */
export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // 3 créditos
  AED04: AED04_questions, // Fundamentos de Mercadeo
  AEE01: AEE01_questions, // Lógica para Ciencias Administrativas

  // 2 créditos
  AED01: AED01_questions, // Fundamentos de Administración
  AE009: AE009_questions, // Intro Pensamiento Lógico (código alterno)
  AED02: AED02_questions, // Contabilidad Básica
  AED03: AED03_questions, // Fundamentos de Economía
  TI010: TI010_questions, // Informática y Convergencia Tecnológica
  TI008: TI008_questions, // Habilidades Comunicativas
  TI004: TI004_questions, // Proyecto de Vida
};
