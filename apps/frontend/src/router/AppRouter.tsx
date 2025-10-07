import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import GlobalAudioBar from "../pages/audio/GlobalAudioBar";
import ProtectedRoute from "./ProtectedRoute";
import ExamRunner from "../pages/Dashboard/Materias/ExamRunner";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Terms from "../pages/onboarding/Terms";
import Welcome from "../pages/onboarding/OnboardingPrincipal";
import Homologacion from "../pages/onboarding/Homologacion";

import Saludo from "../pages/Tutorial/Saludo";
import TutorialIntro from "../pages/Tutorial/TutorialIntro";
import Tutorialpreg2 from "../pages/Tutorial/Tutorialpreg2";
import Tutorialpreg3 from "../pages/Tutorial/Tutorialpreg3";
import Tutorialpreg4 from "../pages/Tutorial/Tutorialpreg4";
import Tutorialpreg5 from "../pages/Tutorial/Tutorialpreg5";
import Tutorialpreg6 from "../pages/Tutorial/Tutorialpreg6";
import PerfilUsuario from "../pages/Tutorial/PerfilUsuario";

import Dashboard from "../pages/Dashboard/DashboardPrincipal";
import DashboardSemestre from "../pages/Dashboard/DashboardSemestre";
import MateriaView from "../pages/Dashboard/Materias/MateriaView";
import CentroMensajes from "../pages/Dashboard/ResultsButtons/CentroMensajes";
import ProgressAcademic from "../pages/Dashboard/ResultsButtons/ProgressAcademic";
import ResultadosHomologacion from "../pages/Dashboard/ResultsButtons/ResultadosHomologacion";

import ProgramsAdmin from "../pages/Admin/Pages/ProgramsAdmin";
import SchoolsAdmin from "../pages/Admin/Pages/SchoolsAdmin";
import SubjectsAdmin from "../pages/Admin/Pages/SubjectsAdmin";
import StudentsAdmin from "../pages/Admin/Pages/StudentsAdmin";
import StudentDetailAdmin from "../pages/Admin/Pages/StudentDetailAdmin";
import StudentSearchAdmin from "../pages/Admin/Pages/StudentSearchAdmin";
import SubjectDetailAdmin from "../pages/Admin/Pages/SubjectDetailAdmin";

import RachaIntermediaPage from "@/pages/Dashboard/Materias/Preguntas/RachaIntermediaPage";
import GlobalFlowGuard from "@/router/GlobalFlowGuard";
import ExamGlobalGuard from "@/router/ExamGlobalGuard";
import { RestTimerProvider } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";
import { ExitGuardProvider } from "@/components/Ui/ExitGuardProvider";
import RachaFinal from "@/pages/Dashboard/Materias/Rachas/Rachafinal";


export default function AppRouter() {
  return (
    <BrowserRouter>
      <ExitGuardProvider>
        <GlobalAudioBar />

        <Routes>
          {/* ===== Públicas ===== */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Register: SOLO student autenticado */}
          <Route
            path="/register"
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <Register />
              </ProtectedRoute>
            }
          />

          {/* ===== Universo ESTUDIANTE: Guard central de flujo ===== */}
          <Route
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <GlobalFlowGuard />
              </ProtectedRoute>
            }
          >
            {/* Onboarding */}
            <Route path="/terms" element={<Terms />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/homologacion" element={<Homologacion />} />
            <Route path="/saludo" element={<Saludo />} />
            <Route path="/tutorial" element={<TutorialIntro />} />
            <Route path="/tutorialpreg2" element={<Tutorialpreg2 />} />
            <Route path="/tutorialpreg3" element={<Tutorialpreg3 />} />
            <Route path="/tutorialpreg4" element={<Tutorialpreg4 />} />
            <Route path="/tutorialpreg5" element={<Tutorialpreg5 />} />
            <Route path="/tutorialpreg6" element={<Tutorialpreg6 />} />
            <Route path="/perfilusuario" element={<PerfilUsuario />} />

            {/* App estudiante + guard de examen */}
            <Route element={<ExamGlobalGuard />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/semestre/:id" element={<DashboardSemestre />} />
              <Route path="/materia/:idMateria" element={<MateriaView />} />
              <Route path="/dashboard/materia/:idMateria" element={<MateriaView />} />
              <Route path="/dashboard/mensajes" element={<CentroMensajes />} />
              <Route path="/dashboard/ProgressAcademic" element={<ProgressAcademic />} />
              <Route path="/dashboard/ResultadosHomologacion" element={<ResultadosHomologacion />} />

              <Route path="/exam/:attemptId" element={<ExamRunner />} />
              <Route
                path="/intermission/:subjectId"
                element={
                  <RestTimerProvider>
                    <RachaIntermediaPage />
                  </RestTimerProvider>
                }
              />

              <Route path="/rachafinal/:subjectId" element={<RachaFinal />} />
            </Route>
          </Route>

          {/* ===== ADMIN ===== */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <ProgramsAdmin />
              </ProtectedRoute>
            }
          />

          {/* Escuelas (ES + EN) */}
          <Route
            path="/admin/escuela/:idEscuela"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SchoolsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/schools/:schoolId"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SchoolsAdmin />
              </ProtectedRoute>
            }
          />

          {/* Programas dentro de una escuela (ES + EN) */}
          <Route
            path="/admin/escuela/:idEscuela/programa/:idPrograma"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SubjectsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/schools/:schoolId/program/:programId"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SubjectsAdmin />
              </ProtectedRoute>
            }
          />

          {/* Detalle de Materia (ruta canónica + alias en ES) */}
          <Route
            path="/admin/subjects/:id"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SubjectDetailAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/materia/:idMateria"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SubjectDetailAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/materia/:idMateria/resultados"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <SubjectDetailAdmin />
              </ProtectedRoute>
            }
          />

          {/* Estudiantes: lista, búsqueda y detalle (incluye alias singular por compatibilidad) */}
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
          <Route
            path="/admin/student/:id"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <StudentDetailAdmin />
              </ProtectedRoute>
            }
          />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ExitGuardProvider>
    </BrowserRouter>
  );
}
