import { Prisma, QuestionType } from "@prisma/client";

export type QuestionSeedData =
  Omit<Prisma.QuestionCreateManyInput, "subjectId" | "answer" | "options"> & {
    answer: Prisma.InputJsonValue;
    options?: Prisma.InputJsonValue;
  };

type MCQSeed = {
  a?: string; b?: string; c?: string; d?: string; correct?: string;
  context?: string; question?: string;
};

const mcq = (text: string, block: number, opts: MCQSeed): QuestionSeedData => {
  const norm = (s?: string) => (s ?? "").trim().toLowerCase();
  const choicesNorm = [opts.a, opts.b, opts.c, opts.d].map(norm);
  const correctIdx = choicesNorm.indexOf(norm(opts.correct));
  const correctKey = correctIdx >= 0 ? (["a","b","c","d"][correctIdx] as "a"|"b"|"c"|"d") : undefined;

  return {
    text,
    type: QuestionType.MULTIPLE_CHOICE,
    block,
    options: {
      context: opts.context ?? "",
      question: opts.question ?? "",
      a: opts.a ?? "",
      b: opts.b ?? "",
      c: opts.c ?? "",
      d: opts.d ?? "",
      correctKey,
    } as Prisma.InputJsonValue,
    answer: (opts.correct ?? "") as Prisma.InputJsonValue,
  };
};

type InteractiveItemSeed = { id: string; label: string; icon: string };

const interactiveOrdering = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  instruction = "Ordena los elementos",
  ans?: string[],
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ORDERING",
    instruction,
    question: questionText, // ⬅️ NUEVO
    items,
  } as Prisma.InputJsonValue,
  answer: (ans && ans.length ? ans : items.map((i) => i.id)) as Prisma.InputJsonValue,
});


/* ---------- INTERACTIVE: ELIMINATION ---------- */
const interactiveElimination = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  correctId: string,
  instruction = "Elimina todas las opciones incorrectas y deja la correcta",
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ELIMINATION",
    instruction,
    question: questionText, // ⬅️ NUEVO
    items,
  } as Prisma.InputJsonValue,
  answer: correctId as Prisma.InputJsonValue,
});

/* ---------- INTERACTIVE: FILL_IN_BLANKS ---------- */
type FillChoice = { id: string; label: string };

const interactiveFillBlanks = (
  text: string,
  block: number,
  textWithBlanks: string, // usa __BLANK__ para los huecos
  choices: FillChoice[],
  answerIds: string[],
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "FILL_IN_BLANKS",
    text: textWithBlanks,
    question: questionText, // ⬅️ NUEVO
    choices,
  } as Prisma.InputJsonValue,
  answer: answerIds as Prisma.InputJsonValue,
});

type CaseStudySeed = {
  context: string; contextExtended?: string; question: string; choices?: string[]; answer: string;
};

