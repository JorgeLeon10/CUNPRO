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

apps/backend/
├── src/
│ ├── main.ts # punto de entrada
│ ├── app.module.ts # módulo raíz
│ ├── modules/
│ │ ├── auth/ # login y registro
│ │ ├── users/ # gestión de usuarios
│ │ ├── programs/ # programas académicos
│ │ ├── subjects/ # materias por programa
│ │ ├── questions/ # preguntas de cada materia
│ │ └── results/ # resultados de exámenes
├── prisma/
│ ├── schema.prisma # modelos de base de datos
├── package.json
└── ...
✅ **Ventaja:** Cada módulo (auth, users, programs, etc.) tiene su propio **controller**, **service** y **entity**, lo que hace que el proyecto sea **modular y fácil de escalar**.

---

## 🔑 4. Autenticación

📌 **¿Cómo se loguearán los usuarios?**
- Usaremos **JWT (JSON Web Token)**.
- Solo podrán acceder con su **correo institucional de la CUN** (ej: `nombre@cun.edu.co`).

📌 **Flujo:**
1. El usuario inicia sesión desde el frontend.
2. El backend valida el correo y genera un **token JWT**.
3. Ese token se usa para acceder a todos los endpoints protegidos.

---

## 🗄️ 5. Base de datos (PostgreSQL)

### 🎯 **Entidades principales:**
- **User** → estudiantes, admins, docentes (roles)
- **Program** → programas académicos (Ej: Administración de Empresas)
- **Subject** → materias de cada programa
- **Question** → preguntas asociadas a cada materia
- **Result** → resultados de los exámenes

📄 **Ejemplo de modelo inicial (Prisma):**
```prisma
model User {
  id        Int     @id @default(autoincrement())
  name      String
  email     String  @unique
  role      String  // student | admin
  createdAt DateTime @default(now())
}

model Program {
  id        Int     @id @default(autoincrement())
  name      String
  subjects  Subject[]
}

model Subject {
  id        Int     @id @default(autoincrement())
  name      String
  programId Int
  program   Program @relation(fields: [programId], references: [id])
  questions Question[]
}

model Question {
  id         Int     @id @default(autoincrement())
  text       String
  type       String  // multiple_choice, drag_drop, case_study
  options    Json
  correct    Json
  subjectId  Int
  subject    Subject @relation(fields: [subjectId], references: [id])
}

model Result {
  id         Int     @id @default(autoincrement())
  userId     Int
  subjectId  Int
  score      Int
  createdAt  DateTime @default(now())
}
ndpoints iniciales
🔑 Auth
POST /auth/login → Iniciar sesión con correo institucional.

POST /auth/register → Registrar un usuario (solo admins).

👤 Users
GET /users → Listar usuarios (solo admin).

GET /users/:id → Ver perfil de usuario.

🎓 Programs
GET /programs → Listar programas.

POST /programs → Crear programa (solo admin).

📘 Subjects
GET /subjects/:programId → Listar materias de un programa.

POST /subjects → Crear materia (solo admin).

❓ Questions
GET /questions/:subjectId → Listar preguntas de una materia.

POST /questions → Crear pregunta (solo admin).

📊 Results
POST /results → Guardar resultado de un examen.

GET /results/:userId → Ver historial de exámenes del usuario.

🧪 7. Pruebas
Usaremos Postman o Insomnia para testear los endpoints durante el desarrollo.
Más adelante podemos agregar tests automáticos (con Jest) para cada módulo.

🚀 8. Escalabilidad
✅ Esta API está pensada para:

Soportar todos los programas de la CUN.

Tener distintos tipos de preguntas (Opción múltiple, Drag & Drop, Estudios de caso, etc.).

Integrarse con futuros dashboards administrativos o sistemas de reporte (Power BI).

yaml
Copy
Edit
