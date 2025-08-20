import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Terms from "../pages/onboarding/Terms";
import TutorialIntro from '../pages/Tutorial/TutorialIntro';
import Welcome from '../pages/onboarding/Welcome';
import Homologacion from '../pages/onboarding/Homologacion';
import Saludo from '../pages/Tutorial/Saludo';
import Tutorialpreg2 from '../pages/Tutorial/Tutorialpreg2';
import Tutorialpreg3 from '../pages/Tutorial/Tutorialpreg3';
import PerfilUsuario from '../pages/Tutorial/PerfilUsuario';
import Dashboard1 from '../pages/Dashboard/DashboardPrincipal';
import DashboardSemestre from '../pages/Dashboard/DashboardSemestre';
import MateriaView from '../pages/Dashboard/Materias/MateriaView';
import { AudioProvider } from '../pages/audio/AudioProvider';
import GlobalAudioBar from '../pages/audio/GlobalAudioBar';
import DashboardAdmin from '../pages/Admin/Paginas/dashboardAdmin'; // Componente de barra de audio global






export default function AppRouter() {
  return (
    <AudioProvider>
      <GlobalAudioBar />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/homologacion" element={<Homologacion />} />
        <Route path="/saludo" element={<Saludo />} />
        <Route path= '/tutorial' element= {<TutorialIntro />} />
        <Route path="/tutorialpreg2" element={<Tutorialpreg2 />} />
        <Route path="/tutorialpreg3" element={<Tutorialpreg3 />} />
        <Route path="/perfilusuario" element={<PerfilUsuario />} />
        <Route path="/dashboard1" element={<Dashboard1 />} />
        <Route path="/dashboard/semestre/:id" element={<DashboardSemestre />} />
        <Route path="/materia/:idMateria" element={<MateriaView />} />
        <Route path="/materia/:idMateria" element={<MateriaView />} />
        <Route path="/dashboardAdmin" element={<DashboardAdmin />} />
        
        
        {/* Aquí luego agregaremos rutas a /dashboard y /tests */}
      </Routes>
    </BrowserRouter>
    </AudioProvider>
  );
}
