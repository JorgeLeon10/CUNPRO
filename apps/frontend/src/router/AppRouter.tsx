import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Terms from "../pages/onboarding/Terms";
import TutorialIntro from '../pages/Tutorial/TutorialIntro';
import Welcome from '../pages/onboarding/Welcome';
import Homologacion from '../pages/onboarding/Homologacion';
import Saludo from '../pages/Tutorial/Saludo';

export default function AppRouter() {
  return (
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
        {/* Aquí luego agregaremos rutas a /dashboard y /tests */}
      </Routes>
    </BrowserRouter>
  );
}
