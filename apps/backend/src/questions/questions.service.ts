import { BadRequestException, Injectable } from '@nestjs/common';
import { SubjectsService } from '../subjects/subjects.service';

/** Tipos de pregunta */
export enum QuestionType {
  Interactive = 'interactive',
  Multiple = 'multiple',
  CaseStudy = 'caseStudy',
}

/** Lo mínimo que necesitamos del Subject */
export interface Subject {
  id: number;
  name: string;
  credits: number;
}

/** Resultado que devolvemos */
type Question = {
  id: number;
  questionText: string;
  type: QuestionType;
  moduleId: number;
};

/** Patrones por crédito (cada racha = 6 preguntas) */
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

  /** moduleId = subjectId*100 + racha(1..N) */
  private parseModuleId(moduleId: number): {
    subjectId: number;
    rachaIndex: number;
  } {
    const subjectId = Math.floor(moduleId / 100);
    const rachaIndex = moduleId % 100;
    if (rachaIndex <= 0) throw new BadRequestException('moduleId inválido');
    return { subjectId, rachaIndex };
  }

  /** Obtiene la materia o lanza 400 si no existe */
  private async getSubjectOrThrow(subjectId: number): Promise<Subject> {
    // ⬇️ si tu método se llama distinto, cámbialo aquí
    const subject = await this.subjectsService.findOne(subjectId);
    if (!subject) throw new BadRequestException('Materia no encontrada');
    return subject as Subject;
  }

  /** Devuelve las 6 preguntas generadas por racha según el patrón de créditos */
  async findByModule(moduleId: number): Promise<Question[]> {
    const { subjectId, rachaIndex } = this.parseModuleId(moduleId);
    const subject = await this.getSubjectOrThrow(subjectId);

    const credits = Number(subject.credits ?? 0);
    const pattern =
      credits === 2
        ? PATTERN_2CREDITS
        : credits === 3
          ? PATTERN_3CREDITS
          : this.buildDefaultPattern(credits);

    if (rachaIndex < 1 || rachaIndex > pattern.length) {
      throw new BadRequestException(
        'No existe racha para los créditos de esta materia',
      );
    }

    const types = pattern[rachaIndex - 1];

    return types.map((t, i) => ({
      id: moduleId * 10 + (i + 1), // id pseudo-único estable
      questionText: this.makeText(t, subject.name, rachaIndex, i + 1),
      type: t,
      moduleId,
    }));
  }

  /** Texto base por tipo */
  private makeText(
    t: QuestionType,
    subjectName: string,
    rachaIndex: number,
    num: number,
  ): string {
    switch (t) {
      case QuestionType.Interactive:
        return `(${subjectName}) Racha ${rachaIndex} - Pregunta ${num}: Interactiva`;
      case QuestionType.Multiple:
        return `(${subjectName}) Racha ${rachaIndex} - Pregunta ${num}: Opción múltiple (A/B/C/D)`;
      case QuestionType.CaseStudy:
        return `(${subjectName}) Racha ${rachaIndex} - Pregunta ${num}: Estudio de caso`;
      default:
        return `(${subjectName}) Racha ${rachaIndex} - Pregunta ${num}`;
    }
  }

  /** Fallback genérico si aparecen otras cargas de créditos */
  private buildDefaultPattern(credits: number): QuestionType[][] {
    const rachas = Math.max(2, credits);
    const base: QuestionType[] = [
      QuestionType.Interactive,
      QuestionType.Multiple,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
      QuestionType.CaseStudy,
    ];
    const out: QuestionType[][] = [];
    for (let i = 0; i < rachas; i++) {
      out.push(
        i % 2 === 0
          ? [...base]
          : [QuestionType.Multiple, ...base.slice(2), QuestionType.CaseStudy],
      );
    }
    return out;
  }
}
