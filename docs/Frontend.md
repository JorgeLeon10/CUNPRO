📄 FRONTEND_SETUP.md
Documentación de los pasos realizados para dejar el frontend de CUN-PRO funcionando con React y Vite.

✅ 1. Creamos la estructura base del frontend dentro de la carpeta apps/frontend usando Vite con soporte para TypeScript:
pnpm create vite frontend --template react-ts

## Carpetas principales creadas dentro de apps/frontend/src:

src/
├── assets/               # Imágenes y recursos gráficos (SVGs)
│   └── images/           # LogoCun.svg, etc.
├── components/Ui/        # Componentes reutilizables (SplashScreen, etc.)
├── context/              # Proveedores de contexto global (si aplica)
├── pages/                # Páginas principales divididas por secciones
│   ├── auth/             # Login.tsx, Register.tsx,etc
│   ├── onboarding/       # Home.tsx, Welcome.tsx, Homologacion.tsx, Terms.tsx,etc
│   └── Tutorial/         # TutorialIntro.tsx, Saludo.tsx,etc
├── router/               # Configuración de rutas con React Router
├── services/             # Llamados a APIs (si aplica)
├── types/                # Tipado global del frontend
├── App.tsx               # Punto de entrada de la app
├── AppRouter.tsx         # Lógica central de enrutamiento
├── main.tsx              # Punto de arranque
└── index.css             # Estilos base (Tailwind)

✅ 2. Instalación de librerías esenciales
Ejecutamos:

npm install react-router-dom tailwindcss postcss autoprefixer react-icons framer-motion clsx 
npm install howler

## Librerías utilizadas:

Paquete         	        Descripción
react-router-dom	        Enrutamiento entre páginas
tailwindcss	                Utilidades de estilos
postcss, autoprefixer       Necesarios para procesar Tailwind
react-icons	                Íconos vectoriales
framer-motion	            Animaciones avanzadas
clsx	                    Concatenación condicional de clases


✅ 3. Configuración de Tailwind
Creamos el archivo de configuración:

// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}", 
  ],
  theme: {
    extend: {
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        float: 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

✅ 4. Archivos y páginas implementadas
🧩 Componentes (/components/Ui)
    - SplashScreen.tsx: Pantalla inicial con transición.
    - Usa prop fadeOut para animación de salida.

📄 Páginas (/pages)
Auth:
    -Login.tsx: Formulario de inicio de sesión.
    -Register.tsx: Registro de nuevos usuarios.

Onboarding:
    -Home.tsx: Pantalla inicial.
    -Welcome.tsx: Pantalla de bienvenida con personaje animado.
    -Homologacion.tsx: Explicación del proceso.
    -Terms.tsx: Términos y condiciones.

Tutorial:
    -TutorialIntro.tsx: Flujo interactivo con guía animada.
    -Saludo.tsx: Inicio del tutorial.

✅ 5. Ruteo (/router/AppRouter.tsx)
Configurado usando react-router-dom:

    import { BrowserRouter, Routes, Route } from 'react-router-dom';

Y se usa en main.tsx:

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


✅ 6. Diseño y estilos
    -Se utiliza Tailwind para todo el sistema de diseño.
    -Gradientes, sombras, espaciados y animaciones definidos directamente en las clases.
    -Se aplican principios de responsividad (mobile-first).

✅ 7. Animaciones con Framer Motion
    -Se usó en TutorialIntro.tsx para animaciones de entrada y rotación del personaje guía.
    -Se pueden usar <motion.div>, <motion.img> y props como initial, animate, transition.

    📦 Estado actual
    
✅ Proyecto Vite + React + TypeScript funcionando

✅ Tailwind configurado con animaciones personalizadas

✅ Ruteo completo con React Router

✅ Componentes reutilizables y estructura modular

✅ Animaciones avanzadas con Framer Motion

✅ Diseño responsive, moderno y escalable







