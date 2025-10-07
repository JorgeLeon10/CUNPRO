// apps/frontend/src/types/exportExcel.ts

// Tipos de exceljs para que TS tenga IntelliSense sin cargar el módulo aún
import type * as ExcelJSTypes from "exceljs";
import type { Workbook, Worksheet, Cell } from "exceljs";

import { saveAs } from "file-saver";
import { PROGRAM_LABEL } from "@/types/academico";
import type {
  ProgramCode,
  Estudiante,
  Resultado,
  Materia,
  AdminUser,
} from "@/types/academico";

/** Carga dinámica de exceljs con typing fuerte (sin top-level await) */
async function loadExcel(): Promise<typeof ExcelJSTypes> {
  const mod = await import("exceljs");
  // Algunos bundlers exponen default; otros no. Normalizamos.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mod as any).default ?? mod;
}

/* =================== Tipos de filas =================== */
type RowEst = {
  studentId: string;
  nombre: string;
  email: string;
  programCode: string;
  programLabel: string;
  nota: number | string;
  aprobo: "Sí" | "No" | "Pendiente";
};

type RowMatEst = {
  materiaId: string | number;
  codigo: string;
  nombre: string;
  malla: string;
  creditos: number;
  semestre: number;
  nota: number | string;
  estado: "Aprobado" | "Reprobado" | "Pendiente";
};

/* ============================================================
   EXPORTAR XLSX: REPORTE DE UNA MATERIA
   Hoja 1: Materia   | Hoja 2: Estudiantes
   ============================================================ */
export async function exportMateriaReporteXLSX(
  materia: Materia,
  estudiantes: Estudiante[],
  resultados: Resultado[],
) {
  const ExcelJS = await loadExcel();

  const wb: Workbook = new ExcelJS.Workbook();
  wb.created = new Date();

  // ===== Hoja 1: Materia =====
  const wsInfo: Worksheet = wb.addWorksheet("Materia", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  wsInfo.columns = [
    { header: "Materia ID", key: "materiaId", width: 16 },
    { header: "Código", key: "codigo", width: 14 },
    { header: "Nombre", key: "nombre", width: 36 },
    { header: "Malla", key: "malla", width: 14 },
    { header: "Créditos", key: "creditos", width: 12 },
    { header: "Semestre", key: "semestre", width: 12 },
    { header: "Total Estudiantes", key: "totalEstudiantes", width: 18 },
  ];

  wsInfo.addRow({
    materiaId: materia.id,
    codigo: materia.codigo,
    nombre: materia.nombre,
    malla: materia.malla,
    creditos: materia.creditos,
    semestre: materia.semestre,
    totalEstudiantes: resultados.filter((r) => r.materiaId === materia.id)
      .length,
  });

  wsInfo.getRow(1).eachCell((cell: Cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF06B6D4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  // ===== Hoja 2: Estudiantes =====
  const wsStudents: Worksheet = wb.addWorksheet("Estudiantes", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  wsStudents.columns = [
    { header: "Estudiante ID", key: "studentId", width: 18 },
    { header: "Nombre", key: "nombre", width: 34 },
    { header: "Correo", key: "email", width: 36 },
    { header: "Programa (Código)", key: "programCode", width: 18 },
    { header: "Programa (Etiqueta)", key: "programLabel", width: 24 },
    { header: "Nota", key: "nota", width: 10 },
    { header: "¿Aprobó?", key: "aprobo", width: 12 },
  ];

  const rows: RowEst[] = resultados
    .filter((r) => r.materiaId === materia.id)
    .map((r) => {
      const st = estudiantes.find((e) => e.id === r.studentId);
      const code = (st?.programCode ?? "") as ProgramCode | "";
      const label = code ? (PROGRAM_LABEL[code] ?? "") : "";
      const isNumber = typeof r.nota === "number";
      const nota: number | string = isNumber
        ? Math.round(r.nota as number)
        : "—";
      const aprobo: RowEst["aprobo"] = isNumber
        ? (r.nota as number) >= 70
          ? "Sí"
          : "No"
        : "Pendiente";

      return {
        studentId: st?.id ?? "",
        nombre: st ? `${st.nombre} ${st.apellido}` : "",
        email: st?.email ?? "",
        programCode: st?.programCode ?? "",
        programLabel: label,
        nota,
        aprobo,
      };
    });

  wsStudents.addRows(rows);

  wsStudents.getRow(1).eachCell((cell: Cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF06B6D4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  wsStudents.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: wsStudents.columnCount },
  };

  rows.forEach((_, i) => {
    const rowIdx = i + 2; // datos desde la fila 2
    const cell = wsStudents.getCell(rowIdx, 7); // col 7 = ¿Aprobó?
    const val =
      typeof cell.value === "object"
        ? ""
        : (cell.value as string | number | undefined);
    if (val === "Sí")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE6F4EA" },
      };
    else if (val === "No")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFDE2E2" },
      };
    else if (val === "Pendiente")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFEF3C7" },
      };
  });

  const buffer = await wb.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `reporte_materia_${materia.codigo}.xlsx`,
  );
}

