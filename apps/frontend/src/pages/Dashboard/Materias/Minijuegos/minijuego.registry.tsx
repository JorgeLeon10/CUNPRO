// src/pages/Dashboard/Materias/Minijuegos/minijuego.registry.tsx
import FlappyCun from './Templates/Flappycun';
import CaveFlyer from "./Templates/CaveFlyer";
import Towerstack from "./Templates/Towerstack";
import TwoLaneRunner from "./Templates/TwoLaneRunner";

// ---- Catálogo (id → componente) ----
export const MINIJUEGO_REGISTRY = {
  'Flappycun': FlappyCun,
  'CaveFlyer': CaveFlyer,
  'Towerstack': Towerstack,
  'TwoLaneRunner': TwoLaneRunner,
} as const;

// IDs válidos (derivados)
export type TipoMinijuego = keyof typeof MINIJUEGO_REGISTRY;

// Lista (siempre en sync)
export const TODOS_LOS_MINIJUEGOS = Object.keys(MINIJUEGO_REGISTRY) as TipoMinijuego[];




