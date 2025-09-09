import { Injectable } from '@nestjs/common';

export interface Subject {
  id: number;
  name: string;
  credits: number;
  semester: number;
  programId: number;
}

@Injectable()
export class SubjectsService {
  private subjects: Subject[] = [
    // Id Administración de empresas 1er semestre
    {
      id: 1,
      name: 'Fundamentos de mercadeo',
      credits: 3,
      semester: 1,
      programId: 1,
    },
    {
      id: 2,
      name: 'Fundamentos de administración',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 3,
      name: 'Lógica para ciencias administrativas',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 4,
      name: 'Contabilidad básica',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 5,
      name: 'Fundamentos de economía',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 6,
      name: 'Informática y convergencia tecnológica',
      credits: 2,
      semester: 1,
      programId: 1,
    },
    {
      id: 7,
      name: 'Habilidades comunicativas',
      credits: 2,
      semester: 1,
      programId: 1,
    },

    // 2º semestre
    {
      id: 8,
      name: 'Procesos administrativos',
      credits: 3,
      semester: 2,
      programId: 1,
    },
    {
      id: 9,
      name: 'Tecnologías aplicadas a la administración',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 10,
      name: 'Costos y presupuestos',
      credits: 3,
      semester: 2,
      programId: 1,
    },
    {
      id: 11,
      name: 'Gestión por procesos',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    { id: 12, name: 'Derecho laboral', credits: 2, semester: 2, programId: 1 },
    {
      id: 13,
      name: 'Estadística descriptiva para ciencias administrativas',
      credits: 2,
      semester: 2,
      programId: 1,
    },
    {
      id: 14,
      name: 'Electiva complementaria 1: Coworking',
      credits: 2,
      semester: 2,
      programId: 1,
    },

    // 3er semestre
    {
      id: 15,
      name: 'Legislación comercial',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 16,
      name: 'Estadística inferencial',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 17,
      name: 'Procesos de la producción y operaciones',
      credits: 3,
      semester: 3,
      programId: 1,
    },
    {
      id: 18,
      name: 'Electiva complementaria 1: Branding',
      credits: 2,
      semester: 3,
      programId: 1,
    },
    {
      id: 19,
      name: 'Procesos de capital humano',
      credits: 2,
      semester: 3,
      programId: 1,
    },

    // 4º semestre
    {
      id: 20,
      name: 'Desarrollo humano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 21,
      name: 'Gestión de capital humano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 22,
      name: 'Investigación de mercados',
      credits: 3,
      semester: 4,
      programId: 1,
    },
    {
      id: 23,
      name: 'Pensamiento latinoamericano',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 24,
      name: 'Planeación estratégica',
      credits: 3,
      semester: 4,
      programId: 1,
    },
    {
      id: 25,
      name: 'Razonamiento cuantitativo',
      credits: 2,
      semester: 4,
      programId: 1,
    },
    {
      id: 26,
      name: 'Formación ciudadana',
      credits: 2,
      semester: 4,
      programId: 1,
    },

    // 5º semestre
    {
      id: 27,
      name: 'Administración de la producción y operación',
      credits: 3,
      semester: 5,
      programId: 1,
    },
    {
      id: 28,
      name: 'Control administrativo',
      credits: 2,
      semester: 5,
      programId: 1,
    },
    { id: 29, name: 'Marca personal', credits: 2, semester: 5, programId: 1 },
    {
      id: 30,
      name: 'Matemática financiera',
      credits: 2,
      semester: 5,
      programId: 1,
    },

    // 6º semestre
    {
      id: 31,
      name: 'Legislación tributaria y aduanera',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 32,
      name: 'Administración pública',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 33,
      name: 'Álgebra lineal para ciencias administrativas',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 34,
      name: 'Gestión de calidad',
      credits: 2,
      semester: 6,
      programId: 1,
    },
    {
      id: 35,
      name: 'Innovación y modelos gerenciales',
      credits: 3,
      semester: 6,
      programId: 1,
    },
    { id: 36, name: 'Microeconomía', credits: 2, semester: 6, programId: 1 },
    {
      id: 37,
      name: 'Plan de negocios para ciencias administrativas',
      credits: 2,
      semester: 6,
      programId: 1,
    },

    // 7º semestre
    {
      id: 38,
      name: 'Investigación de operaciones',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    { id: 39, name: 'Macroeconomía', credits: 2, semester: 7, programId: 1 },
    {
      id: 40,
      name: 'Planeación prospectiva',
      credits: 3,
      semester: 7,
      programId: 1,
    },
    {
      id: 41,
      name: 'Redes empresariales y asociaciones',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 42,
      name: 'Visión financiera',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 43,
      name: 'Habilidades gerenciales',
      credits: 2,
      semester: 7,
      programId: 1,
    },
    {
      id: 44,
      name: 'Plan de negocios aplicado para ciencias administrativas',
      credits: 2,
      semester: 7,
      programId: 1,
    },

    // 8º semestre
    {
      id: 45,
      name: 'Gestión logística',
      credits: 2,
      semester: 8,
      programId: 1,
    },
    { id: 46, name: 'Juego gerencial', credits: 3, semester: 8, programId: 1 },
    {
      id: 47,
      name: 'Responsabilidad social empresarial',
      credits: 3,
      semester: 8,
      programId: 1,
    },
    {
      id: 48,
      name: 'Sistema de información gerencial',
      credits: 2,
      semester: 8,
      programId: 1,
    },

    // 9º semestre
    {
      id: 49,
      name: 'Ética del administrador',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 50,
      name: 'Formulación y evaluación de proyectos',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 51,
      name: 'Gerencia de capital intelectual',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 52,
      name: 'Gerencia de la producción y operaciones',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 53,
      name: 'Gerencia de mercadeo',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 54,
      name: 'Gerencia financiera',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 55,
      name: 'Gestión ambiental',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    {
      id: 56,
      name: 'Marketing digital',
      credits: 2,
      semester: 9,
      programId: 1,
    },
    { id: 57, name: 'Networking', credits: 2, semester: 9, programId: 1 },
  ];

  findByProgram(programId: number): Subject[] {
    return this.subjects.filter((s) => s.programId === programId);
  }

  async findOne(id: number): Promise<Subject | null> {
    const found = this.subjects.find((s) => s.id === id) ?? null;
    // “require-await” quiere ver un await dentro del método
    return await Promise.resolve(found);
  }
}
