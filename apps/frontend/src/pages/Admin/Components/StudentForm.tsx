// src/pages/Admin/components/StudentForm.tsx
// Importa hooks de React: `useState` para gestionar el estado del formulario y `useMemo` para optimizar los cálculos.
import React, { useState, useMemo } from "react";
// Importa `motion` de Framer Motion para animaciones de entrada y salida.
import { motion } from "framer-motion";
// Importa el ícono de cerrar.
import { FiX } from "react-icons/fi";

// Importa los datos de prueba y los tipos de datos necesarios.

import type {
  Estudiante,
  Escuela,
  Programa,
  Materia,
  AdminUser,
} from "../../../types/academico";

// Importa las funciones utilitarias para calcular créditos.
import { sumCreditsByMateriaId, sumCreditsBySemester } from "@/types/credits";

// Define las propiedades (`props`) que el componente recibirá.
type Props = {
  studentToEdit: Estudiante | null; // Datos del estudiante si se está editando.
  onSave: (student: Estudiante) => void; // Función para guardar los cambios.
  onCancel: () => void; // Función para cancelar el formulario.
  currentAdminId?: string; // ID del administrador actual.
  escuelas: Escuela[];
  programas: Programa[];
  materias: Materia[];
  admins: AdminUser[];
};

// Componente principal del formulario.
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
  // Estado que gestiona los datos del formulario.
  // Se inicializa con los datos del estudiante a editar o con valores vacíos para uno nuevo.
  const [formData, setFormData] = useState<Estudiante>(
    studentToEdit || {
      id: Date.now().toString(),
      nombre: "",
      apellido: "",
      email: "",
      documento: "",
      escuelaId: 0,
      programaId: 0,
      semestre: 0, // Usado como FILTRO, no como un valor estático del estudiante.
      materiasAsignadas: [],
      programCode: undefined,
      createdByUserId: undefined,
      createdAt: undefined,
      totalCredits: undefined,
      creditosPorSemestre: undefined,
    },
  );

  /**
   * Programas disponibles según la escuela seleccionada.
   * Se memoriza para evitar re-cálculos innecesarios.
   */
  const programasDisponibles = useMemo(
    () => programas.filter((p) => p.escuelaId === Number(formData.escuelaId)),
    [formData.escuelaId],
  );

  /**
   * Materias disponibles según el programa y el semestre seleccionados.
   * El semestre actúa como un filtro dinámico.
   * Se memoriza para optimizar.
   */
  const materiasDisponibles = useMemo(
    () =>
      materias.filter(
        (m) =>
          m.programaId === Number(formData.programaId) &&
          (Number(formData.semestre) === 0 ||
            m.semestre === Number(formData.semestre)),
      ),
    [formData.programaId, formData.semestre],
  );

  /**
   * Créditos totales y por semestre de las materias seleccionadas.
   * Se calculan y memorizan en tiempo real.
   */
  const creditosPorSemestre = useMemo(
    () => sumCreditsBySemester(formData.materiasAsignadas, materias),
    [formData.materiasAsignadas],
  );
  const totalCreditos = useMemo(
    () => sumCreditsByMateriaId(formData.materiasAsignadas, materias),
    [formData.materiasAsignadas],
  );

  /**
   * Manejador de cambios para los inputs y selects.
   * Actualiza el estado del formulario (`formData`).
   */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    const numericFields = new Set(["escuelaId", "programaId", "semestre"]);
    const parsed = numericFields.has(name) ? Number(value) : value;

    let next = { ...formData, [name]: parsed };

    // Lógica para reiniciar campos dependientes cuando se cambia una opción superior.
    if (name === "escuelaId") {
      next = { ...next, programaId: 0, semestre: 0, materiasAsignadas: [] };
    }
    if (name === "programaId") {
      next = { ...next, semestre: 0, materiasAsignadas: [] };
    }
    // El cambio de semestre ahora solo filtra, no borra las materias seleccionadas.
    setFormData(next);
  };

  /**
   * Manejador para agregar o quitar materias de la lista de asignadas.
   */
  const handleMateriaToggle = (materiaId: string) => {
    const isSelected = formData.materiasAsignadas.includes(materiaId);
    const nuevas = isSelected
      ? formData.materiasAsignadas.filter((id) => id !== materiaId)
      : [...formData.materiasAsignadas, materiaId];
    setFormData({ ...formData, materiasAsignadas: nuevas });
  };

  /**
   * Manejador para el envío del formulario.
   * Prepara los datos finales (creador, fecha, créditos) antes de llamar a `onSave`.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const adminId = currentAdminId || "a1";
    const nowIso = new Date().toISOString();

    const payload: Estudiante = {
      ...formData,
      createdByUserId: formData.createdByUserId || adminId,
      createdAt: formData.createdAt || nowIso,
      totalCredits: sumCreditsByMateriaId(formData.materiasAsignadas, materias),
      creditosPorSemestre: sumCreditsBySemester(
        formData.materiasAsignadas,
        materias,
      ),
    };

    onSave(payload);
  };

  return (
    // Contenedor principal del modal, animado con Framer Motion.
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        // Animación de entrada y salida del modal.
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Encabezado del modal */}
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <h2 className="text-2xl font-bold text-white">
            {studentToEdit ? "Editar Estudiante" : "Registrar Nuevo Estudiante"}
          </h2>
          {/* Botón de cerrar */}
          <button
            onClick={onCancel}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="max-h-[80vh] overflow-y-auto p-6"
        >
          {/* Campos de información básica */}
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

            {/* Selectores de Escuela, Programa y Semestre */}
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
                Todos los semestres
              </option>
              {[...Array(10).keys()].map((i) => (
                <option key={i + 1} value={i + 1} className="text-black">
                  Semestre {i + 1}
                </option>
              ))}
            </select>
          </div>

          {/* Sección de asignación de materias y contadores */}
          {materiasDisponibles.length > 0 && (
            <div className="mt-6 border-t border-slate-800 pt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">
                  Asignar Materias
                </h3>
                {/* Visualización de los créditos por semestre y totales. */}
                <div className="flex flex-wrap items-center gap-2">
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

              {/* Lista de materias disponibles */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {materiasDisponibles.map((materia) => {
                  const checked = formData.materiasAsignadas.includes(
                    materia.id,
                  );
                  return (
                    // Etiqueta que actúa como un botón de selección.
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

          {/* Botones de acción del formulario */}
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
              className="rounded-lg bg-cyan-500 px-6 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              // El botón se deshabilita si los campos obligatorios están vacíos.
              disabled={
                !formData.nombre ||
                !formData.apellido ||
                !formData.email ||
                !formData.documento ||
                !formData.escuelaId ||
                !formData.programaId ||
                formData.materiasAsignadas.length === 0
              }
            >
              Guardar Cambios
            </button>
          </div>

          {/* Información del creador (solo para visualización) */}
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
