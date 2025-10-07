// src/pages/Dashboard/Materias/Minijuegos/minijuego.registry.tsx
import React from "react";
import Flappycun from "./Templates/Flappycun";
import CaveFlyer from "./Templates/CaveFlyer";
import Towerstack from "./Templates/Towerstack";
import TwoLaneRunner from "./Templates/TwoLaneRunner";

// Props comunes que cada minijuego debería aceptar
export type MinijuegoCommonProps = {
  onLoseLife?: () => void;
  onTerminar: (hasWon: boolean, payload?: { score?: number }) => void; // 👈 igual que en el contenedor
  onGameStart?: () => void;
};

export type MinijuegoMeta = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  defaultLives?: number;
  defaultTime?: number;
  title?: string;
};

/**
 * 🔑 Usa IDS en minúsculas y estables.
 * Estos ids son los que se guardan/leen en backend.
 */
export const MINIJUEGO_REGISTRY = {
  flappycun: {
    component: Flappycun,
    defaultLives: 3,
    defaultTime: 120,
    title: "Flappy Cun",
  },
  caveflyer: {
    component: CaveFlyer,
    defaultLives: 3,
    defaultTime: 150,
    title: "Cave Flyer",
  },
  towerstack: {
    component: Towerstack,
    defaultLives: 3,
    defaultTime: 120,
    title: "Tower Stack",
  },
  twolanerunner: {
    component: TwoLaneRunner,
    defaultLives: 3,
    defaultTime: 180,
    title: "Two Lane Runner",
  },
} satisfies Record<string, MinijuegoMeta>;

export type TipoMinijuego = keyof typeof MINIJUEGO_REGISTRY;

// Array mutable por si quieres sortear
export const TODOS_LOS_MINIJUEGOS: TipoMinijuego[] = Object.keys(
  MINIJUEGO_REGISTRY
) as TipoMinijuego[];

/** Normaliza cualquier cadena a un id válido del registro (o null si no existe) */
export function normalizeMinijuegoId(id: string): TipoMinijuego | null {
  const k = id.toLowerCase();
  return (k in MINIJUEGO_REGISTRY ? (k as TipoMinijuego) : null);
}
