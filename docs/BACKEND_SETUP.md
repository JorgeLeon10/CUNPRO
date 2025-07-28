# 📄 BACKEND_SETUP.md

Documentación de los pasos realizados para dejar el backend de **CUN-PRO** funcionando con NestJS.

---

## ✅ 1. Crear repositorio y ramas base

- Creamos el repositorio **CUN-PRO** en GitHub.
- Clonamos el repo:
  ```powershell
  git clone https://github.com/DesarrolloFabrica/CUN-PRO.git
  cd CUN-PRO
Creamos las ramas principales:
git checkout -b dev
git push origin dev
git checkout -b qa
git push origin qa
git checkout main
Protegimos main y qa en GitHub (solo PRs, nada de pushes directos).
Crear la estructura del monorepo
Creamos las carpetas:

csharp
Copy
Edit
apps/        → frontend y backend
packages/    → componentes y librerías compartidas
docs/        → documentación
.github/     → configuración GitHub (issues, workflows)
Comandos:
mkdir apps packages docs .github
mkdir apps\frontend apps\backend
mkdir packages\ui packages\utils
mkdir .github\ISSUE_TEMPLATE .github\workflows
Creamos los archivos iniciales:

powershell
Copy
Edit
ni README.md
ni .gitignore
ni docs\INSTALL.md
ni docs\WORKFLOW.md
ni docs\API.md
 Documentación inicial
Llenamos:

README.md → explicación del proyecto

.gitignore → excluir node_modules y archivos no deseados

docs/WORKFLOW.md → cómo trabajar con ramas

docs/INSTALL.md → cómo instalar y frameworks

docs/API.md → cómo funcionará la API
Configuración de PNPM global
Ejecutamos:
pnpm setup
Esto creó la ruta global:
C:\Users\sebas\AppData\Local\pnpm
Reiniciamos VS Code para aplicar cambios.
Instalación global de NestJS CLI
Ejecutamos:
pnpm add -g @nestjs/cli
Verificamos:
nest --version
 Resultado: 11.0.8
 Crear proyecto NestJS
Entramos en la carpeta backend:
cd apps/backend
Creamos el esqueleto:
nest new backend
Seleccionamos PNPM como gestor de paquetes.
 7. Reorganizar estructura
Nest creó una carpeta “backend” dentro de apps/backend. La movimos:
Move-Item -Path backend\* -Destination . -Force
Remove-Item -Recurse -Force backend
Instalar dependencias locales
pnpm install
Esto creó node_modules en apps/backend.
9. Arrancar el servidor
pnpm run start:dev
📌 Resultado en consola:

rust
Copy
Edit
Starting compilation in watch mode...
Found 0 errors. Watching for file changes.
Nest application successfully started
✅ En http://localhost:3000 muestra Hello World!
📦 Estado actual:

✅ NestJS CLI global instalado

✅ Backend de NestJS corriendo

✅ Listo para crear módulos base (auth, users, programs, subjects, questions, results)