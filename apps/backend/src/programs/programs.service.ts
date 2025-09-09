import { Injectable } from '@nestjs/common';

@Injectable()
export class ProgramsService {
  private programs = [
    // 🏫 Escuela de Transformación Empresarial
    { id: 1, name: 'Administración de Empresas', schoolId: 1 },
    { id: 2, name: 'Administración de Empresas Agroindustriales', schoolId: 1 },
    { id: 3, name: 'Administración de Servicios de Salud', schoolId: 1 },
    { id: 4, name: 'Administración de la Seguridad Social', schoolId: 1 },
    { id: 5, name: 'Administración Deportiva', schoolId: 1 },
    { id: 6, name: 'Contaduría Pública', schoolId: 1 },
    { id: 7, name: 'Publicidad y Mercadeo', schoolId: 1 },

    // 🏫 Escuela de Diseño y Comunicación
    { id: 8, name: 'Comunicación Social', schoolId: 2 },
    { id: 9, name: 'Diseño Gráfico', schoolId: 2 },
    {
      id: 10,
      name: 'Dirección y Producción de Medios Audiovisuales',
      schoolId: 2,
    },

    // 🏫 Escuela de Ingeniería
    { id: 11, name: 'Ingeniería Electrónica', schoolId: 3 },
    { id: 12, name: 'Ingeniería de Sistemas', schoolId: 3 },

    // 🏫 Escuela de Ciencias Sociales, Jurídicas y Gobierno
    { id: 13, name: 'Derecho', schoolId: 4 },
    { id: 14, name: 'Administración Pública', schoolId: 4 },
  ];

  findAll() {
    return this.programs;
  }

  findBySchool(schoolId: number) {
    return this.programs.filter((p) => p.schoolId === schoolId);
  }
}
