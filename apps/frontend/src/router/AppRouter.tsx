// src/router/AppRouter.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import GlobalAudioBar from "../pages/audio/GlobalAudioBar";
import ProtectedRoute from "./ProtectedRoute";
import ExamRunner from "../pages/Dashboard/Materias/ExamRunner";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Welcome from "../pages/onboarding/OnboardingPrincipal";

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

<<<<<<< HEAD
=======
// ===== Admin layout + páginas =====
import AdminLayout from "@/pages/Admin/Components/AdminLayout";
import ProgramsAdmin from "../pages/Admin/Pages/ProgramsAdmin";
import SchoolsAdmin from "../pages/Admin/Pages/SchoolsAdmin";
import SubjectsAdmin from "../pages/Admin/Pages/SubjectsAdmin";
import StudentsAdmin from "../pages/Admin/Pages/StudentsAdmin";
import StudentDetailAdmin from "../pages/Admin/Pages/StudentDetailAdmin";
import StudentSearchAdmin from "../pages/Admin/Pages/StudentSearchAdmin";
import SubjectDetailAdmin from "../pages/Admin/Pages/SubjectDetailAdmin";
import UsersAdmin from "@/pages/Admin/Pages/UsersAdmin";
import PreRegisteredAdmin from "@/pages/Admin/Pages/PreRegisteredAdmin";

>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import RachaIntermediaPage from "@/pages/Dashboard/Materias/Preguntas/RachaIntermediaPage";
import GlobalFlowGuard from "@/router/GlobalFlowGuard";
import ExamGlobalGuard from "@/router/ExamGlobalGuard";
import { RestTimerProvider } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";
import { ExitGuardProvider } from "@/components/Ui/ExitGuardProvider";
import RachaFinal from "@/pages/Dashboard/Materias/Rachas/Rachafinal";

// ===== Admin layout + páginas =====
import AdminLayout from "@/pages/Admin/Components/AdminLayout";
import ProgramsAdmin from "../pages/Admin/Pages/ProgramsAdmin";
import SchoolsAdmin from "../pages/Admin/Pages/SchoolsAdmin";
import SubjectsAdmin from "../pages/Admin/Pages/SubjectsAdmin";
import StudentsAdmin from "../pages/Admin/Pages/StudentsAdmin";
import StudentDetailAdmin from "../pages/Admin/Pages/StudentDetailAdmin";
import StudentSearchAdmin from "../pages/Admin/Pages/StudentSearchAdmin";
import SubjectDetailAdmin from "../pages/Admin/Pages/SubjectDetailAdmin";
import UsersAdmin from "@/pages/Admin/Pages/UsersAdmin";
import PreRegisteredAdmin from "@/pages/Admin/Pages/PreRegisteredAdmin";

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

          {/* ===== Universo ESTUDIANTE ===== */}
          <Route
            element={
              <ProtectedRoute roles={["STUDENT"]}>
                <GlobalFlowGuard />
              </ProtectedRoute>
            }
          >
            {/* Onboarding */}
            <Route path="/welcome" element={<Welcome />} />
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

          {/* ===== ADMIN (todas bajo AdminLayout) ===== */}
          <Route
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<ProgramsAdmin />} />
            <Route path="/admin/pre-registered" element={<PreRegisteredAdmin />} />
            <Route path="/admin/users" element={<UsersAdmin />} />

            <Route path="/admin/students" element={<StudentsAdmin />} />
            <Route path="/admin/students/search" element={<StudentSearchAdmin />} />
            <Route path="/admin/students/:id" element={<StudentDetailAdmin />} />
            <Route path="/admin/student/:id" element={<StudentDetailAdmin />} />

            <Route path="/admin/escuela/:idEscuela" element={<SchoolsAdmin />} />
            <Route path="/admin/schools/:schoolId" element={<SchoolsAdmin />} />

            <Route path="/admin/escuela/:idEscuela/programa/:idPrograma" element={<SubjectsAdmin />} />
            <Route path="/admin/schools/:schoolId/program/:programId" element={<SubjectsAdmin />} />
<<<<<<< HEAD

            <Route path="/admin/subjects/:id" element={<SubjectDetailAdmin />} />
            <Route path="/admin/materia/:idMateria" element={<SubjectDetailAdmin />} />
            <Route path="/admin/materia/:idMateria/resultados" element={<SubjectDetailAdmin />} />
          </Route>

=======

            <Route path="/admin/subjects/:id" element={<SubjectDetailAdmin />} />
            <Route path="/admin/materia/:idMateria" element={<SubjectDetailAdmin />} />
            <Route path="/admin/materia/:idMateria/resultados" element={<SubjectDetailAdmin />} />
          </Route>
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ExitGuardProvider>
    </BrowserRouter>
  );
}