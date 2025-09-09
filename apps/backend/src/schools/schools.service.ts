import { Injectable } from '@nestjs/common';

@Injectable()
export class SchoolsService {
  private schools = [
    { id: 1, code: 'SCH-TE', name: 'Escuela de Transformación Empresarial' },
    { id: 2, code: 'SCH-DC', name: 'Escuela de Diseño y Comunicación' },
    { id: 3, code: 'SCH-ING', name: 'Escuela de Ingeniería' },
    {
      id: 4,
      code: 'SCH-SJG',
      name: 'Esc. de Cs. Sociales, Jurídicas y Gobierno',
    },
  ];

  findAll() {
    return this.schools;
  }

  findOne(id: number) {
    return this.schools.find((s) => s.id === id) ?? null;
  }

  // 👇 NUEVO MÉTODO
  findByCode(code: string) {
    return (
      this.schools.find((s) => s.code.toLowerCase() === code.toLowerCase()) ??
      null
    );
  }
}
