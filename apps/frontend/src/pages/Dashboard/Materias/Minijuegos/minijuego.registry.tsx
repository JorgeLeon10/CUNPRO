// src/pages/Dashboard/Materias/Minijuegos/minijuego.registry.tsx
import React from "react";
import FlappyKun from "./Templates/Flappycun";
import CaveFlyer from "./Templates/CaveFlyer";
import TowerStack from "./Templates/Towerstack";
import TwoLaneRunner from "./Templates/TwoLaneRunner";

// Props comunes de los minijuegos
export type MinijuegoCommonProps = {
  onLoseLife?: () => void;
  onTerminar: (hasWon: boolean) => void;
};

export type MinijuegoMeta = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  defaultLives?: number;
  defaultTime?: number;
  title?: string;
};

// 👇 importante: usa `satisfies` para tipar, sin congelar a readonly
export const MINIJUEGO_REGISTRY = {
  Flappycun: {
    component: FlappyKun,
    defaultLives: 3,
    defaultTime: 120,
    title: "Flappy Cun",
  },
  CaveFlyer: {
    component: CaveFlyer,
    defaultLives: 4,
    defaultTime: 150,
    title: "Cave Flyer",
  },
  Towerstack: {
    component: TowerStack,
    defaultLives: 3,
    defaultTime: 120,
    title: "Tower Stack",
  },
  TwoLaneRunner: {
    component: TwoLaneRunner,
    defaultLives: 5,
    defaultTime: 180,
    title: "Two Lane Runner",
  },
} satisfies Record<string, MinijuegoMeta>;

export type TipoMinijuego = keyof typeof MINIJUEGO_REGISTRY;

// 👇 exporta un **array mutable** del tipo correcto
export const TODOS_LOS_MINIJUEGOS: TipoMinijuego[] = Object.keys(
  MINIJUEGO_REGISTRY,
) as TipoMinijuego[];
