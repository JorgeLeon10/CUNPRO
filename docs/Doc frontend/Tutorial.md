🧭 Lógica del tutorial interactivo paso a paso
📌 Descripción general
El componente Tutorialintro,Tutorialpreg2,Tutorialpreg3 incluye un sistema de tutorial interactivo por pasos, en el cual un personaje guía al usuario a través de los elementos clave de la pantalla. Cada paso se acompaña de:

Un mensaje flotante con el personaje.

Un fondo oscuro que bloquea la interacción.

Un área resaltada (como la barra de tiempo, el contexto, etc.).

Un botón "Continuar" para avanzar paso a paso.

Este sistema mejora la experiencia de usuario al introducirlo progresivamente a cada parte de la interfaz.

⚙️ ¿Cómo funciona?
El sistema de tutorial funciona con los siguientes elementos clave:

1. Estado de paso actual del tutorial

const [tutorialStep, setTutorialStep] = useState(0);
Controla el paso actual del tutorial que se está mostrando.

2. Array de pasos tutorialSteps
Cada paso contiene:

text: El mensaje del personaje guía.

highlightId: El id del elemento HTML que debe resaltarse.

offset: Ajustes opcionales de posición para desktop y móvil.

const tutorialSteps = [
  {
    id: 0,
    text: '¡Hola! Vamos a revisar esta pregunta paso a paso.',
    highlightId: null,
    offset: { desktop: { top: 200, left: 800 }, mobile: { top: 150, left: 50 } },
  },
  ...
];
3. Detección de posición del paso actual
La función getStepPosition() se encarga de posicionar el cuadro del personaje de forma dinámica:

const getStepPosition = () => {
  const step = tutorialSteps[tutorialStep];
  const highlightEl = document.getElementById(step.highlightId ?? '');
  const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

  if (!highlightEl) {
    return { top: offset?.top ?? 100, left: offset?.left ?? 100 };
  }

  const rect = highlightEl.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY + (offset?.top ?? -180),
    left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
  };
};
4. Resaltado visual del elemento activo
Cada paso puede tener un área que se resalta visualmente usando un div animado con Framer Motion, colocado encima de ese elemento:

<motion.div
  style={{
    top: (document.getElementById(highlightId)?.offsetTop ?? 0) - 12,
    left: (document.getElementById(highlightId)?.offsetLeft ?? 0) - 12,
    width: (document.getElementById(highlightId)?.offsetWidth ?? 0) + 24,
    height: (document.getElementById(highlightId)?.offsetHeight ?? 0) + 24,
  }}
  className="rounded-xl border-[3px] border-[#00ff15] shadow animate-pulse"
/>
5. Cuadro del personaje flotante
El mensaje del personaje (con imagen y texto) aparece sobre la interfaz, usando la posición calculada por getStepPosition():

<motion.div
  style={{
    position: 'absolute',
    ...getStepPosition(),
    maxWidth: '320px',
    zIndex: 50,
  }}
  className="bg-white text-black p-6 rounded-xl shadow-lg text-center"
>
  <img src={KUN} alt="Guía" className="w-20 mx-auto mb-4" />
  <p>{currentStep.text}</p>
  <button onClick={() => setTutorialStep(tutorialStep + 1)}>Continuar</button>
</motion.div>
6. Bloqueo de la interfaz durante el tutorial
Cuando el tutorial está activo (tutorialStep < tutorialSteps.length), se aplica una capa de fondo oscurecido y se deshabilita la interacción con el resto de la pantalla:

{tutorialStep < tutorialSteps.length && (
  <div className="fixed inset-0 bg-[#00000021] z-40" />
)}
Además, se usa pointer-events-none en el contenedor general para evitar clics hasta que el tutorial termine:

<div className={tutorialStep < tutorialSteps.length ? 'pointer-events-none' : ''}>
✅ Consideraciones adicionales
El sistema es completamente reutilizable: solo se deben cambiar los valores de tutorialSteps.

Se adapta automáticamente a pantallas móviles o escritorio usando window.innerWidth y actualizando isMobile.

El tutorial guía al usuario por los elementos con id definidos como: barra-tiempo, contexto, pregunta, opciones, etc.

El componente es altamente visual, con transiciones suaves gracias a framer-motion.

✍️ Ejemplo de paso con mensaje útil

{
  id: 2,
  text: "Aquí tienes el contexto de la situación económica. Oprime el botón Leer más si quieres ampliar la información.",
  highlightId: 'contexto',
  offset: { desktop: { top: 300, left: 0 }, mobile: { top: -100, left: 0 } },
}