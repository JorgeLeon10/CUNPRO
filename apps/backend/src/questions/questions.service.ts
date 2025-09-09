import { Injectable } from '@nestjs/common';

@Injectable()
export class QuestionsService {
  private questions = [
    // ✅ Preguntas para el módulo (Racha) 1 de Fundamentos de Mercadeo
    {
      id: 1,
      questionText: '¿Qué es el mercadeo?',
      type: 'multiple',
      moduleId: 1,
    },
    {
      id: 2,
      questionText: 'Arrastra las 4 P del marketing en orden',
      type: 'interactive',
      moduleId: 1,
    },
    {
      id: 3,
      questionText: 'Caso de estudio: una empresa necesita...',
      type: 'caseStudy',
      moduleId: 1,
    },
    {
      id: 4,
      questionText: '¿Cuál de estas opciones NO es una estrategia de mercadeo?',
      type: 'multiple',
      moduleId: 1,
    },
    {
      id: 5,
      questionText: 'Analiza este caso y responde...',
      type: 'caseStudy',
      moduleId: 1,
    },

    // ✅ Preguntas para el módulo (Racha) 2 de Fundamentos de Mercadeo
    {
      id: 6,
      questionText: '¿Qué es un segmento de mercado?',
      type: 'multiple',
      moduleId: 2,
    },
    {
      id: 7,
      questionText: 'Arrastra los tipos de segmentación en el cuadro correcto',
      type: 'interactive',
      moduleId: 2,
    },
    {
      id: 8,
      questionText: 'Caso de estudio: empresa XYZ busca...',
      type: 'caseStudy',
      moduleId: 2,
    },
    {
      id: 9,
      questionText: '¿Qué significa el concepto de “target”?',
      type: 'multiple',
      moduleId: 2,
    },
    {
      id: 10,
      questionText: 'Analiza este caso de cliente...',
      type: 'caseStudy',
      moduleId: 2,
    },
  ];

  // ✅ Devuelve todas las preguntas de un módulo (Racha)
  findByModule(moduleId: number) {
    return this.questions.filter((q) => q.moduleId === moduleId);
  }
}
