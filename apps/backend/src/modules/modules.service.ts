import { Injectable } from '@nestjs/common';

@Injectable()
export class ModulesService {
  private modules = [
    // 📚 1️⃣ PRIMER SEMESTRE – Administración de Empresas

    // Fundamentos de Mercadeo (3 créditos → 3 rachas)
    { id: 1, name: 'Racha 1', subjectId: 1 },
    { id: 2, name: 'Racha 2', subjectId: 1 },
    { id: 3, name: 'Racha 3', subjectId: 1 },
    
    // Fundamentos de Administración (2 créditos → 2 rachas)
    { id: 4, name: 'Racha 1', subjectId: 2 },
    { id: 5, name: 'Racha 2', subjectId: 2 },

    // Lógica para Ciencias Administrativas (2 créditos → 2 rachas)
    { id: 6, name: 'Racha 1', subjectId: 3 },
    { id: 7, name: 'Racha 2', subjectId: 3 },

    // Contabilidad Básica (2 créditos → 2 rachas)
    { id: 8, name: 'Racha 1', subjectId: 4 },
    { id: 9, name: 'Racha 2', subjectId: 4 },

    // Fundamentos de Economía (2 créditos → 2 rachas)
    { id: 10, name: 'Racha 1', subjectId: 5 },
    { id: 11, name: 'Racha 2', subjectId: 5 },

    // Informática y Convergencia Tecnológica (2 créditos → 2 rachas)
    { id: 12, name: 'Racha 1', subjectId: 6 },
    { id: 13, name: 'Racha 2', subjectId: 6 },

    // Habilidades Comunicativas (2 créditos → 2 rachas)
    { id: 14, name: 'Racha 1', subjectId: 7 },
    { id: 15, name: 'Racha 2', subjectId: 7 },


  ];

  findBySubject(subjectId: number) {
    return this.modules.filter(m => m.subjectId === subjectId);
  }
}