const caseStudy = (text: string, block: number, opts: CaseStudySeed): QuestionSeedData => ({
  text, type: QuestionType.CASE_STUDY, block,
  options: { context: opts.context, contextExtended: opts.contextExtended ?? "", question: opts.question, choices: opts.choices ?? [] } as Prisma.InputJsonValue,
  answer: opts.answer as Prisma.InputJsonValue,
});

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  "AED04-1": [
    interactiveOrdering(`El Circuito Económico`, 1, [ { id: "prod", label: "Producción", icon: "FaBolt" }, { id: "dist", label: "Distribución", icon: "FaBolt" }, { id: "cons", label: "Consumo", icon: "FaBolt" } ], `Ordena los componentes del circuito económico.`, ["prod","dist","cons"], `¿Cuáles son los componentes del Marketing Mix tradicional?`),
    mcq(`Marketing Mix (4 P's)`, 1, { question: `¿Cuáles son los componentes del Marketing Mix tradicional?`, context: `Herramientas tácticas para alcanzar al mercado meta.`, a: `Producto, Precio, Plaza, Promoción`, b: `Público, Pauta, Plan, Proceso`, c: `Personas, Planeta, Producción, Precio`, d: `Prioridad, Planificación, Presupuesto, Plaza`, correct: `Producto, Precio, Plaza, Promoción` }),
    caseStudy(`Diferenciación de Producto`, 1, {
        context: `Una nueva cafetería ofrece café de especialidad y ambiente tranquilo frente a un Starbucks.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿En qué elemento del Marketing Mix se está diferenciando?`,
        choices: [`Producto`, `Precio`, `Plaza`, `Promoción`],
        answer: `Producto`
      }),
    caseStudy(`Segmentación de Mercado`, 1, {
        context: `Una marca de autos de lujo enfoca su publicidad en revistas de negocios y torneos de golf.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estrategia fundamental está aplicando la marca?`,
        choices: [`Marketing de Masas`, `Segmentación de Mercado`, `Marketing Viral`, `Promoción de Ventas`],
        answer: `Segmentación de Mercado`
      }),
    caseStudy(`Valor Percibido por el Cliente`, 1, {
        context: `Un consumidor paga $1000 por un smartphone de marca, aunque uno similar cuesta $600.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué concepto explica mejor esta decisión?`,
        choices: [`Costo de Producción`, `Valor Percibido`, `Análisis de Competencia`, `Elasticidad de la Demanda`],
        answer: `Valor Percibido`
      }),
    caseStudy(`Canal de Distribución (Plaza)`, 1, {
        context: `Una empresa de cosméticos vende por web, en tiendas por departamento y por catálogo.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué elemento del Marketing Mix describe esta estrategia?`,
        choices: [`Producto`, `Precio`, `Plaza (Distribución)`, `Promoción`],
        answer: `Plaza (Distribución)`
      }),
    mcq(`Análisis FODA`, 2, { question: `En un análisis FODA, ¿qué representan las Oportunidades y Amenazas?`, context: `Es una herramienta de planificación estratégica que analiza factores internos y externos.`, a: `Factores internos que la empresa puede controlar`, b: `Factores externos que la empresa no puede controlar`, c: `Factores positivos (Fortalezas y Oportunidades)`, d: `Factores negativos (Debilidades y Amenazas)`, correct: `Factores externos que la empresa no puede controlar` }),
    caseStudy(`Branding y Posicionamiento`, 2, {
        context: `Una marca de bebidas energéticas asocia su imagen con deportes extremos y atletas.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué está construyendo la marca en la mente del consumidor?`,
        choices: [`Una estrategia de bajo costo`, `Un posicionamiento de marca claro`, `Un canal de distribución masivo`, `Una promoción de ventas`],
        answer: `Un posicionamiento de marca claro`
      }),
    caseStudy(`Marketing Digital: SEO`, 2, {
        context: `Una tienda de flores online trabaja para aparecer en Google al buscar 'enviar rosas a domicilio'.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué técnica de marketing digital está utilizando?`,
        choices: [`Marketing de Afiliados`, `Publicidad en Redes Sociales (SMM)`, `Optimización para Motores de Búsqueda (SEO)`, `Email Marketing`],
        answer: `Optimización para Motores de Búsqueda (SEO)`
      }),
    caseStudy(`Ciclo de Vida del Producto`, 2, {
        context: `Las ventas de un smartphone disminuyen y planean lanzar una nueva versión.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿En qué etapa del ciclo de vida está el producto?`,
        choices: [`Introducción`, `Crecimiento`, `Madurez`, `Declive`],
        answer: `Declive`
      }),
    caseStudy(`Fijación de Precios Psicológicos`, 2, {
        context: `Un producto cuesta $9.99 en lugar de $10.00.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estrategia de precios se aplica?`,
        choices: [`Precio de penetración`, `Precio de prestigio`, `Precio psicológico`, `Precio basado en el costo`],
        answer: `Precio psicológico`
      }),
    caseStudy(`Investigación de Mercados`, 2, {
        context: `Antes de lanzar un refresco, hacen encuestas y focus groups.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué proceso crucial están llevando a cabo?`,
        choices: [`Promoción de ventas`, `Relaciones públicas`, `Investigación de mercados`, `Publicidad`],
        answer: `Investigación de mercados`
      }),
    interactiveOrdering(`Embudo de Ventas (AIDA)`, 3, [ { id: "n1", label: "Atención", icon: "FaBolt" }, { id: "n2", label: "Interés", icon: "FaBolt" }, { id: "n3", label: "Deseo", icon: "FaBolt" }, { id: "n4", label: "Acción", icon: "FaBolt" } ], `Ordena las fases del modelo AIDA.`, ["n1","n2","n3","n4"], ``),
    mcq(`Tipos de Mercado`, 3, { question: `¿Cómo se denomina el mercado de empresas que compran para producir?`, context: `Clasificación de mercados según tipo de comprador.`, a: `B2C`, b: `Revendedores`, c: `B2B`, d: `Gubernamental`, correct: `Mercado industrial (B2B)` }),
    caseStudy(`Marketing de Contenidos`, 3, {
        context: `Una empresa publica blogs y videos tutoriales de finanzas.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estrategia de inbound marketing aplica?`,
        choices: [`Publicidad pagada`, `Marketing de contenidos`, `Relaciones públicas`, `Venta directa`],
        answer: `Marketing de contenidos`
      }),
    caseStudy(`Elasticidad del Precio`, 3, {
        context: `Panadería sube precio y caen ventas, hospital sube cirugía y no cambia la demanda.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `El pan tiene demanda ____, la cirugía ____.`,
        choices: [`Elástica/Inelástica`, `Inelástica/Elástica`, `Perfecta/Imperfecta`, `Unitaria/Nula`],
        answer: `Elástica / Inelástica`
      }),
    caseStudy(`Comunicación Integrada de Marketing`, 3, {
        context: `Campaña incluye TV, Instagram, vallas y evento con influencers.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué enfoque estratégico se aplica?`,
        choices: [`Guerrilla`, `Comunicación Integrada de Marketing`, `Venta Personal`, `Promoción �anica`],
        answer: `Comunicación Integrada de Marketing`
      }),
    caseStudy(`Propuesta �anica de Venta (PUV)`, 3, {
        context: `Domino's Pizza: 'Pizza caliente en 30 minutos o gratis'.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué concepto de marketing define este eslogan?`,
        choices: [`Análisis competencia`, `Propuesta �anica de Venta`, `Segmentación demográfica`, `Estrategia precios bajos`],
        answer: `Propuesta �anica de Venta`
      }),
    mcq(`CRM`, 4, { question: `¿Cuál es el objetivo de un CRM?`, context: `Plataformas para gestionar interacciones con clientes.`, a: `Reducir costos`, b: `Automatizar contabilidad`, c: `Gestionar y analizar clientes`, d: `Diseñar productos`, correct: `Gestionar y analizar las relaciones con los clientes para mejorar la retención` }),
    caseStudy(`Marketing de Influencers`, 4, {
        context: `Una marca de ropa paga a un atleta para promocionar en redes.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué táctica se aplica?`,
        choices: [`Publicidad tradicional`, `Relaciones públicas`, `Venta personal`, `Marketing de influencers`],
        answer: `Marketing de influencers`
      }),
    caseStudy(`Estrategia de Precios: Descremado`, 4, {
        context: `Apple lanza iPhone caro y baja precio con el tiempo.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estrategia aplica?`,
        choices: [`Penetración`, `Descremado`, `Competitivo`, `Paquete`],
        answer: `Precio de descremado (skimming)`
      }),
    caseStudy(`Benchmarking`, 4, {
        context: `Hoteles comparan procesos con competidor exitoso.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué práctica de gestión estratégica realizan?`,
        choices: [`Análisis FODA`, `Benchmarking`, `Outsourcing`, `Diversificación`],
        answer: `Benchmarking`
      }),
    caseStudy(`Marketing Verde`, 4, {
        context: `Empresa reformula productos biodegradables con empaques reciclados.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué tipo de marketing aplica?`,
        choices: [`Marketing Social`, `Marketing Verde`, `Marketing Directo`, `Marketing de Afiliados`],
        answer: `Marketing Verde`
      }),
    caseStudy(`Customer Journey Map`, 4, {
        context: `Aerolínea crea diagrama de puntos de contacto cliente.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué herramienta utilizan?`,
        choices: [`Organigrama`, `Flujo de caja`, `Customer Journey Map`, `Balance general`],
        answer: `Customer Journey Map`
      }),
    interactiveOrdering(`Jerarquía de Necesidades de Maslow`, 5, [ { id: "n1", label: "Fisiológicas", icon: "FaBolt" }, { id: "n2", label: "Seguridad", icon: "FaBolt" }, { id: "n3", label: "Sociales", icon: "FaBolt" }, { id: "n4", label: "Estima", icon: "FaBolt" }, { id: "n5", label: "Autorrealización", icon: "FaBolt" } ], `Ordena la pirámide de Maslow de base a cima.`, ["n1","n2","n3","n4","n5"], ``),
    mcq(`KPI`, 5, { question: `¿Cuál es un KPI típico de engagement?`, context: `Los KPIs son métricas clave para medir objetivos.`, a: `Número empleados`, b: `Costo software`, c: `CTR anuncio`, d: `Ubicación oficinas`, correct: `Tasa de clics (CTR) en un anuncio` }),
    caseStudy(`Marketing de Guerrilla`, 5, {
        context: `Agencia coloca tablas de surf mordidas para promocionar película.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué táctica se usó?`,
        choices: [`Guerrilla`, `TV`, `Email Marketing`, `Venta catálogo`],
        answer: `Marketing de Guerrilla`
      }),
    caseStudy(`Marca Blanca`, 5, {
        context: `Supermercado vende productos con su marca propia.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Cómo se llama este tipo de marca?`,
        choices: [`Fabricante`, `Blanca`, `Co-branding`, `Licencia`],
        answer: `Marca blanca`
      }),
    caseStudy(`ROI`, 5, {
        context: `Invierten $1000 en anuncios, generan $5000.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Cuál es el ROI?`,
        choices: [`400%`, `500%`, `100%`, `40%`],
        answer: `4`
      }),
    caseStudy(`Neuromarketing`, 5, {
        context: `Estudio eye-tracking mide atención al empaque.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué disciplina aplican?`,
        choices: [`Contabilidad`, `Logística`, `Neuromarketing`, `RRHH`],
        answer: `Neuromarketing`
      }),
    mcq(`Logística Inversa`, 6, { question: `¿Qué describe la logística inversa?`, context: `Parte de la cadena de suministro moderna.`, a: `Materias primas al fabricante`, b: `Devolución productos al origen`, c: `Distribución productos terminados`, d: `Publicidad en medios`, correct: `El proceso de gestionar la devolución de productos desde el consumidor a la empresa` }),
    caseStudy(`Upselling y Cross-selling`, 6, {
        context: `Cajero sugiere agrandar combo y añadir postre.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `Estas tácticas son respectivamente:`,
        choices: [`Upselling y Cross-selling`, `Cross-selling y Upselling`, `Ambas Upselling`, `Ambas Cross-selling`],
        answer: `Upselling y Cross-selling`
      }),
    caseStudy(`Marketing de Nicho`, 6, {
        context: `Empresa vende solo ropa para perros galgo.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estrategia de mercado aplica?`,
        choices: [`Masas`, `Nicho`, `Indiferenciado`, `Global`],
        answer: `Marketing de nicho`
      }),
    caseStudy(`Valor de Vida del Cliente`, 6, {
        context: `Cliente gasta $30/mes por 3 años.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué métrica calculan?`,
        choices: [`CPA`, `Tasa Rebote`, `CLV`, `Share of Voice`],
        answer: `Valor de Vida del Cliente (CLV)`
      }),
    caseStudy(`Prueba Social`, 6, {
        context: `E-commerce muestra '5,000 personas compraron este mes' y testimonios.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué principio psicológico usan?`,
        choices: [`Escasez`, `Autoridad`, `Prueba Social`, `Simpatía`],
        answer: `Prueba Social`
      }),
    caseStudy(`Co-branding`, 6, {
        context: `Nike y Apple crean Nike+ iPod.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué tipo de alianza es?`,
        choices: [`Blanca`, `Licencia`, `Co-branding`, `Franquicia`],
        answer: `Co-branding`
      }),
  ],
  "AED01": [
    interactiveElimination(`Proceso de Toma de Decisiones`, 1, [ { id: "rec", label: "Reconocimiento del problema", icon: "FaBolt" }, { id: "gen", label: "Generación de alternativas", icon: "FaBolt" }, { id: "eva", label: "Evaluación", icon: "FaBolt" }, { id: "sel", label: "Selección", icon: "FaBolt" } ], "rec", `Elimina todas las opciones incorrectas y deja la correcta.`, `¿Cuál es la primera etapa?`),
    mcq(`Administración Estratégica`, 1, { question: `¿Qué herramienta se utiliza principalmente para analizar el entorno interno y externo de la organización?`, context: `Herramientas de planeación.`, a: `Benchmarking`, b: `FODA`, c: `Balanced Scorecard`, d: `Kaizen`, correct: `FODA` }),
    caseStudy(`Planeación Estratégica`, 1, {
        context: `Una empresa define metas a 5 años, como expandirse a tres nuevos países.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué nivel de planeación representa?`,
        choices: [`Planeación estratégica`, `Planeación táctica`, `Planeación operativa`],
        answer: `Planeación estratégica`
      }),
    caseStudy(`Motivación Laboral`, 1, {
        context: `Una empresa implementa reconocimientos públicos y bonos económicos por desempeño.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué teoría de motivación está aplicando?`,
        choices: [`Teoría de incentivos`, `Teoría de necesidades`, `Teoría de motivación-higiene`],
        answer: `Teoría de incentivos`
      }),
    caseStudy(`Dirección`, 1, {
        context: `Un gerente coordina esfuerzos, resuelve conflictos y motiva hacia objetivos comunes.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué función administrativa refleja?`,
        choices: [`Planeación`, `Organización`, `Dirección`, `Control`],
        answer: `Dirección`
      }),
    caseStudy(`Control Administrativo`, 1, {
        context: `Al final del trimestre, la empresa compara resultados con metas y ajusta estrategias.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué función administrativa aplica?`,
        choices: [`Planeación`, `Organización`, `Dirección`, `Control`],
        answer: `Control`
      }),
    mcq(`Escuelas de la Administración`, 2, { question: `¿Qué enfoque de la administración se centra en la motivación y las relaciones humanas dentro de la empresa?`, context: `Herramientas de teoría administrativa.`, a: `Escuela Clásica`, b: `Escuela de Relaciones Humanas`, c: `Escuela Cuantitativa`, d: `Escuela Sistémica`, correct: `Escuela de Relaciones Humanas` }),
    caseStudy(`Cultura Organizacional`, 2, {
        context: `Una empresa multinacional fomenta valores como la innovación, el trabajo en equipo y la diversidad.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué elemento clave está fortaleciendo la empresa?`,
        choices: [`Cultura Organizacional`],
        answer: `Cultura Organizacional`
      }),
    caseStudy(`Teoría X y Y (McGregor)`, 2, {
        context: `Un gerente cree que los empleados son responsables y disfrutan asumir retos, por lo que les da autonomía.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué teoría de McGregor representa este enfoque?`,
        choices: [`Teoría X`, `Teoría Y`],
        answer: `Teoría Y`
      }),
    caseStudy(`Liderazgo Transformacional`, 2, {
        context: `El director inspira con una visión clara y motiva a alcanzar resultados extraordinarios.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estilo de liderazgo aplica?`,
        choices: [`Transformacional`, `Transaccional`, `Autocrático`, `Democrático`],
        answer: `Transformacional`
      }),
    caseStudy(`Comunicación Organizacional`, 2, {
        context: `Un equipo de ventas usa canales digitales para dar retroalimentación rápida a producción.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué tipo de comunicación interna se ejemplifica?`,
        choices: [`Vertical`, `Horizontal`, `Diagonal`],
        answer: `Comunicación horizontal`
      }),
    caseStudy(`Gestión del Cambio`, 2, {
        context: `Una compañía cambia su software de gestión e implementa capacitaciones para adaptarse.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué proceso de administración está aplicando?`,
        choices: [`Gestión del cambio`],
        answer: `Gestión del cambio`
      }),
  ],
  "AED02": [
    interactiveFillBlanks(`Estados Financieros Básicos`, 1, `"El ___BLANK___ muestra los ingresos y gastos el ___BLANK___ presenta activos, pasivos"`, [ { id: "er", label: "Estado de Resultados" }, { id: "bg", label: "Balance General" }, { id: "fe", label: "Flujo de Efectivo" }, { id: "cc", label: "Costos de Conversión" } ], ["er","bg"], `"El __BLANK__ muestra los ingresos y gastos el __BLANK__ presenta activos, pasivos"`),
    mcq(`Escuelas de la Administración`, 1, { question: `¿Qué enfoque de la administración se centra en la motivación y las relaciones humanas dentro de la empresa?`, context: `Herramientas de teoría administrativa.`, a: `Escuela Clásica`, b: `Escuela de Relaciones Humanas`, c: `Escuela Cuantitativa`, d: `Escuela Sistémica`, correct: `Escuela de Relaciones Humanas` }),
    caseStudy(`Cultura Organizacional`, 1, {
        context: `Una empresa multinacional fomenta valores como la innovación, el trabajo en equipo y la diversidad.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué elemento clave está fortaleciendo la empresa?`,
        choices: [`Cultura Organizacional`],
        answer: `Cultura Organizacional`
      }),
    caseStudy(`Teoría X y Y (McGregor)`, 1, {
        context: `Un gerente cree que los empleados son responsables y disfrutan asumir retos, por lo que les da autonomía.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué teoría de McGregor representa este enfoque?`,
        choices: [`Teoría X`, `Teoría Y`],
        answer: `Teoría Y`
      }),
    caseStudy(`Liderazgo Transformacional`, 1, {
        context: `El director inspira con una visión clara y motiva a alcanzar resultados extraordinarios.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué estilo de liderazgo aplica?`,
        choices: [`Transformacional`, `Transaccional`, `Autocrático`, `Democrático`],
        answer: `Transformacional`
      }),
    caseStudy(`Gestión del Cambio`, 1, {
        context: `Una compañía cambia su software de gestión e implementa capacitaciones para adaptarse.`,
        contextExtended: `Los dragones, criaturas míticas que han cautivado la imaginación humana a lo largo de los siglos, aparecen en casi todas las culturas del mundo. Desde el temible y avaricioso dragón de la mitología europea que custodia un tesoro en su cueva, hasta el sabio y benévolo dragón oriental que controla las lluvias y los ríos, estas bestias escamosas representan fuerzas primordiales de la naturaleza y de la psique humana. Su presencia en cuentos y leyendas nos recuerda la dualidad de la vida: la destrucción y la creación, el caos y la sabiduría, y el eterno poder de la fantasía.`,
        question: `¿Qué proceso de administración está aplicando?`,
        choices: [`Gestión del cambio`],
        answer: `Gestión del cambio`
      }),
  ],
};
