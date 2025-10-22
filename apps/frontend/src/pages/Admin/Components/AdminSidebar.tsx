// src/pages/Admin/Components/AdminSidebar.tsx
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, UserCog, ClipboardList } from "lucide-react";

export default function AdminSidebar() {
  const link =
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800";
  const active = "bg-slate-800 text-white";

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-900/60 p-4 lg:block">
      <div className="mb-6 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Administración
      </div>

      <nav className="flex flex-col gap-1">
        <NavLink to="/admin/dashboard" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>

        <NavLink to="/admin/pre-registered" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>
          <ClipboardList size={18} /> Pre-registrados
        </NavLink>

        <NavLink to="/admin/users" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>
          <UserCog size={18} /> Usuarios
        </NavLink>

        <NavLink to="/admin/students" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>
          <Users size={18} /> Estudiantes
        </NavLink>
      </nav>
    </aside>
  );
}
