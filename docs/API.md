# 🔌 API de CUN-PRO

Este documento define **cómo funcionará el backend** de CUN-PRO, qué tecnologías vamos a usar, cómo se organizará el código y qué endpoints iniciales tendrá la API.

---

## 🚀 1. Objetivo de la API

La API de **CUN-PRO** será el **cerebro** del sistema:
- Gestionará la **información académica** (programas, materias, preguntas, resultados).
- Autenticará a los usuarios con **correos institucionales** de la CUN.
- Servirá como puente entre el **frontend interactivo** (React) y la **base de datos** (PostgreSQL).

---

## 🏗️ 2. Tecnologías

- **NestJS** → Framework backend modular, escalable y fácil de mantener.
- **PostgreSQL** → Base de datos relacional, perfecta para manejar programas y materias.
- **Prisma ORM** → Herramienta para manejar la BD con modelos claros y migraciones fáciles.
- **JWT (JSON Web Token)** → Para autenticación segura.
- **Docker (opcional)** → Para levantar PostgreSQL localmente sin complicaciones.

---

## 📂 3. Estructura del backend

Dentro de `apps/backend/` usaremos la estructura típica de NestJS:

