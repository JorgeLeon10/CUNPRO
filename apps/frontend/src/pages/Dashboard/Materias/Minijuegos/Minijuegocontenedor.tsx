// Importa React y los hooks necesarios.
// `useEffect` para efectos secundarios (temporizador).
// `useMemo` para memorizar valores (configuración del minijuego).
// `useState` para el estado local (vidas, tiempo, juego activo).
// `useCallback` para memorizar funciones (evita re-creaciones innecesarias).
// `useRef` para referenciar valores que persisten a través de los renders (estado de finalización).
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
// Importa el registro de minijuegos y su tipo (`TipoMinijuego`).
import { MINIJUEGO_REGISTRY, type TipoMinijuego } from "./minijuego.registry";
// Importa los íconos de corazón y reloj para el HUD.
import { FiHeart, FiClock } from "react-icons/fi";

// Define las propiedades comunes que todos los componentes de minijuego deben aceptar.
export type MinijuegoCommonProps = {
  // Función para notificar al contenedor que se perdió una vida.
  onLoseLife?: () => void;
  // Función para notificar al contenedor que el juego ha terminado.
  onTerminar: (hasWon: boolean) => void;
};

// Define el tipo de datos para la configuración resuelta de un minijuego.
type ResolvedMeta = {
  // El componente real del minijuego. Puede ser `null` si no se encuentra.
  Comp: React.ComponentType<MinijuegoCommonProps> | null;
  // Número inicial de vidas.
  lives: number;
  // Tiempo inicial en segundos.
  time: number;
  // Título del minijuego.
  title: string;
};

// Define las propiedades (`props`) que el componente `MinijuegoContenedor` acepta.
type Props = {
  // El ID del minijuego a cargar, basado en el tipo `TipoMinijuego` del registro.
  minijuegoId: TipoMinijuego;
  // Función que se llama cuando el juego termina.
  onJuegoTerminado: (hasWon: boolean) => void;
  // Prop opcional para mostrar u ocultar el temporizador del juego en el HUD.
  showGameTimer?: boolean;
  // Slot para inyectar contenido adicional en la parte derecha del header.
  headerRight?: React.ReactNode;
};

/**
 * Resuelve y normaliza la meta-información de un minijuego a partir de su ID.
 * Si no encuentra el minijuego, retorna valores por defecto.
 * @param id El ID del minijuego.
 * @returns Un objeto con el componente, vidas, tiempo y título.
 */
function resolveFromRegistry(id: TipoMinijuego): ResolvedMeta {
  // Busca la configuración del minijuego en el registro.
  const meta = MINIJUEGO_REGISTRY[id];
  // Si no se encuentra el minijuego o su componente, retorna un objeto con valores por defecto.
  if (!meta || !meta.component) {
    return { Comp: null, lives: 3, time: 120, title: "No encontrado" };
  }
  // Retorna la configuración encontrada, usando valores por defecto si no están definidos.
  return {
    Comp: meta.component as React.ComponentType<MinijuegoCommonProps>,
    lives: meta.defaultLives ?? 3,
    time: meta.defaultTime ?? 120,
    title: meta.title ?? id,
  };
}

/**
 * Formatea un número de segundos en un formato de "MM:SS".
 * @param s El número de segundos.
 * @returns El tiempo formateado como una cadena de texto.
 */
const formatTime = (s: number) => {
  const total = Math.max(0, Math.floor(s));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
};

