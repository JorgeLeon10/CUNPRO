import { Injectable } from '@nestjs/common';

@Injectable()
export class QuestionsService {

  generateQuestions(credits: number) {
    if (credits === 2) {
      return {
        interactive: Array.from({ length: 1 }, (_, i) => ({ id: `i-${i+1}`, type: 'interactive', text: `Pregunta interactiva ${i+1}` })),
        multiple_choice: Array.from({ length: 4 }, (_, i) => ({ id: `m-${i+1}`, type: 'multiple_choice', text: `Pregunta opción múltiple ${i+1}` })),
        case_study: Array.from({ length: 5 }, (_, i) => ({ id: `c-${i+1}`, type: 'case_study', text: `Caso de estudio ${i+1}` }))
      };
    } else if (credits === 3) {
      return {
        interactive: Array.from({ length: 2 }, (_, i) => ({ id: `i-${i+1}`, type: 'interactive', text: `Pregunta interactiva ${i+1}` })),
        multiple_choice: Array.from({ length: 6 }, (_, i) => ({ id: `m-${i+1}`, type: 'multiple_choice', text: `Pregunta opción múltiple ${i+1}` })),
        case_study: Array.from({ length: 7 }, (_, i) => ({ id: `c-${i+1}`, type: 'case_study', text: `Caso de estudio ${i+1}` }))
      };
    }
    return {};
  }
}

