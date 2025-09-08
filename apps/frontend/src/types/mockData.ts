// src/types/mockData.ts
import { FaBriefcase, FaCog, FaPalette, FaBalanceScale, FaChartLine, FaShieldAlt } from 'react-icons/fa';
import type { Escuela, Programa, Materia, Estudiante, Resultado } from './academico';

// --- DATOS DE ESCUELAS ---
export const escuelas: Escuela[] = [
    { id: 1, nombre: 'Transformación Empresarial', icono: FaBriefcase },
    { id: 2, nombre: 'Diseño y Comunicación', icono: FaPalette },
    { id: 3, nombre: 'Ingeniería', icono: FaCog },
    { id: 4, nombre: 'Ciencias Sociales y Gobierno', icono: FaBalanceScale },
    { id: 5, nombre: 'Ciencias de la Salud', icono: FaShieldAlt },
    { id: 6, nombre: 'Ciencias Económicas y Administrativas', icono: FaChartLine },
];


// --- DATOS DE PROGRAMAS ---
export const programas: Programa[] = [
    { id: 101, escuelaId: 1, nombre: 'Administración de empresas' },
    { id: 301, escuelaId: 3, nombre: 'Ingeniería de Software' },
    { id: 201, escuelaId: 2, nombre: 'Comunicación Social y Periodismo' },
    { id: 401, escuelaId: 4, nombre: 'Derecho' },
    { id: 501, escuelaId: 5, nombre: 'Medicina' },
    { id: 601, escuelaId: 6, nombre: 'Contaduría Pública' },
];


// --- DATOS DE MATERIAS ---
export const materias: Materia[] = [
    // Administración - Semestre 1
    { id: 'AEDO4-1', programaId: 101, semestre: 1, nombre: 'Fundamentos de mercadeo', malla: 15, codigo: 'AED01', creditos: 3, preguntas: 30 },
    { id: 'AED01-1', programaId: 101, semestre: 1, nombre: 'Fundamentos de administración', malla: 15, codigo: 'AED02', creditos: 2, preguntas: 24 },
    { id: 'AE001-1', programaId: 101, semestre: 1, nombre: 'Lógica para ciencias administrativas', malla: 15, codigo: 'AED03', creditos: 2, preguntas: 24 },
    
    // Administración - Semestre 2
    { id: 'AED05-2', programaId: 101, semestre: 2, nombre: 'Procesos administrativos', malla: 15, codigo: 'AED05', creditos: 3, preguntas: 30 },
    { id: 'AED06-2', programaId: 101, semestre: 2, nombre: 'Tecnologías aplicadas', malla: 15, codigo: 'AED06', creditos: 2, preguntas: 24 },

    // Ingeniería de Software - Semestre 1
    { id: 'ISE01-1', programaId: 301, semestre: 1, nombre: 'Introducción a la programación', malla: 16, codigo: 'ISE01', creditos: 4, preguntas: 40 },
    { id: 'ISE02-1', programaId: 301, semestre: 1, nombre: 'Lógica computacional', malla: 16, codigo: 'ISE02', creditos: 3, preguntas: 30 },
    { id: 'ISE03-1', programaId: 301, semestre: 1, nombre: 'Matemáticas discretas', malla: 16, codigo: 'ISE03', creditos: 3, preguntas: 30 },

    // Ingeniería de Software - Semestre 2
    { id: 'ISE04-2', programaId: 301, semestre: 2, nombre: 'Estructuras de datos', malla: 16, codigo: 'ISE04', creditos: 4, preguntas: 40 },
    { id: 'ISE05-2', programaId: 301, semestre: 2, nombre: 'Programación orientada a objetos', malla: 16, codigo: 'ISE05', creditos: 4, preguntas: 40 },
    { id: 'ISE06-2', programaId: 301, semestre: 2, nombre: 'Bases de datos I', malla: 16, codigo: 'ISE06', creditos: 3, preguntas: 30 },

    // Comunicación Social - Semestre 1
    { id: 'CSJ01-1', programaId: 201, semestre: 1, nombre: 'Teorías de la comunicación', malla: 17, codigo: 'CSJ01', creditos: 3, preguntas: 30 },
    { id: 'CSJ02-1', programaId: 201, semestre: 1, nombre: 'Redacción periodística', malla: 17, codigo: 'CSJ02', creditos: 2, preguntas: 24 },
    { id: 'CSJ03-1', programaId: 201, semestre: 1, nombre: 'Historia del periodismo', malla: 17, codigo: 'CSJ03', creditos: 2, preguntas: 24 },
];