// Define el componente principal `MinijuegoContenedor`.
const MinijuegoContenedor: React.FC<Props> = ({
  minijuegoId,
  onJuegoTerminado,
  showGameTimer = true,
  headerRight,
}) => {
  // Memoriza la configuración del minijuego. Solo se recalcula si `minijuegoId` cambia.
  const resolved = useMemo(
    () => resolveFromRegistry(minijuegoId),
    [minijuegoId],
  );
  // Asigna el componente a una variable para su uso posterior.
  const JuegoComponente = resolved.Comp;

  // Hooks para gestionar el estado de las vidas, el tiempo y si el juego está activo.
  const [vidas, setVidas] = useState(resolved.lives);
  const [tiempo, setTiempo] = useState(resolved.time);
  const [juegoActivo, setJuegoActivo] = useState(true);

  // Referencias para evitar problemas de "doble finalización" y para el temporizador.
  // `useRef` es ideal para valores que persisten entre renders sin causar re-renderizados.
  const finishedRef = useRef(false);
  const intervalRef = useRef<number | null>(null);

  // `useCallback` memoriza la función de finalización para evitar que se re-cree en cada render.
  const finishOnce = useCallback(
    (won: boolean) => {
      // Si el juego ya ha finalizado, no hace nada.
      if (finishedRef.current) return;
      // Marca el juego como finalizado.
      finishedRef.current = true;
      // Actualiza el estado del juego y llama a la función de finalización del padre.
      setJuegoActivo(false);
      onJuegoTerminado(won);
    },
    [onJuegoTerminado], // La función solo se re-crea si `onJuegoTerminado` cambia.
  );

  // `useEffect` para reiniciar el estado del contenedor si el minijuego cambia.
  useEffect(() => {
    setVidas(resolved.lives);
    setTiempo(resolved.time);
    setJuegoActivo(true);
    finishedRef.current = false;
    // Limpia cualquier temporizador existente.
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [resolved.lives, resolved.time, minijuegoId]); // Dependencias para re-ejecutar el efecto.

  // `useCallback` para la función que maneja la pérdida de una vida.
  const handleLoseLife = useCallback(() => {
    if (!juegoActivo || finishedRef.current) return;
    setVidas((v) => {
      const next = Math.max(0, v - 1);
      // Si las vidas llegan a cero, finaliza el juego con derrota.
      if (next <= 0) finishOnce(false);
      return next;
    });
  }, [juegoActivo, finishOnce]); // Dependencias para memorizar la función.

  // `useEffect` para el temporizador del juego.
  useEffect(() => {
    // Si el juego no está activo o ya finalizó, no inicia el temporizador.
    if (!juegoActivo || finishedRef.current) return;

    // Inicia un intervalo que se ejecuta cada segundo.
    intervalRef.current = window.setInterval(() => {
      setTiempo((t) => {
        // Si el tiempo llega a 1 o menos, finaliza el juego con victoria.
        if (t <= 1) {
          window.clearInterval(intervalRef.current!);
          intervalRef.current = null;
          finishOnce(true); // victoria por tiempo
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Función de limpieza que se ejecuta al desmontar el componente o antes de re-ejecutar el efecto.
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [juegoActivo, finishOnce]); // Dependencias para re-ejecutar el efecto.

  // Muestra un mensaje de error si el componente del minijuego no se encuentra.
  if (!JuegoComponente) {
    return (
      <div className="text-center text-red-300">
        Error: Minijuego no encontrado.
      </div>
    );
  }

  // Retorna el JSX para la interfaz del contenedor.
  return (
    <div className="w-full">
      {/* Header del juego */}
      <div className="mx-auto max-w-5xl w-full mb-4">
        <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          {/* Título */}
          <div className="text-white/90 font-semibold">
            <span className="text-cyan-300">{resolved.title}</span>
          </div>

          <div className="flex-1" />

          {/* Vidas y tiempo */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2" title="Vidas restantes">
              <FiHeart className="text-rose-400" />
              <span className="font-mono text-white text-lg">{vidas}</span>
            </div>

            {showGameTimer && (
              <>
                <div className="h-4 w-px bg-white/15" />
                <div
                  className="flex items-center gap-2"
                  title="Tiempo restante"
                >
                  <FiClock className="text-cyan-300" />
                  <span className="font-mono text-white text-lg">
                    {formatTime(tiempo)}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Slot para contenido adicional, como el contador de descanso. */}
          {headerRight && <div className="ml-4 shrink-0">{headerRight}</div>}
        </div>
      </div>

      {/* Contenedor principal del juego */}
      <div className="mx-auto max-w-5xl w-full rounded-2xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-sm">
        {/* Renderizado condicional del componente del minijuego */}
        {juegoActivo && !finishedRef.current ? (
          <JuegoComponente
            onLoseLife={handleLoseLife}
            onTerminar={(won) => finishOnce(won)}
          />
        ) : (
          // Mensaje de juego terminado si las condiciones se cumplen
          <div className="flex flex-col items-center justify-center h-[400px]">
            <h2 className="text-4xl font-bold text-red-400">
              ¡Juego Terminado!
            </h2>
            <p className="mt-4 text-white/80">
              Vidas agotadas o tiempo finalizado.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MinijuegoContenedor;
