import { Injectable } from '@nestjs/common';

@Injectable()
export class ProgramsService {
  private programs = [
    // 🏫 Escuela de Transformación Empresarial
    {
      id: 1,
      code: 'PROGTE-ADM',
      name: 'Administración de Empresas',
      schoolId: 1,
    },
    {
      id: 2,
      code: 'PROGTE-ADMAGI',
      name: 'Administración de Empresas Agroindustriales',
      schoolId: 1,
    },
    {
      id: 3,
      code: 'PROGTE-ADMDSS',
      name: 'Administración de Servicios de Salud',
      schoolId: 1,
    },
    {
      id: 4,
      code: 'PROGTE-ADMSESO',
      name: 'Administración de la Seguridad Social',
      schoolId: 1,
    },
    {
      id: 5,
      code: 'PROGTE-ADMDE',
      name: 'Administración Deportiva',
      schoolId: 1,
    },
    { id: 6, code: 'PROGTE-COP', name: 'Contaduría Pública', schoolId: 1 },
    { id: 7, code: 'PROGTE-PUME', name: 'Publicidad y Mercadeo', schoolId: 1 },

    // 🏫 Escuela de Diseño y Comunicación
    { id: 8, code: 'PROGDC-CS', name: 'Comunicación Social', schoolId: 2 },
    { id: 9, code: 'PROGDC-DG', name: 'Diseño Gráfico', schoolId: 2 },
    {
      id: 10,
      code: 'PROGDC-DPMA',
      name: 'Dirección y Producción de Medios Audiovisuales',
      schoolId: 2,
    },

    // 🏫 Escuela de Ingeniería
    { id: 11, code: 'PROGEI-IE', name: 'Ingeniería Electrónica', schoolId: 3 },
    { id: 12, code: 'PROGEI-IS', name: 'Ingeniería de Sistemas', schoolId: 3 },

    // 🏫 Escuela de Ciencias Sociales, Jurídicas y Gobierno
    { id: 13, code: 'PROGSC-DE', name: 'Derecho', schoolId: 4 },
    { id: 14, code: 'PROGSC-AP', name: 'Administración Pública', schoolId: 4 },
  ];

  findAll() {
    return this.programs;
  }

  findBySchool(schoolId: number) {
    return this.programs.filter((p) => p.schoolId === schoolId);
  }
  findByCode(code: string) {
    return (
      this.programs.find((p) => p.code.toLowerCase() === code.toLowerCase()) ??
      null
    );
  }
}
