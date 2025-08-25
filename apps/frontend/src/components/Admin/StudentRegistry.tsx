import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
// Importamos los datos y tipos necesarios
import { escuelas, programas, materias, type Materia } from "@/types/mockData";
import kun from "@/assets/images/Feliz.svg";
// Asegúrate de que la ruta a tu imagen sea correcta
// import RobotKun from '../../../assets/images/Robot.svg';

// --- Componente para una fila de materia en la vista previa ---
const PreviewSubjectRow = ({
  code,
  name,
  credits,
}: {
  code: string;
  name: string;
  credits: number;
}) => (
  <div className="grid grid-cols-3 gap-4 text-sm py-2 border-b border-slate-200">
    <span className="text-gray-600">{code}</span>
    <span className="font-medium text-gray-800 col-span-1">{name}</span>
    <span className="text-right font-semibold text-gray-800">{credits}</span>
  </div>
);

// --- Componente Principal del Registro de Estudiante ---
const StudentRegistry = () => {
  // Estado para los datos del formulario
  const [formData, setFormData] = useState({
    
    cedula: "",
    nombre: "",
    correo: "",
    escuelaId: "",
    programaId: "",
    semestre: "",
  });
  const [errors, setErrors] = useState({
    cedula: '',
    nombre:'',
    correo: '',
    escuelaId: '',
    programaId: '',
    semestre: '',
});



  // Estado para los datos que se mostrarán en la vista previa
  const [previewData, setPreviewData] = useState(formData);
  const [materiasPreview, setMateriasPreview] = useState<Materia[]>([]);

  // Manejador para actualizar el estado del formulario
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));

    // Limpia el error del campo que se está editando
    if (errors[name as keyof typeof errors]) {
        setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Lógica para reiniciar selects (se queda igual)
    if (name === 'escuelaId') {
        setFormData(prev => ({ ...prev, escuelaId: value, programaId: '', semestre: '' }));
    } else if (name === 'programaId') {
        setFormData(prev => ({ ...prev, programaId: value, semestre: '' }));
    }
};

  /*const validateCedula = () => {
    const cedulaIsValid = /^[0-9]+$/.test(formData.cedula);
    if (!cedulaIsValid && formData.cedula !== '') {
        setErrors({ ...errors, cedula: 'Solo se permiten valores numéricos.' });
        return false;
    }
    setErrors({ ...errors, cedula: '' }); // Limpia el error si es válido
    return true;
};

const validateCorreo = () => {
    // Revisa si el campo no está vacío y si NO termina con el dominio correcto
    if (formData.correo !== '' && !formData.correo.endsWith('@cun.edu.co')) {
        setErrors(prev => ({ ...prev, correo: 'El correo debe ser institucional (@cun.edu.co).' }));
        return false;
    }
    setErrors(prev => ({ ...prev, correo: '' })); // Limpia el error si es válido
    return true;
};*/
const validateForm = () => {
    // Creamos un objeto temporal para los nuevos errores
    const newErrors = { cedula: '', nombre: '', correo: '', escuelaId: '', programaId: '', semestre: '' };
    let isValid = true;

    // 1. Validamos que ningún campo esté vacío
    if (!formData.cedula) { newErrors.cedula = 'La cédula es requerida.'; isValid = false; }
    if (!formData.nombre) { newErrors.nombre = 'El nombre es requerido.'; isValid = false; }
    if (!formData.correo) { newErrors.correo = 'El correo es requerido.'; isValid = false; }
    if (!formData.escuelaId) { newErrors.escuelaId = 'Seleccione una escuela.'; isValid = false; }
    if (!formData.programaId) { newErrors.programaId = 'Seleccione un programa.'; isValid = false; }
    if (!formData.semestre) { newErrors.semestre = 'Seleccione un semestre.'; isValid = false; }

    // 2. Hacemos las validaciones específicas (si el campo no está vacío)
    if (formData.cedula && !/^[0-9]+$/.test(formData.cedula)) {
        newErrors.cedula = 'Solo se permiten valores numéricos.';
        isValid = false;
    }
    if (formData.correo && !formData.correo.endsWith('@cun.edu.co')) {
        newErrors.correo = 'El correo debe ser institucional (@cun.edu.co).';
        isValid = false;
    }

    // 3. Actualizamos el estado de errores y devolvemos si el formulario es válido
    setErrors(newErrors);
    return isValid;
};
  // Manejador para el botón "Agregar"
  const handleAgregar = () => {
    // Si la validación general falla, se detiene aquí.
    if (!validateForm()) {
        return;
    }
    setPreviewData(formData);
    // Filtramos las materias para la vista previa
    if (formData.programaId && formData.semestre) {
      const materiasFiltradas = materias.filter(
        (m) =>
          m.programaId === Number(formData.programaId) &&
          m.semestre === Number(formData.semestre)
      );
      setMateriasPreview(materiasFiltradas);
    }
    
    console.log("Datos agregados:", formData);
    
  };

  // Lógica para filtrar los selects
  const programasFiltrados = formData.escuelaId
    ? programas.filter((p) => p.escuelaId === Number(formData.escuelaId))
    : [];
  const semestresDisponibles = formData.programaId
    ? [
        ...new Set(
          materias
            .filter((m) => m.programaId === Number(formData.programaId))
            .map((m) => m.semestre)
        ),
      ].sort((a, b) => a - b)
    : [];

  // Lógica para obtener los nombres para la vista previa
  const escuelaSeleccionada = previewData.escuelaId
    ? escuelas.find((e) => e.id === Number(previewData.escuelaId))?.nombre
    : "[Escuela]";
  const programaSeleccionado = previewData.programaId
    ? programas.find((p) => p.id === Number(previewData.programaId))?.nombre
    : "[Programa]";

  return (
    <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Columna Izquierda: Formulario */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 space-y-6 border">
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Cédula
          </label>
          {errors.cedula && <p className="text-red-500 text-xs mb-1">{errors.cedula}</p>}
              {errors.nombre && <p className="text-red-500 text-xs mb-1">{errors.nombre}</p>}

          <input
            
            name="cedula"
            value={formData.cedula}
            onChange={handleChange}
            type="text"
            className={`w-full bg-slate-900/70 border rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 ${errors.cedula ? 'border-red-500' : 'border-slate-600'}`}          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Nombres y apellidos
          </label>
              {errors.nombre && <p className="text-red-500 text-xs mb-1">{errors.nombre}</p>}

          <input
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            type="text"
            className="w-full bg-slate-900/70 border border-slate-600 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            correo
          </label>
              {errors.nombre && <p className="text-red-500 text-xs mb-1">{errors.nombre}</p>}


          <input
            name="correo"
            value={formData.correo}
            onChange={handleChange}
            type="email"
            className={`w-full bg-slate-900/70 border rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 ${errors.correo ? 'border-red-500' : 'border-slate-600'}`}
            
          />
          
        </div>
        <div className="relative">
          <label className="text-sm font-medium text-gray-300 mb-2 block">
            Escuela
          </label>
              {errors.nombre && <p className="text-red-500 text-xs mb-1">{errors.nombre}</p>}

          <select
            name="escuelaId"
            value={formData.escuelaId}
            onChange={handleChange}
            className="w-full appearance-none bg-slate-900/70 border border-slate-600 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">Seleccionar escuela...</option>
            {escuelas.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
          </select>
          <FiChevronDown className="pointer-events-none absolute top-10 right-4 text-gray-400" />
        </div>
        <div className="grid grid-cols-2 gap-4 ">
          <div className="relative">
            <label className="text-sm font-medium text-gray-300 mb-2 block">
              Programa académico
            </label>
            <select
              name="programaId"
              value={formData.programaId}
              onChange={handleChange}
              disabled={!formData.escuelaId}
              className="w-full appearance-none bg-slate-900/70 border border-slate-600 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-50"
            >
              <option value="">Seleccionar...</option>
              {programasFiltrados.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
            <FiChevronDown className="pointer-events-none absolute top-10 right-4 text-gray-400" />
          </div>
          <div className="relative">
            <label className="text-sm font-medium text-gray-300 mb-2 block">
              Semestre
            </label>
            <select
              name="semestre"
              value={formData.semestre}
              onChange={handleChange}
              disabled={!formData.programaId}
              className="w-full appearance-none bg-slate-900/70 border border-slate-600 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-50"
            >
              <option value="">Seleccionar...</option>
              {semestresDisponibles.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <FiChevronDown className="pointer-events-none absolute top-10 right-4 text-gray-400" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 pt-4">
          <button
            type="button"
            onClick={handleAgregar}
            className="py-3 px-4 rounded-lg font-bold bg-[#006CF8] text-white hover:bg-white transition-colors"
          >
            Agregar
          </button>
          <button
            type="button"
            className="py-3 px-4 rounded-lg font-bold bg-[#006CF8] text-white hover:bg-amber-400 transition-colors"
          >
            Editar
          </button>
          <button
            type="button"
            className="py-3 px-4 rounded-lg font-bold bg-[#006CF8] text-white hover:bg-amber-400 transition-colors"
          >
            Eliminar
          </button>
        </div>
        <button
          type="button"
          className="w-full py-3 px-4 rounded-lg font-bold bg-[#006CF8] text-white hover:bg-amber-400 transition-colors"
        >
          Buscar
        </button>
      </div>
      <div>
        <div className="bg-white rounded-2xl p-6 text-slate-800 space-y-4 max-w-4xl mx-auto">
          {/* Contenedor principal:
      - Por defecto (móvil): apila los elementos en columna (flex-col) y los centra.
      - En pantallas medianas y más grandes (md:): los pone en fila (flex-row).
    */}
          <div className="flex flex-col md:flex-row md:items-start md:gap-8">
            {/*
          Imagen:
          - Móvil: tamaño más pequeño (w-32 h-32) y centrada (mx-auto).
          - Desktop (md:): tamaño más grande (w-48 h-48) y sin margen automático.
          - flex-shrink-0: evita que la imagen se encoja.
        */}
            <div className="w-32 h-32 md:w-70 md:h-70 mx-auto md:mx-0 bg-slate-100 rounded-lg flex-shrink-0">
              {
                <img
                  src={kun}
                  alt="Avatar Robot"
                  className="w-full h-full rounded-lg"
                />
              }
            </div>

            {/* Contenedor del texto:
          - Móvil: añade un margen superior (mt-6) para separarse de la imagen.
          - Desktop (md:): resetea el margen superior.
          - flex-grow: permite que ocupe el espacio restante.
        */}
            <div className="mt-6 md:mt-0 flex-grow">
              <div className="flex-grow space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-2xl font-bold">
                    {previewData.nombre || "Nombres y Apellidos"}
                  </h3>
                </div>
                <p className="text-gray-500">
                  {previewData.correo || "correo@ejemplo.com"}
                </p>
                <p className="text-gray-500 text-sm">
                  {previewData.cedula || "Cédula del estudiante"}
                </p>

                {/* Caja interior:
                  - Se elimina el ancho fijo (w-70) para que ocupe el 100% de su contenedor.
                */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 w-full">
                  <h4 className="font-bold text-lg">{escuelaSeleccionada}</h4>
                  <p className="text-gray-600">{programaSeleccionado}</p>
                  <p className="text-gray-500 text-sm">
                    {previewData.semestre
                      ? `Semestre ${previewData.semestre}`
                      : "[Semestre]"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Columna Derecha: Vista Previa */}

        <div className="bg-white rounded-2xl p-6 text-slate-800 space-y-4 mt-20">
          <div className="grid grid-cols-3 gap-4 text-sm font-bold text-gray-500 px-2">
            <span>Código materia</span>
            <span>Nombre materia</span>
            <span className="text-right">Créditos</span>
          </div>
          <div className="mt-2 space-y-1 px-2">
            {materiasPreview.length > 0 ? (
              materiasPreview.map((m) => (
                <PreviewSubjectRow
                  key={m.id}
                  code={m.codigo}
                  name={m.nombre}
                  credits={m.creditos}
                />
              ))
            ) : (
              <p className="text-center text-gray-400 py-4">
                Las materias aparecerán aquí.
              </p>
            )}
          </div>
          <div className="flex justify-end items-center mt-4 text-sm">
            <span className="text-gray-500 mr-4">Semestre</span>
            <span className="font-bold bg-gray-200 px-3 py-1 rounded">
              {previewData.semestre || "X"} de 9
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default StudentRegistry;
