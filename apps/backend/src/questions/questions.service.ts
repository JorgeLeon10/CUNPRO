import { BadRequestException, Injectable } from '@nestjs/common';
import { SubjectsService } from '../subjects/subjects.service';

export enum QuestionType {
  Interactive = 'interactive',
  Multiple = 'multiple', // <- corregido el typo
  CaseStudy = 'caseStudy',
}

// Patrones por crédito (cada racha = 6 preguntas)
// Cada entrada del array = una racha; dentro, el orden de tipos.
const PATTERN_2CREDITS: QuestionType[][] = [
  [
    QuestionType.Interactive,
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Interactive,
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
];

const PATTERN_3CREDITS: QuestionType[][] = [
  [
    QuestionType.Interactive,
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Interactive,
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
  [
    QuestionType.Interactive,
    QuestionType.Multiple,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
    QuestionType.CaseStudy,
  ],
];

@Injectable()
export class QuestionsService {
  constructor(private readonly subjectsService: SubjectsService) {}

  // moduleId => subjectId/rachaIndex basado en la regla: subjectId*100 + racha
  private parseModuleId(moduleId: number) {
    const subjectId = Math.floor(moduleId / 100);
    const rachaIndex = moduleId % 100; // 1..N
    if (rachaIndex <= 0) throw new BadRequestException('moduleId inválido');
    return { subjectId, rachaIndex };
  }

  // Devuelve las 6 preguntas generadas por racha según el patrón de créditos
  findByModule(moduleId: number) {
    const { subjectId, rachaIndex } = this.parseModuleId(moduleId);
    const subject = this.subjectsService.findOne(subjectId);
    if (!subject) {
      throw new BadRequestException('Materia no encontrada');
    }

    const credits = subject.credits;
    const pattern =
      credits === 2
        ? PATTERN_2CREDITS
        : credits === 3
          ? PATTERN_3CREDITS
          : this.buildDefaultPattern(credits); // fallback si hay otras cargas de créditos

    if (rachaIndex < 1 || rachaIndex > pattern.length) {
      throw new BadRequestException(
        'No existe racha para los créditos de esta materia',
      );
    }

    const types = pattern[rachaIndex - 1];

    // Genera 6 preguntas "mock" con textos base (puedes personalizarlos)
    return types.map((t, i) => ({
      id: moduleId * 10 + (i + 1), // id pseudo-único y estable
      questionText: this.makeText(t, subject.name, rachaIndex, i + 1),
      type: t,
      moduleId,
    }));
  }

  // Texto base por tipo (ajústalo a tu narrativa)
  private makeText(
    t: QuestionType,
    subjectName: string,
    rachaIndex: number,
    num: number,
  ) {
    switch (t) {
      case QuestionType.Interactive:
        return `(${subjectName}) Racha ${rachaIndex} · Pregunta ${num}: Interactiva`;
      case QuestionType.Multiple:
        return `(${subjectName}) Racha ${rachaIndex} · Pregunta ${num}: Opción múltiple (A/B/C)`;
      case QuestionType.CaseStudy:
        return `(${subjectName}) Racha ${rachaIndex} · Pregunta ${num}: Estudio de caso`;
      default:
        return `(${subjectName}) Racha ${rachaIndex} · Pregunta ${num}`;
    }
  }

  // Fallback genérico si en el futuro hay otras cargas de créditos
  private buildDefaultPattern(credits: number): QuestionType[][] {
    const rachas = Math.max(2, credits); // nunca menos de 2 rachas
    const base: QuestionType[] = [
      QuestionType.Interactive,
      QuestionType.Multiple,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
    ];
    return Array.from({ length: rachas }).map((_, idx) =>
      idx % 2 === 0
        ? base
        : [QuestionType.Multiple, ...base.slice(2), QuestionType.CaseStudy],
    );
  }
}