export const estudiantes: Estudiante[] = [
    {
        id: '1202040',
        nombre: 'Juan Pablo',
        apellido: 'Torres',
        email: 'Juan_PabloT@cun.edu.co',
        documento: '1010202030',
        escuelaId: 1,
        programaId: 101,
        semestre: 1,
        materiasAsignadas: ['AEDO4-1', 'AE001-1'],
    },
    {
        id: '1202041',
        nombre: 'Ana María',
        apellido: 'Rojas',
        email: 'Ana_MariaR@cun.edu.co',
        documento: '1030405060',
        escuelaId: 1,
        programaId: 101,
        semestre: 2,
        materiasAsignadas: ['AED06-2'],
    },
    {
        id: '1202042',
        nombre: 'Carlos Andrés',
        apellido: 'Pérez',
        email: 'Carlos_Perez@cun.edu.co',
        documento: '1020304050',
        escuelaId: 3,
        programaId: 301,
        semestre: 1,
        materiasAsignadas: ['ISE01-1', 'ISE02-1', 'ISE03-1'],
    },
    {
        id: '1202043',
        nombre: 'Laura Sofía',
        apellido: 'González',
        email: 'Laura_Gonzalez@cun.edu.co',
        documento: '1040506070',
        escuelaId: 3,
        programaId: 301,
        semestre: 2,
        materiasAsignadas: ['ISE04-2', 'ISE05-2'],
    },
    {
        id: '1202044',
        nombre: 'Daniel Felipe',
        apellido: 'Sánchez',
        email: 'Daniel_S@cun.edu.co',
        documento: '1050607080',
        escuelaId: 2,
        programaId: 201,
        semestre: 1,
        materiasAsignadas: ['CSJ01-1', 'CSJ02-1'],
    },
    {
        id: '1202045',
        nombre: 'Valeria',
        apellido: 'Ramírez',
        email: 'Valeria_R@cun.edu.co',
        documento: '1060708090',
        escuelaId: 4,
        programaId: 401,
        semestre: 1,
        materiasAsignadas: [],
    },
    {
        id: '1202046',
        nombre: 'Miguel Ángel',
        apellido: 'Díaz',
        email: 'Miguel_Diaz@cun.edu.co',
        documento: '1070809100',
        escuelaId: 5,
        programaId: 501,
        semestre: 1,
        materiasAsignadas: [],
    },
    {
        id: '1202047',
        nombre: 'Sofía',
        apellido: 'Castro',
        email: 'Sofia_C@cun.edu.co',
        documento: '1080910110',
        escuelaId: 6,
        programaId: 601,
        semestre: 1,
        materiasAsignadas: [],
    },
    {
        id: '1202048',
        nombre: 'Felipe',
        apellido: 'Moreno',
        email: 'Felipe_Moreno@cun.edu.co',
        documento: '1090102030',
        escuelaId: 1,
        programaId: 101,
        semestre: 1,
        materiasAsignadas: ['AEDO4-1', 'AED01-1'],
    },
    {
        id: '1202049',
        nombre: 'Camila',
        apellido: 'Vásquez',
        email: 'Camila_V@cun.edu.co',
        documento: '1100203040',
        escuelaId: 3,
        programaId: 301,
        semestre: 1,
        materiasAsignadas: ['ISE01-1', 'ISE02-1'],
    },
];

export const resultados: Resultado[] = [
    // Resultados para 'Fundamentos de mercadeo' (AEDO4-1)
    { id: 'res-001', studentId: '1202040', materiaId: 'AEDO4-1', nota: 85 }, // Juan Pablo Torres
    
    // Resultados para 'Lógica para ciencias administrativas' (AE001-1)
    { id: 'res-002', studentId: '1202040', materiaId: 'AE001-1', nota: 92 }, // Juan Pablo Torres

    // Resultados para 'Tecnologías aplicadas' (AED06-2)
    { id: 'res-003', studentId: '1202041', materiaId: 'AED06-2', nota: 65 }, // Ana María Rojas
    
    // Resultados para 'Introducción a la programación' (ISE01-1)
    { id: 'res-004', studentId: '1202042', materiaId: 'ISE01-1', nota: 78 }, // Carlos Andrés Pérez
    
    // Resultados para 'Lógica computacional' (ISE02-1)
    { id: 'res-005', studentId: '1202042', materiaId: 'ISE02-1', nota: 88 }, // Carlos Andrés Pérez
    
    // Resultados para 'Matemáticas discretas' (ISE03-1)
    { id: 'res-006', studentId: '1202042', materiaId: 'ISE03-1', nota: 95 }, // Carlos Andrés Pérez

    // Resultados para 'Estructuras de datos' (ISE04-2)
    { id: 'res-007', studentId: '1202043', materiaId: 'ISE04-2', nota: 81 }, // Laura Sofía González
    
    // Resultados para 'Programación orientada a objetos' (ISE05-2)
    { id: 'res-008', studentId: '1202043', materiaId: 'ISE05-2', nota: 75 }, // Laura Sofía González

    // Resultados para 'Teorías de la comunicación' (CSJ01-1)
    { id: 'res-009', studentId: '1202044', materiaId: 'CSJ01-1', nota: 90 }, // Daniel Felipe Sánchez

    // Resultados para 'Redacción periodística' (CSJ02-1)
    { id: 'res-010', studentId: '1202044', materiaId: 'CSJ02-1', nota: 83 }, // Daniel Felipe Sánchez

    // Resultados para 'Fundamentos de mercadeo' (AEDO4-1) - Felipe Moreno
    { id: 'res-011', studentId: '1202048', materiaId: 'AEDO4-1', nota: 72 }, 
    
    // Resultados para 'Fundamentos de administración' (AED01-1) - Felipe Moreno
    { id: 'res-012', studentId: '1202048', materiaId: 'AED01-1', nota: 89 }, 
];