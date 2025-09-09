// apps/backend/src/subjects/subjects.service.ts
import { Injectable } from '@nestjs/common';

export interface Subject {
  id: number;
  name: string;
  code: string; // Código oficial de la materia (p.ej. 'AD004')
  credits: number; // 2 ó 3 (usado para generar rachas/preguntas)
  semester: number; // 1..9
  programId: number; // 1 = Adm. de Empresas (mock actual)
}

@Injectable()
export class SubjectsService {
  // ⚠️ Mantén IDs consistentes con ProgramsService
  private readonly subjects: Subject[] = [
    // --- Administración de Empresas: Semestre 1
    {
      id: 1,
      code: 'AD004',
      name: 'Fundamentos de mercadeo',
      credits: 3,
      semester: 1,
      programId: 1,
    },
    {
      id: 2,
      code: 'AD001',
      name: 'Fundamentos de administración',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 3,
      code: 'AE001',
      name: 'Lógica para ciencias administrativas',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 4,
      code: 'AD002',
      name: 'Contabilidad básica',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 5,
      code: 'AD003',
      name: 'Fundamentos de economía',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 6,
      code: 'TI010',
      name: 'Informática y convergencia tecnológica',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 7,
      code: 'DBC06',
      name: 'Habilidades comunicativas',
      credits: 2,
      semester: 1,
      programId: 1,
    },

    // --- Semestre 2
    {
      id: 8,
      code: 'AED05',
      name: 'Procesos administrativos',
      credits: 3,
      semester: 2,
      programId: 1,
    },
    {
      id: 9,
      code: 'AED06',
      name: 'Tecnologías aplicadas a la administración',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 10,
      code: '61253',
      name: 'Costos y presupuestos',
      credits: 3,
      semester: 2,
      programId: 1,
    },
    {
      id: 11,
      code: 'AED08',
      name: 'Gestión por procesos',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 12,
      code: 'AED09',
      name: 'Derecho laboral',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 13,
      code: 'AE002',
      name: 'Estadística descriptiva para ciencias adm.',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 14,
      code: 'AEED01',
      name: 'Electiva complementaria 1: Coworking',
      credits: 2,
      semester: 2,
      programId: 1,
    },

    // --- Semestre 3
    {
      id: 15,
      code: 'AED10',
      name: 'Legislación comercial',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 16,
      code: 'AEP01',
      name: 'Estadística inferencial',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 17,
      code: 'AED11',
      name: 'Procesos de la producción y operaciones',
      credits: 3,
      semester: 3,
      programId: 1,
    },
    {
      id: 18,
      code: 'AEE05',
      name: 'Electiva complementaria 1: Branding',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 19,
      code: 'AED12',
      name: 'Procesos de capital humano',
      credits: 2,
      semester: 3,
      programId: 1,
    },

    // --- Semestre 4
    {
      id: 20,
      code: 'AEE02',
      name: 'Desarrollo humano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 21,
      code: 'AED17',
      name: 'Gestión de capital humano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 22,
      code: 'AED16',
      name: 'Investigación de mercados',
      credits: 3,
      semester: 4,
      programId: 1,
    },
    {
      id: 23,
      code: 'AEE002',
      name: 'Pensamiento latinoamericano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 24,
      code: 'AED15',
      name: 'Planeación estratégica',
      credits: 3,
      semester: 4,
      programId: 1,
    },
    {
      id: 25,
      code: 'TI001',
      name: 'Razonamiento cuantitativo',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 26,
      code: 'TI005',
      name: 'Formación ciudadana',
      credits: 2,
      semester: 4,
      programId: 1,
    },

    // --- Semestre 5
    {
      id: 27,
      code: 'AED19',
      name: 'Administración de la producción y operaciones',
      credits: 3,
      semester: 5,
      programId: 1,
    },
    {
      id: 28,
      code: 'AED18',
      name: 'Control administrativo',
      credits: 2,
      semester: 5,
      programId: 1,
    },
    {
      id: 29,
      code: 'AEE05',
      name: 'Marca personal',
      credits: 2,
      semester: 5,
      programId: 1,
    },
    {
      id: 30,
      code: 'AEP02',
      name: 'Matemática financiera',
      credits: 2,
      semester: 5,
      programId: 1,
    },

    // --- Semestre 6
    {
      id: 31,
      code: 'AE0009',
      name: 'Legislación tributaria y aduanera',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 32,
      code: 'AED23',
      name: 'Administración pública',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 33,
      code: 'AEE006',
      name: 'Álgebra lineal para ciencias administrativas',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 34,
      code: 'AED25',
      name: 'Gestión de calidad',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 35,
      code: 'AED22',
      name: 'Innovación y modelos gerenciales',
      credits: 3,
      semester: 6,
      programId: 1,
    },
    {
      id: 36,
      code: 'AE005',
      name: 'Microeconomía',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 37,
      code: 'AE004',
      name: 'Plan de negocios para ciencias adm.',
      credits: 2,
      semester: 6,
      programId: 1,
    },

    // --- Semestre 7
    {
      id: 38,
      code: 'ISD41',
      name: 'Investigación de operaciones',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 39,
      code: 'AE009',
      name: 'Macroeconomía',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 40,
      code: 'AED26',
      name: 'Planeación prospectiva',
      credits: 3,
      semester: 7,
      programId: 1,
    },
    {
      id: 41,
      code: 'AED28',
      name: 'Redes empresariales y asociaciones',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 42,
      code: 'AED27',
      name: 'Visión financiera',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 43,
      code: '69182',
      name: 'Habilidades gerenciales',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 44,
      code: 'AE008',
      name: 'Plan de negocios aplicado (adm.)',
      credits: 2,
      semester: 7,
      programId: 1,
    },

    // --- Semestre 8
    {
      id: 45,
      code: 'AED019',
      name: 'Gestión logística',
      credits: 2,
      semester: 8,
      programId: 1,
    },
    {
      id: 46,
      code: 'AED32',
      name: 'Juego gerencial',
      credits: 3,
      semester: 8,
      programId: 1,
    },
    {
      id: 47,
      code: 'AED15',
      name: 'Responsabilidad social empresarial',
      credits: 3,
      semester: 8,
      programId: 1,
    },
    {
      id: 48,
      code: 'AED33',
      name: 'Sistemas de información gerencial',
      credits: 2,
      semester: 8,
      programId: 1,
    },

    // --- Semestre 9
    {
      id: 49,
      code: 'TI012',
      name: 'Ética del administrador',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 50,
      code: 'AED36',
      name: 'Formulación y evaluación de proyectos',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 51,
      code: 'AED40',
      name: 'Gerencia de capital intelectual',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 52,
      code: 'AED38',
      name: 'Gerencia de la producción y operaciones',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 53,
      code: 'AED37',
      name: 'Gerencia de mercadeo',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 54,
      code: '69122',
      name: 'Gerencia financiera',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 55,
      code: 'AED19',
      name: 'Gestión ambiental',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 56,
      code: 'AEE06',
      name: 'Marketing digital',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 57,
      code: 'ELO52',
      name: 'Networking',
      credits: 2,
      semester: 9,
      programId: 1,
    },
  ];

  /** Lista por programa */
  findByProgram(programId: number) {
    return this.subjects.filter((s) => s.programId === programId);
  }

  /** Una materia por ID */
  findOne(id: number) {
    return this.subjects.find((s) => s.id === id) ?? null;
  }

  /** Lista por programa+semestre (útil para dashboard por semestre actual) */
  findByProgramAndSemester(programId: number, semester: number) {
    return this.subjects.filter(
      (s) => s.programId === programId && s.semester === semester,
    );
  }

  /** Créditos de una materia (atajo) */
  getCredits(subjectId: number) {
    const s = this.findOne(subjectId);
    return s?.credits ?? null;
  }

  /** Buscar por código oficial (case-insensitive, recorta espacios) */
  findByCode(code: string) {
    const needle = (code ?? '').toString().trim().toLowerCase();
    return (
      this.subjects.find(
        (s) => (s.code ?? '').toString().trim().toLowerCase() === needle,
      ) ?? null
    );
  }

  /** (Opcional) listar todo */
  findAll() {
    return this.subjects;
  }
}
