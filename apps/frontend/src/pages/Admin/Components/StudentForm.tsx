// src/pages/Admin/components/StudentForm.tsx
import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";

import type {
  Estudiante,
  Escuela,
  Programa,
  Materia,
  AdminUser,
} from "../../../types/academico";

import { sumCreditsByMateriaId, sumCreditsBySemester } from "@/types/credits";
import { useCreatePreReg } from "@/hooks/usePreRegistered";
<<<<<<< HEAD

=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

type Props = {
  studentToEdit: Estudiante | null;
  onSave: (student: Estudiante) => void; // (lo mantenemos por compatibilidad, aunque ya no es necesario)
  onCancel: () => void;
  currentAdminId?: string;
  escuelas: Escuela[];
  programas: Programa[];
  materias: Materia[];
  admins: AdminUser[];
};

export const StudentForm = ({
  studentToEdit,
  onSave,
  onCancel,
  currentAdminId,
  escuelas,
  programas,
  materias,
  admins,
}: Props) => {
  const createMut = useCreatePreReg();

  const [formData, setFormData] = useState<Estudiante>(
    studentToEdit || {
      id: Date.now().toString(),
      nombre: "",
      apellido: "",
      email: "",
      documento: "",
      escuelaId: 0,
      programaId: 0,
      semestre: 0, // 0 => todos (solo filtro)
      materiasAsignadas: [],
      programCode: undefined,
      createdByUserId: undefined,
      createdAt: undefined,
      totalCredits: undefined,
      creditosPorSemestre: undefined,
    },
  );

  // contraseña para el pre-registro
  const [password, setPassword] = useState("");

  const programasDisponibles = useMemo(
    () => programas.filter((p) => p.escuelaId === Number(formData.escuelaId)),
    [formData.escuelaId, programas],
  );

  const materiasDisponibles = useMemo(
    () =>
      materias.filter(
        (m) =>
          m.programaId === Number(formData.programaId) &&
          (Number(formData.semestre) === 0 ||
            m.semestre === Number(formData.semestre)),
      ),
    [formData.programaId, formData.semestre, materias],
  );

  const creditosPorSemestre = useMemo(
    () => sumCreditsBySemester(formData.materiasAsignadas, materias),
    [formData.materiasAsignadas, materias],
  );

  const totalCreditos = useMemo(
    () => sumCreditsByMateriaId(formData.materiasAsignadas, materias),
    [formData.materiasAsignadas, materias],
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    const numericFields = new Set(["escuelaId", "programaId", "semestre"]);
    const parsed = numericFields.has(name) ? Number(value) : value;

    let next = { ...formData, [name]: parsed };

    if (name === "escuelaId") {
      next = { ...next, programaId: 0, semestre: 0, materiasAsignadas: [] };
    }
    if (name === "programaId") {
      next = { ...next, semestre: 0, materiasAsignadas: [] };
    }
    setFormData(next);
  };

  const handleMateriaToggle = (materiaId: string) => {
    const isSelected = formData.materiasAsignadas.includes(materiaId);
    const nuevas = isSelected
      ? formData.materiasAsignadas.filter((id) => id !== materiaId)
      : [...formData.materiasAsignadas, materiaId];
    setFormData({ ...formData, materiasAsignadas: nuevas });
  };

  const handleSelectAll = () => {
    const ids = materiasDisponibles.map((m) => m.id);
    setFormData((f) => ({ ...f, materiasAsignadas: ids }));
  };

  const handleClearSelection = () => {
    setFormData((f) => ({ ...f, materiasAsignadas: [] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones mínimas
    if (!password || password.length < 8) {
      alert("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (
      !formData.nombre ||
      !formData.apellido ||
      !formData.email ||
      !formData.documento ||
      !formData.escuelaId ||
      !formData.programaId
    ) {
      alert("Completa los campos obligatorios.");
      return;
    }
    if (formData.materiasAsignadas.length === 0) {
      alert("Selecciona al menos una materia.");
      return;
    }

    // Si el backend requiere un semestre concreto, toma 1 cuando el filtro esté en 0
    const semesterForDTO = Number(formData.semestre) || 1;

    const dto = {
      email: formData.email,
      password,
      cedula: formData.documento,
      name: formData.nombre,
      lastName: formData.apellido,
      schoolId: Number(formData.escuelaId),
      programId: Number(formData.programaId),
      semester: semesterForDTO,
      subjects: formData.materiasAsignadas.map((id) => Number(id)),
    };

    createMut.mutate(dto, {
      onSuccess: () => {
        // Payload “estudiante” solo para mantener compatibilidad con onSave si lo usas en otra parte
        const adminId = currentAdminId || "a1";
        const nowIso = new Date().toISOString();
        const payload: Estudiante = {
          ...formData,
          createdByUserId: formData.createdByUserId || adminId,
          createdAt: formData.createdAt || nowIso,
          totalCredits: totalCreditos,
          creditosPorSemestre,
        };
        onSave(payload);

        alert("Pre-registro creado correctamente");
        onCancel();
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.message ?? "Error al pre-registrar";
        alert(msg);
      },
    });
  };

  const isSubmitDisabled =
    createMut.isPending ||
    !formData.nombre ||
    !formData.apellido ||
    !formData.email ||
    !formData.documento ||
    !formData.escuelaId ||
    !formData.programaId ||
    !password ||
    password.length < 8 ||
    formData.materiasAsignadas.length === 0;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <h2 className="text-2xl font-bold text-white">
            {studentToEdit ? "Editar Estudiante" : "Registrar Nuevo Estudiante"}
          </h2>
          <button
            onClick={onCancel}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <input
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              placeholder="Nombre"
              required
              className="input-style"
            />
            <input
              name="apellido"
              value={formData.apellido}
              onChange={handleInputChange}
              placeholder="Apellido"
              required
              className="input-style"
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Correo Electrónico"
              required
              className="input-style"
            />
            <input
              name="documento"
              value={formData.documento}
              onChange={handleInputChange}
              placeholder="Documento de Identidad"
              required
              className="input-style"
            />
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña temporal (min. 8)"
              required
              className="input-style"
            />

            <select
              name="escuelaId"
              value={formData.escuelaId}
              onChange={handleInputChange}
              required
              className="input-style"
            >
              <option value="" className="text-black">
                Seleccione Escuela
              </option>
              {escuelas.map((e) => (
                <option key={e.id} value={e.id} className="text-black">
                  {e.nombre}
                </option>
              ))}
            </select>

            <select
              name="programaId"
              value={formData.programaId}
              onChange={handleInputChange}
              required
              disabled={!formData.escuelaId}
              className="input-style"
            >
              <option value="" className="text-black">
                Seleccione Programa
              </option>
              {programasDisponibles.map((p) => (
                <option key={p.id} value={p.id} className="text-black">
                  {p.nombre}
                </option>
              ))}
            </select>

            <select
              name="semestre"
              value={formData.semestre}
              onChange={handleInputChange}
              disabled={!formData.programaId}
              className="input-style md:col-span-2"
            >
              <option value={0} className="text-black">
                Todos los semestres (filtro)
              </option>
              {[...Array(10).keys()].map((i) => (
                <option key={i + 1} value={i + 1} className="text-black">
                  Semestre {i + 1}
                </option>
              ))}
            </select>
          </div>

          {materiasDisponibles.length > 0 && (
            <div className="mt-6 border-t border-slate-800 pt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">
                  Asignar Materias
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700"
                    onClick={handleSelectAll}
                  >
                    Seleccionar todas (semestre)
                  </button>
                  <button
                    type="button"
                    className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700"
                    onClick={handleClearSelection}
                  >
                    Limpiar selección
                  </button>
                  <span className="text-xs text-slate-400">
                    {formData.materiasAsignadas.length} materias
                  </span>

                  {Object.entries(creditosPorSemestre)
                    .sort(([a], [b]) => Number(a) - Number(b))
                    .map(([sem, cr]) => (
                      <span
                        key={sem}
                        className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300"
                      >
                        Sem {sem}: {cr} cr
                      </span>
                    ))}
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                    Total: {totalCreditos} cr
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {materiasDisponibles.map((materia) => {
                  const checked = formData.materiasAsignadas.includes(
                    materia.id,
                  );
                  return (
                    <label
                      key={materia.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg p-3 transition-colors ${
                        checked
                          ? "bg-slate-700"
                          : "bg-slate-800 hover:bg-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleMateriaToggle(materia.id)}
                          className="h-5 w-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-600"
                        />
                        <span className="text-sm text-slate-200">
                          {materia.nombre}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">
                        {materia.creditos} cr
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-end gap-4 border-t border-slate-800 pt-6">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg px-6 py-2.5 font-semibold text-slate-300 transition-colors hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="rounded-lg bg-cyan-500 px-6 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMut.isPending ? "Creando…" : "Crear Pre-registro"}
            </button>
          </div>

          <div className="mt-3 text-right text-xs text-slate-500">
            Registrará como:{" "}
            <span className="font-medium text-slate-300">
              {admins.find((a) => a.id === (currentAdminId || "a1"))?.email ??
                "—"}
            </span>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
