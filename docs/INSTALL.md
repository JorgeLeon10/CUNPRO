Guía de instalación de CUN-PRO

Este documento explica cómo instalar el proyecto **CUN-PRO** desde cero, incluyendo los frameworks y herramientas que vamos a usar.

---

## 🚀 Requisitos previos

Antes de clonar el repositorio, asegúrate de tener instaladas estas herramientas en tu computador:

- [Node.js](https://nodejs.org/) (versión 20 o superior)
- [PNPM](https://pnpm.io/) (administrador de paquetes recomendado)
- [Git](https://git-scm.com/) (para clonar el proyecto)
- Visual Studio Code (o tu editor favorito)

> 📌 **Opcional pero recomendado:**  
> - **Docker** (para levantar la base de datos PostgreSQL fácilmente)
> - **Postman** (para probar la API)

---

## 📂 1. Clonar el repositorio

```bash
git clone https://github.com/DesarrolloFabrica/CUN-PRO.git
cd CUN-PRO
2. Elegir la rama correcta
Trabajaremos en la rama de desarrollo:
git checkout dev
Instalar dependencias
Vamos a usar PNPM Workspaces para manejar el proyecto como monorepo.
pnpm install
Estructura del proyecto
La estructura básica será:
CUN-PRO/
 ├── apps/
 │   ├── frontend/   → React + Vite (interfaz estilo Duolingo)
 │   └── backend/    → NestJS (API con PostgreSQL)
 ├── packages/
 │   ├── ui/         → componentes compartidos (botones, inputs, cards)
 │   └── utils/      → funciones y hooks compartidos
 ├── docs/           → documentación
 └── ...
 . Frameworks que usaremos
🎨 Frontend
React (con Vite) → para la interfaz interactiva.

TailwindCSS → para estilos rápidos y responsivos.

Rive/Lottie → para animaciones (tipo Duolingo).

🚀 Backend
NestJS → framework modular y escalable para la API.

Prisma → ORM para manejar PostgreSQL fácilmente.

PostgreSQL → base de datos relacional.

🏗️ Infraestructura
PNPM Workspaces → manejar varias apps (frontend y backend) en un solo repo.

Turborepo (más adelante) → optimizar builds y scripts.
Primer arranque del proyecto
🖥️ Frontend
cd apps/frontend
pnpm install
pnpm run dev
Abrir en el navegador: depende del host
Backend
cd apps/backend
pnpm install
pnpm run start:dev
API corriendo en: http://localhost:depende del servidor
Siempre trabajar en la rama dev.

Usar ramas feature para cada funcionalidad nueva.

Hacer PR hacia dev, luego a qa y finalmente a main.

