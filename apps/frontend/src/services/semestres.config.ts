// src/pages/services/semestres.config.ts
import type { TipoPlantilla } from "./registry";

// --- Tipos de Datos (Estructura final) ---
type PalabraClave = { id: string; texto: string };
type OpcionInteractiva = { id: string; label: string; icon: string };
export type PreguntaConfig = {
  id: string;
  tipo: TipoPlantilla;
  enunciado: string;
  contexto?: string;
  pregunta?: string;
  opciones?: OpcionInteractiva[] | string[];
  contextoAmpliado?: string;
  textoPrincipal?: string;
  palabrasClave?: PalabraClave[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  respuestaCorrecta?: any;
};
export type RachaConfig = {
  id: string;
  nombre: string;
  preguntas: PreguntaConfig[];
};
export type MateriaConfig = {
  id: string;
  nombre: string;
  creditos: 2 | 3;
  rachas: RachaConfig[];
};

/** * BANCO GLOBAL DE PREGUNTAS
 * Aquí viven todas las preguntas individuales.
 */
export const BANK: Record<string, PreguntaConfig> = {
  /**
   * Banco mock de preguntas con datos completos y variados.
   * Esto simula la información que vendría del backend.
   */
  // --- Preguntas Familia Plantilla 1 ---
  "s1-int-1": {
    id: "s1-int-1",
    tipo: "interactiva",
    enunciado: "El Circuito Económico",
    contexto:
      "Ordena los tres componentes principales del circuito económico para representar el flujo correcto de bienes y servicios.",
    pregunta: "¿Cuál es la secuencia correcta?",
    opciones: [
      {
        id: "produccion",
        label: "Producción",
        icon: "MdPrecisionManufacturing",
      },
      { id: "distribucion", label: "Distribución", icon: "FaTruck" },
      { id: "consumo", label: "Consumo", icon: "FaShoppingCart" },
    ],
    respuestaCorrecta: ["produccion", "distribucion", "consumo"],
  },
  "s1-om-1": {
    id: "s1-om-1",
    tipo: "multiple",
    enunciado: "Interpretación de Cifras de Empleo",
    contexto:
      "Una fuente gubernamental informa una disminución del desempleo, mientras que otra muestra un aumento del empleo informal.",
    pregunta:
      "¿Qué debe tener en cuenta un estudiante de economía ante esta situación?",
    opciones: [
      "Analizar la metodología y posibles sesgos de ambas fuentes antes de concluir.",
      "Confiar únicamente en las cifras oficiales del gobierno.",
      "Descartar ambas fuentes por ser contradictorias.",
      "Asumir que el empleo informal no afecta la tasa de desempleo.",
    ],
    respuestaCorrecta:
      "Analizar la metodología y posibles sesgos de ambas fuentes antes de concluir.",
  },
  "s1-case-1": {
    id: "s1-case-1",
    tipo: "caso",
    enunciado: "Análisis de Fuentes de Datos (Educación)",
    contexto:
      "Un informe oficial afirma que los indicadores de cobertura educativa han mejorado, pero un análisis independiente advierte rezagos en la calidad del aprendizaje.",
    pregunta: "¿Qué debe hacer el estudiante ante esta situación?",
    contextoAmpliado:
      "Antes de aceptar cualquier cifra, conviene revisar cómo se construyeron los datos: tamaño y representatividad de la muestra, márgenes de error y periodo de comparación. Es clave diferenciar métricas de acceso (matrícula) de métricas de aprendizaje (desempeño en evaluaciones) para no confundir cantidad con calidad.",
    opciones: [
      "Verificar la metodología de ambos informes y comparar métricas de cobertura vs. calidad.",
      "Aceptar los datos oficiales como la única verdad.",
      "Asumir que el análisis independiente es más confiable por no ser gubernamental.",
      "Concluir que es imposible saber la verdad y no tomar ninguna postura.",
    ],
    respuestaCorrecta:
      "Verificar la metodología de ambos informes y comparar métricas de cobertura vs. calidad.",
  },
  "s1-case-2": {
    id: "s1-case-2",
    tipo: "caso",
    enunciado: "Política Monetaria y Inflación",
    contexto:
      "El Banco Central ha decidido aumentar las tasas de interés para combatir una inflación creciente. Sin embargo, gremios empresariales advierten que esto podría frenar el crecimiento económico.",
    pregunta: "¿Cuál es el principal dilema que enfrenta el Banco Central?",
    contextoAmpliado:
      "El aumento de tasas de interés encarece el crédito, lo que desincentiva el consumo y la inversión, ayudando a controlar la inflación. Sin embargo, esta misma medida puede reducir la actividad económica, llevando a un menor crecimiento o incluso a una recesión. Este es el clásico trade-off que deben gestionar las autoridades monetarias.",
    opciones: [
      "El trade-off entre controlar la inflación y estimular el crecimiento económico.",
      "La presión de los gremios empresariales para bajar los impuestos.",
      "La necesidad de imprimir más dinero para financiar el gasto público.",
      "El impacto de la política fiscal en la balanza de pagos.",
    ],
    respuestaCorrecta:
      "El trade-off entre controlar la inflación y estimular el crecimiento económico.",
  },
  "s1-case-3": {
    id: "s1-case-3",
    tipo: "caso",
    enunciado: "Evaluación de Proyectos de Inversión",
    contexto:
      "Una empresa evalúa dos proyectos mutuamente excluyentes. El Proyecto A tiene un Valor Presente Neto (VPN) mayor, pero el Proyecto B tiene una Tasa Interna de Retorno (TIR) más alta.",
    pregunta:
      "¿Qué criterio debería priorizar la empresa para maximizar el valor para sus accionistas?",
    contextoAmpliado:
      "El VPN mide la cantidad absoluta de valor (en dinero) que un proyecto añade a la empresa. La TIR es una tasa porcentual que indica la rentabilidad. Cuando los proyectos son de diferente escala o duración, la TIR puede ser engañosa. La regla financiera fundamental es elegir siempre el proyecto que maximice la riqueza, es decir, el que tenga el VPN más alto.",
    opciones: [
      "El Valor Presente Neto (VPN), ya que mide el aumento absoluto en la riqueza.",
      "La Tasa Interna de Retorno (TIR), porque indica una mayor rentabilidad porcentual.",
      "El periodo de recuperación de la inversión, por ser el más sencillo de calcular.",
      "Elegir el proyecto con el menor costo inicial para minimizar el riesgo.",
    ],
    respuestaCorrecta:
      "El Valor Presente Neto (VPN), ya que mide el aumento absoluto en la riqueza.",
  },
  "s1-case-4": {
    id: "s1-case-4",
    tipo: "caso",
    enunciado: "Efectos de un Arancel",
    contexto:
      "El gobierno impone un arancel a la importación de calzado para proteger a los productores locales. Como resultado, el precio del calzado en el mercado interno aumenta.",
    pregunta: "¿Quiénes son los principales perjudicados por esta medida?",
    contextoAmpliado:
      "Un arancel es un impuesto a la importación. Si bien protege a los productores nacionales de la competencia extranjera, lo hace a costa de los consumidores, quienes deben pagar más por el mismo producto. El gobierno recauda ingresos, pero la pérdida de bienestar del consumidor suele ser mayor que la ganancia de los productores y del gobierno.",
    opciones: [
      "Los consumidores locales, que pagan precios más altos.",
      "Los productores locales, que ahora venden más.",
      "El gobierno, que recauda ingresos por el arancel.",
      "Los trabajadores de la industria local de calzado.",
    ],
    respuestaCorrecta: "Los consumidores locales, que pagan precios más altos.",
  },

  // --- Preguntas Familia Plantilla 2 ---
  "s2-int-2": {
    id: "s2-int-2",
    tipo: "interactiva_v2",
    enunciado: "Análisis de Asientos Contables",
    contexto:
      "La empresa EcoFarma Ltda. adquirió insumos médicos por $11.900.000 (IVA incluido). El contador debe registrar correctamente el IVA descontable.",
    pregunta:
      "Elimina las 3 opciones incorrectas y selecciona el asiento contable adecuado.",
    opciones: [
      {
        id: "op1",
        label: "IVA descontable + Inventarios / Proveedores",
        icon: "FaBoxOpen",
      },
      {
        id: "op2",
        label: "Débito a Inventarios y crédito a Caja",
        icon: "FaFileInvoiceDollar",
      },
      {
        id: "op3",
        label: "Débito a Gasto y débito a IVA generado",
        icon: "FaLandmark",
      },
      {
        id: "op4",
        label: "Débito a Proveedores y crédito a Inventarios",
        icon: "FaExchangeAlt",
      },
    ],
    respuestaCorrecta: "op1",
  },
  "s2-om-2": {
    id: "s2-om-2",
    tipo: "multiple_v2",
    enunciado: "Análisis de Fuentes de Datos Económicos",
    contexto:
      "Un informe oficial afirma que los indicadores han mejorado, pero un análisis independiente advierte rezagos en la calidad.",
    pregunta: "¿Qué debe tener en cuenta un estudiante de economía?",
    opciones: [
      "La interpretación crítica de los datos es fundamental.",
      "Confiar únicamente en las cifras oficiales.",
      "Los datos son verdades absolutas.",
      "El crecimiento del PIB reduce la importancia del desempleo.",
    ],
    respuestaCorrecta: "La interpretación crítica de los datos es fundamental.",
  },
  "s2-case-2": {
    id: "s2-case-2",
    tipo: "caso_v2",
    enunciado: "Auditoría y Conflicto de Intereses",
    contexto:
      "Juan, un auditor, fue consultor de TecnoSoluciones SAS hace 18 meses y ahora debe auditar a la empresa, que se prepara para una fusión.",
    pregunta: "¿Cuál es el curso de acción más adecuado que debe seguir Juan?",
    contextoAmpliado:
      'Las normas de auditoría exigen independencia y objetividad. Una relación profesional o financiera previa con un cliente auditado crea una "amenaza de familiaridad" o "amenaza de interés propio", que compromete la imparcialidad del auditor. La única salvaguarda efectiva en un caso tan directo es la recusación.',
    opciones: [
      "Declarar sus conflictos de interés y recusarse del encargo.",
      "Informar a sus socios para que implementen salvaguardas.",
      "Delegar la revisión de las cuentas afectadas a otro miembro.",
      "Continuar con la auditoría sin mencionar su relación pasada.",
    ],
    respuestaCorrecta:
      "Declarar sus conflictos de interés y recusarse del encargo.",
  },
  "s2-case-3": {
    id: "s2-case-3",
    tipo: "caso_v2",
    enunciado: "Principio de Devengo",
    contexto:
      "Una empresa de software firma un contrato anual por $120.000.000 en diciembre, pero el servicio se prestará durante todo el año siguiente. El cliente paga el 50% por adelantado.",
    pregunta:
      "Según el principio de devengo, ¿qué ingreso debe reconocer la empresa en el estado de resultados de diciembre?",
    contextoAmpliado:
      'El principio de devengo establece que los ingresos se reconocen cuando se ganan (es decir, cuando se presta el servicio o se entrega el bien), independientemente de cuándo se recibe el dinero. Como en diciembre no se ha prestado ningún servicio, no se puede reconocer ningún ingreso. El pago recibido se registraría como un "ingreso diferido" o "anticipo de clientes" en el balance.',
    opciones: [
      "$0, ya que el servicio aún no se ha prestado.",
      "$120.000.000, porque el contrato ya está firmado.",
      "$60.000.000, que corresponde al pago recibido.",
      "$10.000.000, correspondiente a un mes de servicio.",
    ],
    respuestaCorrecta: "$0, ya que el servicio aún no se ha prestado.",
  },

  // --- Preguntas Familia Plantilla 3 ---
  "s3-int-3": {
    id: "s3-int-3",
    tipo: "interactiva_v3",
    enunciado: "Completa el párrafo sobre el análisis FODA.",
    textoPrincipal:
      "El análisis FODA es una herramienta estratégica que examina los factores internos y externos de una organización. Las __BLANK__ son los atributos internos que ayudan a alcanzar los objetivos, mientras que las __BLANK__ son los aspectos internos que lo dificultan. Por otro lado, las __BLANK__ son las condiciones externas que la organización puede aprovechar, y las __BLANK__ son los desafíos externos que podrían perjudicar su desempeño.",
    palabrasClave: [
      { id: "p1", texto: "Fortalezas" },
      { id: "p2", texto: "Debilidades" },
      { id: "p3", texto: "Oportunidades" },
      { id: "p4", texto: "Amenazas" },
    ],
    respuestaCorrecta: ["p1", "p2", "p3", "p4"],
  },
  "s3-om-3": {
    id: "s3-om-3",
    tipo: "multiple_v3",
    enunciado: "Marketing Digital y Segmentación",
    contexto:
      "Una startup de moda sostenible quiere lanzar una nueva campaña en redes sociales para su línea de productos veganos. Su presupuesto es limitado y necesitan maximizar el retorno de la inversión llegando al público más relevante.",
    pregunta:
      "¿Cuál de las siguientes estrategias de segmentación sería la más efectiva para esta campaña?",
    opciones: [
      "Segmentación demográfica por edad y género únicamente.",
      "Segmentación psicográfica basada en valores (ecología, veganismo) e intereses (moda sostenible).",
      "Una campaña masiva sin segmentación para alcanzar la mayor cantidad de personas.",
      "Segmentación geográfica enfocada solo en las capitales del país.",
    ],
    respuestaCorrecta:
      "Segmentación psicográfica basada en valores (ecología, veganismo) e intereses (moda sostenible).",
  },
  "s3-case-3": {
    id: "s3-case-3",
    tipo: "caso_v3",
    enunciado: "Decisión de Fijación de Precios",
    contexto:
      "Una empresa de café lanza un nuevo producto premium. El costo de producción es alto y la marca quiere posicionarse como exclusiva. Han investigado y los competidores tienen precios ligeramente más bajos.",
    pregunta:
      "¿Qué estrategia de precios sería la más adecuada para el lanzamiento?",
    contextoAmpliado:
      'La estrategia de descremado consiste en fijar un precio inicial alto para un producto nuevo y único, dirigido a los "early adopters" dispuestos a pagar más. Esto ayuda a recuperar rápidamente los costos de desarrollo y a crear una percepción de alta calidad y exclusividad, lo cual se alinea con los objetivos de la empresa.',
    opciones: [
      "Precios de penetración (bajos) para ganar cuota de mercado rápidamente.",
      "Precios de descremado (altos) para posicionar el producto como premium y maximizar márgenes.",
      "Precios basados en la competencia, igualando el precio del competidor más cercano.",
      "Precios psicológicos (ej. $9.990) para aparentar ser más económico.",
    ],
    respuestaCorrecta:
      "Precios de descremado (altos) para posicionar el producto como premium y maximizar márgenes.",
  },
  "s3-case-4": {
    id: "s3-case-4",
    tipo: "caso_v3",
    enunciado: "Gestión de la Cadena de Suministro",
    contexto:
      "Una empresa de tecnología experimenta retrasos constantes en la entrega de componentes clave desde Asia debido a tensiones geopolíticas, afectando su producción.",
    pregunta:
      "¿Cuál es la medida estratégica más robusta para mitigar este riesgo a largo plazo?",
    contextoAmpliado:
      "Depender de un único proveedor o región geográfica es un riesgo significativo. La diversificación de la base de proveedores (buscar alternativas en diferentes países o continentes) es la estrategia más resiliente a largo plazo, ya que reduce la dependencia de una sola fuente y permite a la empresa pivotar si surge un problema en una región.",
    opciones: [
      "Aumentar el inventario de seguridad para tener un colchón contra los retrasos.",
      "Diversificar la base de proveedores, buscando alternativas en otras regiones geográficas.",
      "Pagar tarifas de envío aéreo más altas para acelerar las entregas urgentes.",
      "Renegociar los contratos con el proveedor actual exigiendo cláusulas de cumplimiento más estrictas.",
    ],
    respuestaCorrecta:
      "Diversificar la base de proveedores, buscando alternativas en otras regiones geográficas.",
  },
  "s3-case-5": {
    id: "s3-case-5",
    tipo: "caso_v3",
    enunciado: "Cultura Organizacional y Fusión",
    contexto:
      "Dos empresas, una con una cultura jerárquica (Empresa A) y otra con una cultura ágil y colaborativa (Empresa B), anuncian su fusión.",
    pregunta:
      "¿Cuál es el mayor desafío que enfrentará el equipo de RRHH durante la integración?",
    contextoAmpliado:
      "Las fusiones y adquisiciones a menudo fracasan no por razones financieras, sino por la incapacidad de integrar culturas organizacionales dispares. Las diferencias en valores, estilos de comunicación, y procesos de toma de decisiones pueden generar conflictos, desmotivación y una alta rotación de talento si no se gestionan proactivamente.",
    opciones: [
      "La unificación de los sistemas de software contable de ambas empresas.",
      "El choque cultural entre los empleados, que puede generar resistencia y desmotivación.",
      "La reubicación física de las oficinas a una nueva sede central.",
      "La definición del nuevo logo y nombre de la empresa fusionada.",
    ],
    respuestaCorrecta:
      "El choque cultural entre los empleados, que puede generar resistencia y desmotivación.",
  },
  "s3-case-6": {
    id: "s3-case-6",
    tipo: "caso_v3",
    enunciado: "Ética en la Publicidad",
    contexto:
      "Una marca de bebidas energéticas lanza un anuncio que muestra a jóvenes realizando actividades de riesgo extremo después de consumir su producto, insinuando que la bebida otorga habilidades sobrehumanas.",
    pregunta:
      "¿Qué principio ético fundamental está violando esta campaña publicitaria?",
    contextoAmpliado:
      "La publicidad tiene la responsabilidad de ser veraz y no engañar al consumidor. Insinuar que un producto puede conferir habilidades que no posee, especialmente si esto puede incitar a comportamientos peligrosos, es una clara violación del principio de veracidad y de la responsabilidad social de la marca.",
    opciones: [
      "El principio de veracidad, al crear expectativas falsas y potencialmente peligrosas.",
      "El principio de competencia leal, al no mencionar a sus competidores.",
      "El principio de autenticidad, al usar actores en lugar de consumidores reales.",
      "El principio de responsabilidad social, al no donar parte de sus ganancias.",
    ],
    respuestaCorrecta:
      "El principio de veracidad, al crear expectativas falsas y potencialmente peligrosas.",
  },
};

/** * "RECETAS" DE RACHAS
 * Agrupamos preguntas por familia de plantillas para mantener la consistencia.
 */
// Receta A: 1 Interactiva, 1 Múltiple, 4 Casos de Estudio
const RachaTipoA_Plantilla1: PreguntaConfig[] = [
  BANK["s1-int-1"],
  BANK["s1-om-1"],
  BANK["s1-case-1"],
  BANK["s1-case-2"],
  BANK["s1-case-3"],
  BANK["s1-case-4"],
].filter(Boolean);

// Receta B: 1 Múltiple, 5 Casos de Estudio
const RachaTipoB_Plantilla1: PreguntaConfig[] = [
  BANK["s1-om-1"], // Empieza con opción múltiple
  BANK["s1-case-1"],
  BANK["s1-case-2"],
  BANK["s1-case-3"],
  BANK["s1-case-4"],
  BANK["s1-case-1"],
].filter(Boolean);

const RachaTipoA_Plantilla2: PreguntaConfig[] = [
  BANK["s2-int-2"],
  BANK["s2-om-2"],
  BANK["s2-case-2"],
  BANK["s2-case-3"],
  BANK["s2-case-2"],
  BANK["s2-case-3"],
].filter(Boolean);

const RachaTipoB_Plantilla2: PreguntaConfig[] = [
  BANK["s2-om-2"],
  BANK["s2-case-2"],
  BANK["s2-case-3"],
  BANK["s2-case-2"],
  BANK["s2-case-3"],
  BANK["s2-case-2"],
].filter(Boolean);

const RachaTipoA_Plantilla3: PreguntaConfig[] = [
  BANK["s3-int-3"],
  BANK["s3-om-3"],
  BANK["s3-case-3"],
  BANK["s3-case-4"],
  BANK["s3-case-5"],
  BANK["s3-case-6"],
].filter(Boolean);

const RachaTipoB_Plantilla3: PreguntaConfig[] = [
  BANK["s3-om-3"],
  BANK["s3-case-3"],
  BANK["s3-case-4"],
  BANK["s3-case-5"],
  BANK["s3-case-6"],
  BANK["s3-case-3"],
].filter(Boolean);

// --- CATÁLOGO DE MATERIAS (con IDs únicos) ---
export const MATERIAS: Record<string, MateriaConfig> = {
  "materia-de-mercadeo-3-creditos": {
    id: "materia-de-mercadeo-3-creditos",
    nombre: "Fundamentos de Mercadeo (Estilo V1)",
    creditos: 3,
    rachas: [
      // ¡AQUÍ ESTÁ LA LÓGICA!
      // Asignamos las "recetas" en el orden exacto que necesitas.
      { id: "r1", nombre: "Racha 1 de 5", preguntas: RachaTipoA_Plantilla1 },
      { id: "r2", nombre: "Racha 2 de 5", preguntas: RachaTipoB_Plantilla1 },
      { id: "r3", nombre: "Racha 3 de 5", preguntas: RachaTipoA_Plantilla1 },
      { id: "r4", nombre: "Racha 4 de 5", preguntas: RachaTipoB_Plantilla1 },
      { id: "r5", nombre: "Racha 5 de 5", preguntas: RachaTipoA_Plantilla1 },
    ],
  },
  "materia-de-administracion-2-creditos": {
    id: "materia-de-administracion-2-creditos",
    nombre: "Fundamentos de administración (Estilo V2)",
    creditos: 2,
    rachas: [
      { id: "r1", nombre: "Racha 1 de 4", preguntas: RachaTipoA_Plantilla2 },
      { id: "r2", nombre: "Racha 2 de 4", preguntas: RachaTipoB_Plantilla2 },
      { id: "r3", nombre: "Racha 3 de 4", preguntas: RachaTipoA_Plantilla2 },
      { id: "r4", nombre: "Racha 4 de 4", preguntas: RachaTipoB_Plantilla2 },
    ],
  },
  "materia-de-logica-3-creditos": {
    // ID ÚNICO
    id: "materia-de-logica-3-creditos",
    nombre: "Lógica para ciencias administrativas (Estilo V3)",
    creditos: 3,
    rachas: [
      { id: "r1", nombre: "Racha 1 de 5", preguntas: RachaTipoA_Plantilla3 },
      { id: "r2", nombre: "Racha 2 de 5", preguntas: RachaTipoB_Plantilla3 },
      { id: "r4", nombre: "Racha 4 de 5", preguntas: RachaTipoA_Plantilla3 },
      { id: "r3", nombre: "Racha 3 de 5", preguntas: RachaTipoB_Plantilla3 },
      { id: "r5", nombre: "Racha 5 de 5", preguntas: RachaTipoA_Plantilla3 },
    ],
  },
};

/** * FUNCIÓN DE ACCESO
 * Esta función busca una materia por su ID en nuestro catálogo.
 */
export const getMateriaConfig = (
  materiaId: string,
): MateriaConfig | undefined => {
  return MATERIAS[materiaId];
};
