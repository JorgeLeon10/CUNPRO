import { Injectable } from '@nestjs/common';

@Injectable()
export class ProgramsService {
  private programs = [
    { id: 1, name: 'Administración de Empresas', schoolId: 1 },
    // aquí después agregamos los otros 15 programas
  ];

  findAll() {
    return this.programs;
  }

  findBySchool(schoolId: number) {
    return this.programs.filter(p => p.schoolId === schoolId);
  }
}
