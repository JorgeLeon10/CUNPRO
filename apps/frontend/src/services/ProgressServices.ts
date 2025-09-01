// src/services/dashboardService.ts
import type { AcademicDataResponse } from "../types/progreso";

/**
 * Obtiene los datos de progreso académico desde el backend.
 * @returns Una promesa que resuelve con los datos académicos del estudiante.
 */
export const fetchAcademicData = (): Promise<AcademicDataResponse> => {
  console.log("Solicitando datos al servicio...");

  // TODO: AQUÍ IRÁ TU LLAMADA REAL AL BACKEND
  // Cuando tengas tu API, reemplaza la simulación de abajo por algo como esto:
  /*
  return fetch('https://api.tu-universidad.com/academic-progress/student/123')
    .then(response => {
      if (!response.ok) {
        throw new Error('La respuesta del servidor no fue exitosa');
      }
      return response.json();
    })
    .catch(error => {
      console.error("Error al obtener datos del backend:", error);
      throw error; // Propaga el error para que el componente lo maneje
    });
  */

  // --- SIMULACIÓN DE RESPUESTA DE API ---
  const mockApiResponse: AcademicDataResponse = {
    student: {
      name: "Paula Camila",
      lastName: "Lopez Caro",
      fullName: "Paula Camila Lopez Caro",
      progress: 50,
      approvedSubjects: 12,
      credits: "120/155",
      performance: "Alto",
    },
    coursesBySemester: {
      "1": [
        {
          name: "Cultura y sociedad",
          progressValue: 100,
          averageGrade: 4.8,
          status: "Aprobado",
        },
        {
          name: "Herramientas de programación",
          progressValue: 100,
          averageGrade: 5.0,
          status: "Aprobado",
        },
        {
          name: "Introducción a procesos",
          progressValue: 100,
          averageGrade: 4.2,
          status: "Aprobado",
        },
        {
          name: "Matemáticas operativas",
          progressValue: 100,
          averageGrade: 4.5,
          status: "Aprobado",
        },
        {
          name: "Teoría de las organizaciones",
          progressValue: 100,
          averageGrade: 3.8,
          status: "Aprobado",
        },
      ],
      "2": [
        {
          name: "Álgebra Lineal",
          progressValue: 100,
          averageGrade: 4.1,
          status: "Aprobado",
        },
        {
          name: "Programación Orientada a Objetos",
          progressValue: 100,
          averageGrade: 3.9,
          status: "Aprobado",
        },
        {
          name: "Física Mecánica",
          progressValue: 100,
          averageGrade: 3.5,
          status: "Aprobado",
        },
      ],
      "3": [
        {
          name: "Fundamentos de economía",
          progressValue: 70,
          averageGrade: 4.2,
          status: "En curso",
        },
        {
          name: "Contabilidad básica",
          progressValue: 95,
          averageGrade: 4.8,
          status: "Aprobado",
        },
        {
          name: "Fundamentos de administración",
          progressValue: 30,
          averageGrade: 2.5,
          status: "En riesgo",
        },
        {
          name: "Fundamentos de mercadeo",
          progressValue: 85,
          averageGrade: 4.0,
          status: "En curso",
        },
        {
          name: "Habilidades comunicativas",
          progressValue: 100,
          averageGrade: 5.0,
          status: "Aprobado",
        },
        {
          name: "Información y convergencia tecnológica",
          progressValue: 60,
          averageGrade: 3.8,
          status: "En curso",
        },
        {
          name: "Lógica para ciencias administrativas",
          progressValue: 25,
          averageGrade: 2.1,
          status: "En riesgo",
        },
      ],
      "4": [
        {
          name: "Estadística Inferencial",
          progressValue: 90,
          averageGrade: 4.5,
          status: "Aprobado",
        },
        {
          name: "Bases de Datos",
          progressValue: 65,
          averageGrade: 3.5,
          status: "En curso",
        },
        {
          name: "Microeconomía",
          progressValue: 80,
          averageGrade: 4.0,
          status: "En curso",
        },
      ],
      "5": [
        {
          name: "Ingeniería de Software I",
          progressValue: 55,
          averageGrade: 3.3,
          status: "En curso",
        },
        {
          name: "Sistemas Operativos",
          progressValue: 40,
          averageGrade: 3.1,
          status: "En curso",
        },
        {
          name: "Macroeconomía",
          progressValue: 75,
          averageGrade: 3.8,
          status: "En curso",
        },
      ],
      "6": [
        {
          name: "Redes de Computadores",
          progressValue: 20,
          averageGrade: 2.8,
          status: "En riesgo",
        },
        {
          name: "Ingeniería Económica",
          progressValue: 60,
          averageGrade: 3.6,
          status: "En curso",
        },
        {
          name: "Legislación Comercial",
          progressValue: 85,
          averageGrade: 4.1,
          status: "En curso",
        },
      ],
      "7": [
        {
          name: "Inteligencia Artificial",
          progressValue: 15,
          averageGrade: 3.0,
          status: "En riesgo",
        },
        {
          name: "Gerencia de Proyectos",
          progressValue: 50,
          averageGrade: 3.4,
          status: "En curso",
        },
        {
          name: "Electiva Profesional I",
          progressValue: 45,
          averageGrade: 3.9,
          status: "En curso",
        },
      ],
      "8": [
        {
          name: "Sistemas Distribuidos",
          progressValue: 0,
          averageGrade: 0.0,
          status: "En curso",
        },
        {
          name: "Auditoría de Sistemas",
          progressValue: 0,
          averageGrade: 0.0,
          status: "En curso",
        },
        {
          name: "Práctica Profesional",
          progressValue: 10,
          averageGrade: 4.5,
          status: "En curso",
        },
      ],
      "9": [
        {
          name: "Trabajo de Grado",
          progressValue: 5,
          averageGrade: 4.0,
          status: "En curso",
        },
        {
          name: "Electiva Profesional II",
          progressValue: 0,
          averageGrade: 0.0,
          status: "En curso",
        },
      ],
    },
    announcements: [
      {
        title: "Nuevas fechas de inscripción",
        description: "Revisa el calendario académico.",
        url: "https://placehold.co/1200x600/3b82f6/FFFFFF?text=Inscripciones",
      },
      {
        title: "Taller de Habilidades Blandas",
        description: "Potencia tu perfil profesional.",
        url: "https://placehold.co/1200x600/ec4899/FFFFFF?text=Taller",
      },
    ],
    performanceData: [
      { label: "Cálculo", value: 85 },
      { label: "Lógica", value: 70 },
      { label: "Programación", value: 65 },
      { label: "Geometría", value: 90 },
      { label: "Álgebra", value: 75 },
    ],
  };

  // Simulamos un retraso de red de 1.5 segundos
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockApiResponse);
    }, 1500);
  });
};
