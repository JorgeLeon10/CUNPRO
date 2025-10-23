// src/pages/Admin/Components/AdminTopBar.tsx
import { NavLink } from "react-router-dom";

export default function AdminTopBar() {
  const link =
    "rounded-md px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800";
  const active = "bg-slate-800 text-white";

  return (
    <div className="mb-4 border-b border-slate-800 pb-3 lg:hidden">
      <nav className="flex flex-wrap gap-2">
        <NavLink to="/admin/dashboard" className={({isActive}) => `${link} ${isActive ? active : ""}`}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/pre-registered" className={({isActive}) => `${link} ${isActive ? active : ""}`}>
          Pre-registrados
        </NavLink>
        <NavLink to="/admin/users" className={({isActive}) => `${link} ${isActive ? active : ""}`}>
          Usuarios
        </NavLink>
        <NavLink to="/admin/students" className={({isActive}) => `${link} ${isActive ? active : ""}`}>
          Estudiantes
        </NavLink>
      </nav>
    </div>
  );
}
