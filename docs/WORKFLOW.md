# 🛠️ Flujo de trabajo para CUN-PRO

Este documento explica cómo debemos trabajar con **Git**, las **ramas** y los **Pull Requests** en este proyecto.

---

## 🌱 Ramas principales
- **`main`** → 🔴 **Producción**: versión final y estable del proyecto.
- **`qa`** → 🟡 **Pruebas**: aquí se testean nuevas funciones antes de pasar a producción.
- **`dev`** → 🟢 **Desarrollo**: aquí creamos y probamos todo lo nuevo.

---

## 🔀 Flujo básico de trabajo

1️⃣ **Siempre trabaja desde la rama `dev`.**  
👉 Nunca hagas cambios directamente en `main` o `qa`.

2️⃣ **Crea una rama de feature** para cada cosa nueva que hagas.  
Ejemplo:

```bash
git checkout dev
git pull origin dev
git checkout -b feature/nombre-de-tu-feature
