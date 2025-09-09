import { Injectable } from '@nestjs/common';

@Injectable()
export class SchoolsService {
  private schools = [
    { id: 1, name: 'Escuela de Transformación Empresarial' },
    { id: 2, name: 'Escuela de Diseño y Comunicación' },
    { id: 3, name: 'Escuela de Ciencias Sociales, Jurídicas y Gobierno' },
    { id: 4, name: 'Escuela de Ingeniería' },
  ];

  findAll() {
    return this.schools;
  }

  findOne(id: number) {
    return this.schools.find((school) => school.id === id);
  }
}
