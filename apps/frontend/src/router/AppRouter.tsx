// src/router/AppRouter.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";

// --- Layout / Audio ---
import GlobalAudioBar from "../pages/audio/GlobalAudioBar";

// --- Protección ---
import { ProtectedRoute } from "./ProtectedRoute";
import ExamRunner from "../pages/Dashboard/Materias/ExamRunner";
import ExamGlobalGuard from "./ExamGlobalGuard";



// --- Auth & Onboarding (públicas) ---
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Terms from "../pages/onboarding/Terms";
import Welcome from "../pages/onboarding/Welcome";
import Homologacion from "../pages/onboarding/Homologacion";

// --- Tutorial (públicas por ahora; si quieres, protégelas) ---
import Saludo from "../pages/Tutorial/Saludo";
import TutorialIntro from "../pages/Tutorial/TutorialIntro";
import Tutorialpreg2 from "../pages/Tutorial/Tutorialpreg2";
import Tutorialpreg3 from "../pages/Tutorial/Tutorialpreg3";
import Tutorialpreg4 from "../pages/Tutorial/Tutorialpreg4";
import Tutorialpreg5 from "../pages/Tutorial/Tutorialpreg5";
import Tutorialpreg6 from "../pages/Tutorial/Tutorialpreg6";
import PerfilUsuario from "../pages/Tutorial/PerfilUsuario";

// --- Dashboard Estudiante (protegidas) ---
import Dashboard from "../pages/Dashboard/DashboardPrincipal";
import DashboardSemestre from "../pages/Dashboard/DashboardSemestre";
import MateriaView from "../pages/Dashboard/Materias/MateriaView";
import CentroMensajes from "../pages/Dashboard/ResultsButtons/CentroMensajes";
import ProgressAcademic from "../pages/Dashboard/ResultsButtons/ProgressAcademic";
import ResultadosHomologacion from "../pages/Dashboard/ResultsButtons/ResultadosHomologacion";

// --- Admin (protegidas) ---
import DashboardAdmin from "../pages/Admin/Pages/ProgramsAdmin";
import SchoolsAdmin from "../pages/Admin/Pages/SchoolsAdmin";
import SubjectsAdmin from "../pages/Admin/Pages/SubjectsAdmin";
import StudentsAdmin from "../pages/Admin/Pages/StudentsAdmin";
import SubjectDetailAdmin from "../pages/Admin/Pages/SubjectDetailAdmin";
import StudentDetailAdmin from "../pages/Admin/Pages/StudentDetailAdmin";
import StudentSearchAdmin from "../pages/Admin/Pages/StudentSearchAdmin";

export default function AppRouter() {
  return (
    <BrowserRouter>
      {/* Si AudioProvider envuelve AppRouter en main.tsx, esta barra ya funciona */}
      <GlobalAudioBar />
      <ExamGlobalGuard />

      <Routes>
        {/* ===================== RUTAS PÚBLICAS ===================== */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/homologacion" element={<Homologacion />} />

        {/* ===================== TUTORIAL (públicas) ===================== */}
        <Route path="/saludo" element={<Saludo />} />
        <Route path="/tutorial" element={<TutorialIntro />} />
        <Route path="/tutorialpreg2" element={<Tutorialpreg2 />} />
        <Route path="/tutorialpreg3" element={<Tutorialpreg3 />} />
        <Route path="/tutorialpreg4" element={<Tutorialpreg4 />} />
        <Route path="/tutorialpreg5" element={<Tutorialpreg5 />} />
        <Route path="/tutorialpreg6" element={<Tutorialpreg6 />} />
        <Route path="/perfilusuario" element={<PerfilUsuario />} />

        {/* =============== RUTAS ESTUDIANTE (PROTEGIDAS) =============== */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/semestre/:id"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <DashboardSemestre />
            </ProtectedRoute>
          }
        />

        {/* Usamos dos paths que apuntan a la misma vista para compatibilidad */}
        <Route
          path="/materia/:idMateria"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <MateriaView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/materia/:idMateria"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <MateriaView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/mensajes"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <CentroMensajes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/ProgressAcademic"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <ProgressAcademic />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/ResultadosHomologacion"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <ResultadosHomologacion />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam/:attemptId"
          element={
            <ProtectedRoute roles={["STUDENT"]}>
              <ExamRunner />
            </ProtectedRoute>
          }
        />

        {/* ================= RUTAS ADMIN (PROTEGIDAS) ================= */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <DashboardAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/schools"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <SchoolsAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subjects"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <SubjectsAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subjects/:id"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <SubjectDetailAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <StudentsAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students/search"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <StudentSearchAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students/:id"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <StudentDetailAdmin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
