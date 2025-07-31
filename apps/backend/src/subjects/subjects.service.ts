import { Injectable } from '@nestjs/common';

@Injectable()
export class SubjectsService {
  private subjects = [
    { id: 1, name: 'Fundamentos de mercadeo', credits: 3, semester: 1, programId: 1 },
    { id: 2, name: 'Fundamentos de administración', credits: 2, semester: 1, programId: 1 },
    { id: 3, name: 'Lógica para ciencias administrativas', credits: 2, semester: 1, programId: 1 },
    { id: 4, name: 'Contabilidad básica', credits: 2, semester: 1, programId: 1 },
    // … seguimos agregando materias de todos los semestres
  ];

  findByProgram(programId: number) {
    return this.subjects.filter(s => s.programId === programId);
  }
}
