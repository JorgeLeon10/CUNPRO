import { BrowserRouter, Routes, Route } from "react-router-dom";

// --- Vistas de Autenticación y Onboarding ---
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Terms from "../pages/onboarding/Terms";
import Welcome from "../pages/onboarding/Welcome";
import Homologacion from "../pages/onboarding/Homologacion";

// --- Vistas del Tutorial ---
import Saludo from "../pages/Tutorial/Saludo";
import TutorialIntro from "../pages/Tutorial/TutorialIntro";
import Tutorialpreg2 from "../pages/Tutorial/Tutorialpreg2";
import Tutorialpreg3 from "../pages/Tutorial/Tutorialpreg3";
import Tutorialpreg4 from "../pages/Tutorial/Tutorialpreg4";
import Tutorialpreg5 from "../pages/Tutorial/Tutorialpreg5";
import Tutorialpreg6 from "../pages/Tutorial/Tutorialpreg6";
import PerfilUsuario from "../pages/Tutorial/PerfilUsuario";

// --- Vistas del Dashboard del Estudiante ---
import Dashboard from "../pages/Dashboard/DashboardPrincipal";
import DashboardSemestre from "../pages/Dashboard/DashboardSemestre";
import MateriaView from "../pages/Dashboard/Materias/MateriaView";

// --- Vistas del Panel de Administración ---
import DashboardAdmin from "../pages/Admin/Pages/ProgramsAdmin";
import SchoolsAdmin from "../pages/Admin/Pages/SchoolsAdmin";
import SubjectsAdmin from "../pages/Admin/Pages/SubjectsAdmin";
import StudentsAdmin from "../pages/Admin/Pages/StudentsAdmin";
import SubjectDetailAdmin from "../pages/Admin/Pages/SubjectDetailAdmin";
import StudentDetailAdmin from "../pages/Admin/Pages/StudentDetailAdmin";
import StudentSearchAdmin from "../pages/Admin/Pages/StudentSearchAdmin";
import ProgressAcademic from "../pages/Dashboard/ResultsButtons/ProgressAcademic";
import ResultadosHomologacion from "../pages/Dashboard/ResultsButtons/ResultadosHomologacion";

// --- Módulos de Audio ---
import { AudioProvider } from "../pages/audio/AudioProvider";
import GlobalAudioBar from "../pages/audio/GlobalAudioBar";

import CentroMensajes from "../pages/Dashboard/ResultsButtons/CentroMensajes";

// --- No se necesitan cambios en este archivo, las rutas ya están correctas ---
export default function AppRouter() {
  return (
    <BrowserRouter>
      {/* Envuelve las rutas con el AudioProvider */}
      <AudioProvider>
        <GlobalAudioBar />
        <Routes>
          {/* === RUTAS PÚBLICAS Y DE ONBOARDING === */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/homologacion" element={<Homologacion />} />

          {/* === RUTAS DEL TUTORIAL DEL ESTUDIANTE === */}
          <Route path="/saludo" element={<Saludo />} />
          <Route path="/tutorial" element={<TutorialIntro />} />
          <Route path="/tutorialpreg2" element={<Tutorialpreg2 />} />
          <Route path="/tutorialpreg3" element={<Tutorialpreg3 />} />
          <Route path="/tutorialpreg4" element={<Tutorialpreg4 />} />
          <Route path="/perfilusuario" element={<PerfilUsuario />} />
          <Route path="/tutorialpreg5" element={<Tutorialpreg5 />} />
          <Route path="/tutorialpreg6" element={<Tutorialpreg6 />} />

          {/* === RUTAS DEL DASHBOARD DEL ESTUDIANTE === */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/dashboard/semestre/:id"
            element={<DashboardSemestre />}
          />
          <Route path="/materia/:idMateria" element={<MateriaView />} />

          {/* === RUTAS DEL PANEL DE ADMINISTRACIÓN === */}
          <Route path="/admin/dashboard" element={<DashboardAdmin />} />
          <Route path="/admin/escuela/:idEscuela" element={<SchoolsAdmin />} />
          <Route
            path="/admin/escuela/:idEscuela/programa/:idPrograma"
            element={<SubjectsAdmin />}
          />
          <Route
            path="/admin/materia/:idMateria/resultados"
            element={<SubjectDetailAdmin />}
          />

          {/* Módulo de Gestión de Estudiantes */}
          <Route path="/admin/students" element={<StudentsAdmin />} />
          <Route
            path="/admin/student/:idEstudiante"
            element={<StudentDetailAdmin />}
          />
          <Route
            path="/admin/search-students"
            element={<StudentSearchAdmin />}
          />

          <Route path="/dashboard/mensajes" element={<CentroMensajes />} />
          <Route
            path="/dashboard/ProgressAcademic"
            element={<ProgressAcademic />}
          />
          <Route
            path="/dashboard/ResultadosHomologacion"
            element={<ResultadosHomologacion />}
          />
        </Routes>
      </AudioProvider>
    </BrowserRouter>
  );
}
