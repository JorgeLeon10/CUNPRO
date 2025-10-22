// src/pages/Admin/Components/AdminLayout.tsx
import { NavLink, Outlet } from "react-router-dom";
import { FiUsers, FiUserCheck, FiGrid, FiBookOpen } from "react-icons/fi";

export default function AdminLayout() {
  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-200">
      <div className="flex">
        {/* Sidebar */}
        <aside
          className="
            sticky top-0 h-screen
            w-56 lg:w-60
            shrink-0 border-r border-slate-800
            bg-slate-900/70 backdrop-blur
          "
        >
          <div className="px-4 py-4">
            <h2 className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Administración
            </h2>

            <nav className="mt-3 space-y-1">
              <Item to="/admin/dashboard" icon={<FiGrid />} text="Dashboard" />
              <Item to="/admin/pre-registered" icon={<FiUserCheck />} text="Pre-registrados" />
              <Item to="/admin/users" icon={<FiUsers />} text="Usuarios" />
              <Item to="/admin/students" icon={<FiBookOpen />} text="Estudiantes" />
            </nav>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          {/* padding roomy y sin max-width duro: deja que el hijo decida */}
          <div className="px-6 py-6 lg:px-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function Item({
  to,
  icon,
  text,
}: {
  to: string;
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `
        flex items-center gap-3 rounded-lg px-3 py-2 text-sm
        transition-colors
        ${isActive
          ? "bg-cyan-500/15 text-cyan-300"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"}
      `
      }
    >
      <span className="text-lg">{icon}</span>
      <span>{text}</span>
    </NavLink>
  );
}
