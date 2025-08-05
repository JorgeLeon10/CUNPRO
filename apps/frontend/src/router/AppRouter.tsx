import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/onboarding/Home";
import Login from "../pages/auth/Login";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        {/* Aquí luego agregaremos rutas a /dashboard y /tests */}
      </Routes>
    </BrowserRouter>
  );
}