/* ============================================================
   EXPORTAR XLSX: REPORTE DE UN ESTUDIANTE
   Hoja 1: Perfil   | Hoja 2: Materias del estudiante
   ============================================================ */
export async function exportEstudianteReporteXLSX(
  estudiante: Estudiante,
  materias: Materia[],
  resultados: Resultado[],
  admins?: AdminUser[],
) {
  const ExcelJS = await loadExcel();

  const wb: Workbook = new ExcelJS.Workbook();
  wb.created = new Date();

  // ===== Hoja 1: Perfil =====
  const wsPerfil: Worksheet = wb.addWorksheet("Perfil", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  wsPerfil.columns = [
    { header: "ID", key: "id", width: 16 },
    { header: "Nombre", key: "nombre", width: 36 },
    { header: "Correo", key: "email", width: 36 },
    { header: "Documento", key: "documento", width: 18 },
    { header: "Programa (Código)", key: "programCode", width: 18 },
    { header: "Programa (Etiqueta)", key: "programLabel", width: 24 },
    { header: "Créditos Totales", key: "totalCreditos", width: 16 },
    { header: "Creado por", key: "creadoPor", width: 30 },
    { header: "Fecha creación", key: "creadoEn", width: 22 },
  ];

  const creador =
    admins?.find((a) => a.id === estudiante.createdByUserId) ?? null;
  const programLabel = estudiante.programCode
    ? (PROGRAM_LABEL[estudiante.programCode as keyof typeof PROGRAM_LABEL] ??
      "")
    : "";

  wsPerfil.addRow({
    id: estudiante.id,
    nombre: `${estudiante.nombre} ${estudiante.apellido}`,
    email: estudiante.email,
    documento: estudiante.documento ?? "",
    programCode: estudiante.programCode ?? "",
    programLabel,
    totalCreditos: estudiante.totalCredits ?? "",
    creadoPor: creador ? `${creador.name} <${creador.email}>` : "",
    creadoEn: estudiante.createdAt ?? "",
  });

  wsPerfil.getRow(1).eachCell((cell: Cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF06B6D4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  // ===== Hoja 2: Materias =====
  const wsMaterias: Worksheet = wb.addWorksheet("Materias", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  wsMaterias.columns = [
    { header: "Materia ID", key: "materiaId", width: 16 },
    { header: "Código", key: "codigo", width: 14 },
    { header: "Nombre", key: "nombre", width: 36 },
    { header: "Malla", key: "malla", width: 14 },
    { header: "Créditos", key: "creditos", width: 12 },
    { header: "Semestre", key: "semestre", width: 12 },
    { header: "Nota", key: "nota", width: 10 },
    { header: "Estado", key: "estado", width: 14 },
  ];

  const materiasAsignadas = materias.filter((m) =>
    (estudiante.materiasAsignadas ?? []).includes(m.id),
  );
  const resultadosDelEst = resultados.filter(
    (r) => String(r.studentId) === String(estudiante.id),
  );

  const rowsMat: RowMatEst[] = materiasAsignadas.map((m): RowMatEst => {
    const res = resultadosDelEst.find((r) => r.materiaId === m.id);
    const value = res?.nota;
    const isNumber = typeof value === "number";

    const nota: number | string = isNumber ? Math.round(value as number) : "—";
    const estado: RowMatEst["estado"] = isNumber
      ? (value as number) >= 70
        ? "Aprobado"
        : "Reprobado"
      : "Pendiente";

    return {
      materiaId: m.id,
      codigo: m.codigo,
      nombre: m.nombre,
      malla: String(m.malla),
      creditos: m.creditos,
      semestre: m.semestre,
      nota,
      estado,
    };
  });

  wsMaterias.addRows(rowsMat);

  wsMaterias.getRow(1).eachCell((cell: Cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF06B6D4" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });

  wsMaterias.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: wsMaterias.columnCount },
  };

  // Pintado suave por estado
  rowsMat.forEach((_, i) => {
    const rowIdx = i + 2;
    const cell = wsMaterias.getCell(rowIdx, 8); // col 8 = Estado
    const val =
      typeof cell.value === "object"
        ? ""
        : (cell.value as string | number | undefined);
    if (val === "Aprobado")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE6F4EA" },
      };
    else if (val === "Reprobado")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFDE2E2" },
      };
    else if (val === "Pendiente")
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFEF3C7" },
      };
  });

  const buffer = await wb.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `reporte_estudiante_${estudiante.id}.xlsx`,
  );
}
