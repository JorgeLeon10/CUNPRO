// src/pages/Admin/Pages/ProgramsAdmin.tsx
<<<<<<< HEAD
///Prubeas
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
=======
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // <-- Link
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import { FiMenu } from "react-icons/fi";
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from "react-icons/fa";
import Kun from "../../../assets/images/Feliz.svg";
import { useAuth } from "@/context/useAuth";
import { useAdminSchools } from "@/hooks/useAdminSchools";
import type { AdminSchool } from "@/services/adminCatalogService";

function iconFor(s: AdminSchool) {
<<<<<<< HEAD
  
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const n = (s.code || s.name).toLowerCase();
  if (n.includes("te") || n.includes("transform")) return FaBriefcase;
  if (n.includes("dc") || n.includes("diseño") || n.includes("comunic")) return FaPalette;
  if (n.includes("ing")) return FaCog;
  return FaBalanceScale;
}

<<<<<<< HEAD
function EscuelaCard({
  school,
  index,
  onClick,
}: {
  school: AdminSchool;
  index: number;
  onClick: () => void;
}) {
  const Icon = iconFor(school);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80 * index);
    return () => clearTimeout(t);
  }, [index]);
=======
function EscuelaCard({ school, index, onClick }: { school: AdminSchool; index: number; onClick: () => void }) {
  const Icon = iconFor(school);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 80 * index); return () => clearTimeout(t); }, [index]);
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
      className={`group relative flex cursor-pointer flex-col items-center rounded-2xl border border-slate-800 bg-slate-900/50 p-16 text-center transition
<<<<<<< HEAD
                  hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20 ${
                    mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                  }`}
=======
                  hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
      style={{ transitionDelay: `${index * 70}ms` }}
    >
      <div className="mb-5 rounded-full border border-slate-700 bg-slate-800 p-5">
        <Icon className="h-12 w-12 text-white" />
<<<<<<< HEAD
      </div>
      <h3 className="mb-4 flex-grow text-lg font-bold text-white">{school.name}</h3>
      <div className="mt-auto w-full rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900">
        Gestionar
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
      </div>
      <h3 className="mb-4 flex-grow text-lg font-bold text-white">{school.name}</h3>
      <div className="mt-auto w-full rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900">Gestionar</div>
    </div>
  );
}

export default function ProgramsAdmin() {
  const navigate = useNavigate();
  const { user } = useAuth();
<<<<<<< HEAD
  const userName =
    [user?.name, user?.lastName].filter(Boolean).join(" ") ||
    user?.fullName ||
    user?.email ||
    "Admin";
  const initials = userName
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
=======
  const userName = [user?.name, user?.lastName].filter(Boolean).join(" ") || user?.fullName || user?.email || "Admin";
  const initials = userName.split(" ").map(x => x[0]).join("").slice(0,2).toUpperCase();
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

  const { data, isLoading, isError } = useAdminSchools();
  const schools: AdminSchool[] = data ?? [];

<<<<<<< HEAD
  useEffect(() => {
    console.log("[ADMIN] /schools payload:", data);
  }, [data]);
=======
  useEffect(() => { console.log("[ADMIN] /schools payload:", data); }, [data]);
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-gray-200">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl sm:p-8">
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
<<<<<<< HEAD
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 text-lg font-bold text-slate-900">
              {initials}
            </div>
            <div>
              <p className="text-sm text-gray-400">Administrador</p>
              <h1 className="text-lg font-semibold text-white">{userName}</h1>
            </div>
=======
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 text-lg font-bold text-slate-900">{initials}</div>
            <div><p className="text-sm text-gray-400">Administrador</p><h1 className="text-lg font-semibold text-white">{userName}</h1></div>
          </div>

          <div className="flex items-center gap-3">
            {/* Acceso rápido a Pre-registrados */}
            <Link
              to="/admin/pre-registered"
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-900 hover:bg-cyan-400"
            >
              Pre-registrados
            </Link>
            <button className="rounded-full p-2 text-gray-400 hover:bg-slate-800 hover:text-white">
              <FiMenu size={28} />
            </button>
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/pre-registered"
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-900 hover:bg-cyan-400"
            >
              Pre-registrados
            </Link>
            <button className="rounded-full p-2 text-gray-400 hover:bg-slate-800 hover:text-white">
              <FiMenu size={28} />
            </button>
          </div>
        </header>

        <main className="text-center">
          <img src={Kun} alt="Asistente KUN" className="mx-auto mb-4 h-28 w-28" />
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Bienvenido de nuevo, Admin</h2>
<<<<<<< HEAD
          <p className="mt-2 text-lg font-medium text-cyan-400">
            Selecciona una escuela para gestionar su contenido
          </p>
=======
          <p className="mt-2 text-lg font-medium text-cyan-400">Selecciona una escuela para gestionar su contenido</p>
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

          <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {isLoading && <div className="col-span-full text-slate-300">Cargando escuelas…</div>}
            {isError && <div className="col-span-full text-red-300">Error cargando escuelas.</div>}
            {!isLoading && !isError && schools.length === 0 && (
              <div className="col-span-full text-slate-300">No hay escuelas en la base de datos.</div>
            )}
            {schools.map((s, i) => (
<<<<<<< HEAD
              <EscuelaCard
                key={s.id}
                school={s}
                index={i}
                onClick={() => navigate(`/admin/escuela/${s.id}`)}
              />
=======
              <EscuelaCard key={s.id} school={s} index={i} onClick={() => navigate(`/admin/escuela/${s.id}`)} />
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
