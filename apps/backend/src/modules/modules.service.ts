import { Injectable } from '@nestjs/common';

@Injectable()
export class ModulesService {
  private modules = [
    { id: 1, name: 'Examen Final', subjectId: 1 },
    { id: 2, name: 'Examen Final', subjectId: 2 },
    { id: 3, name: 'Examen Final', subjectId: 3 },
    // … un módulo por materia
  ];

  findBySubject(subjectId: number) {
    return this.modules.filter(m => m.subjectId === subjectId);
  }
}

