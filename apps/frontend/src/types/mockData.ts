import { FaBriefcase, FaCog } from 'react-icons/fa';

// --- TIPOS DE DATOS ---
export type Escuela = { id: number; nombre: string; icono: React.ElementType; };
export type Programa = { id: number; escuelaId: number; nombre: string; };
export type Materia = { id: string; programaId: number; semestre: number; nombre: string; malla: number; codigo: string; creditos: number; preguntas: number; };
export type Estudiante = { id: string; nombre: string; correo: string; semestre: number; codigoMateria: string; };

// --- DATOS EXPORTADOS ---
export const escuelas: Escuela[] = [ 
    { id: 1, nombre: 'Transformación Empresarial', icono: FaBriefcase }, 
    { id: 3, nombre: 'Ingeniería', icono: FaCog }, 
];

export const programas: Programa[] = [ 
    { id: 101, escuelaId: 1, nombre: 'Administración de empresas' }, 
    { id: 301, escuelaId: 3, nombre: 'Ingeniería de Software' }, 
];

export const materias: Materia[] = [ 
    // Semestre 1
    { id: 'AEDO4-1', programaId: 101, semestre: 1, nombre: 'Fundamentos de mercadeo', malla: 15, codigo: 'AED01', creditos: 3, preguntas: 30 }, 
    { id: 'AED01-1', programaId: 101, semestre: 1, nombre: 'Fundamentos de administración', malla: 15, codigo: 'AED02', creditos: 2, preguntas: 24 }, 
    { id: 'AE001-1', programaId: 101, semestre: 1, nombre: 'Lógica para ciencias administrativas', malla: 15, codigo: 'AED03', creditos: 2, preguntas: 24 }, 
    { id: 'AED02-1', programaId: 101, semestre: 1, nombre: 'Contabilidad básica', malla: 15, codigo: 'CAL01', creditos: 2, preguntas: 24 }, 
    { id: 'AED03-1', programaId: 101, semestre: 1, nombre: 'Fundamentos de economía', malla: 15, codigo: 'EST01', creditos: 2, preguntas: 24 }, 
    { id: 'TI010-1', programaId: 101, semestre: 1, nombre: 'Informática y convergencia tecnológica', malla: 15, codigo: 'ISF01', creditos: 2, preguntas: 24 }, 
    { id: 'DBC06-1', programaId: 101, semestre: 1, nombre: 'Habilidades comunicativas', malla: 15, codigo: 'ISF02', creditos: 2, preguntas: 24 }, 
    
    // Semestre 2
    { id: 'AED05-2', programaId: 101, semestre: 2, nombre: 'Procesos administrativos', malla: 15, codigo: 'AED05', creditos: 3, preguntas: 30 }, 
    { id: 'AED06-2', programaId: 101, semestre: 2, nombre: 'Tecnologías aplicadas a la administración', malla: 15, codigo: 'AED06', creditos: 2, preguntas: 24 }, 
    { id: '61253-2', programaId: 101, semestre: 2, nombre: 'Costos y presupuestos', malla: 15, codigo: '61253', creditos: 3, preguntas: 30 }, 
    { id: 'AED08-2', programaId: 101, semestre: 2, nombre: 'Gestión por procesos', malla: 15, codigo: 'AED08', creditos: 2, preguntas: 24 }, 
    { id: 'AED09-2', programaId: 101, semestre: 2, nombre: 'Derecho laboral', malla: 15, codigo: 'AED09', creditos: 2, preguntas: 24 }, 
    { id: 'AE002-2', programaId: 101, semestre: 2, nombre: 'Estadística descriptiva para ciencias administrativas', malla: 15, codigo: 'AE002', creditos: 2, preguntas: 24 }, 
    { id: 'AEED01-2', programaId: 101, semestre: 2, nombre: 'Electiva complementaria I: Coworking', malla: 15, codigo: 'AEED01', creditos: 2, preguntas: 24 }, 

    // Semestre 3
    { id: 'AED10-3', programaId: 101, semestre: 3, nombre: 'Legislación comercial', malla: 15, codigo: 'AEED01', creditos: 2, preguntas: 24 }, 
    { id: 'AEP01-3', programaId: 101, semestre: 3, nombre: 'Estadística inferencial', malla: 15, codigo: 'AEED01', creditos: 2, preguntas: 24 }, 
    { id: 'AED11-3', programaId: 101, semestre: 3, nombre: 'Procesos de la producción y operaciones', malla: 15, codigo: 'AEED01', creditos: 3, preguntas: 30 }, 
    { id: 'AEE05-3', programaId: 101, semestre: 3, nombre: 'Electiva complementaria II: Branding', malla: 15, codigo: 'AEED01', creditos: 2, preguntas: 24 }, 
    { id: 'AED12-3', programaId: 101, semestre: 3, nombre: 'Procesos de capital humano', malla: 15, codigo: 'AEED01', creditos: 2, preguntas: 24 }, 
];

// 👇 NUEVO: Array de estudiantes añadido
export const estudiantes: Estudiante[] = [
    { id: '1202040', nombre: 'Juan Pablo Torres', correo: 'Juan_PabloT@cun.edu.co', semestre: 1, codigoMateria: 'AED03' },
    { id: '1202041', nombre: 'Ana María Rojas', correo: 'Ana_MariaR@cun.edu.co', semestre: 1, codigoMateria: 'AED03' },
    { id: '1202042', nombre: 'Carlos Alberto Diaz', correo: 'Carlos_AlbertoD@cun.edu.co', semestre: 1, codigoMateria: 'AED03' },
    { id: '1202043', nombre: 'Sofía Gomez Peña', correo: 'Sofia_GomezP@cun.edu.co', semestre: 1, codigoMateria: 'AED03' },
];
