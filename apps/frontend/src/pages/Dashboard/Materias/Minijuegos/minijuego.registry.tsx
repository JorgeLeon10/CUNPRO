// src/pages/Dashboard/Materias/Minijuegos/minijuego.registry.tsx

import JuegoDeMemoria from './Templates/juegomemoria'; 
import SopaDeLetras from './Templates/Sopadeletras';
import FlappyCun from './Templates/Flappycun';
import CaveFlyer from "./Templates/CaveFlyer";


// ---- Catálogo (id → componente) ----
export const MINIJUEGO_REGISTRY = {
  'juego-memoria': JuegoDeMemoria,
  'sopa-letras': SopaDeLetras,
  'flappy-cun': FlappyCun,
  'cave-flyer': CaveFlyer,
} as const;

// IDs válidos (derivados)
export type TipoMinijuego = keyof typeof MINIJUEGO_REGISTRY;

// Lista (siempre en sync)
export const TODOS_LOS_MINIJUEGOS = Object.keys(MINIJUEGO_REGISTRY) as TipoMinijuego[];

