// apps/backend/src/progress/progress.service.ts
import { Injectable } from '@nestjs/common';
import { SubjectsService } from '../subjects/subjects.service';
import { AttemptsService } from '../attempts/attempts.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly subjectsService: SubjectsService,
    private readonly attemptsService: AttemptsService,
  ) {}

  async getSemesterProgress(
    userId: number,
    programId: number,
    semester: number,
  ) {
    // 1. Obtenemos las materias
    const subjects = await this.subjectsService.findByProgramAndSemester(
      programId,
      semester,
    );

    // 2. Mapeamos cada materia para obtener su estado de progreso
    const subjectProgresses = await Promise.all(
      subjects.map(async (subject) => {
        const prog = await this.attemptsService.getSubjectProgress(
          userId,
          subject.id,
        );

        // Definimos si la materia tiene rachas para progresar
        const hasQuestions = prog.totalRachas > 0;

        // 'completed' solo puede ser true SI tiene preguntas
        const completed =
          prog.completedRachas === prog.totalRachas && hasQuestions;

        return {
          id: subject.id,
          name: subject.name,
          completed,
          passed: prog.passed,
          hasQuestions: hasQuestions,
        };
      }),
    );

    // 3. Filtramos solo las materias que SÍ cuentan para el progreso
    // (las que tienen preguntas)
    const trackableSubjects = subjectProgresses.filter((s) => s.hasQuestions);

    // 4. Calculamos los totales basados en la lista filtrada
    const completedSubjects = trackableSubjects.filter((s) => s.completed).length;
    const totalSubjects = trackableSubjects.length;

    // 5. Calcular porcentaje con redondeo y evitando división por cero
    let progress = 0;
    if (totalSubjects > 0) {
      progress = Math.round((completedSubjects / totalSubjects) * 100);
    }

    // Aseguramos que el 100% sea exacto si ya completó todo
    if (totalSubjects > 0 && completedSubjects === totalSubjects) {
      progress = 100;
    }

    // Indica si el semestre está completamente terminado
    const completeSemester =
      totalSubjects > 0 && completedSubjects === totalSubjects;

    // 6. Devolvemos el objeto final
    return {
      semester,
      totalSubjects,
      completedSubjects,
      progress,
      completeSemester,
      subjects: subjectProgresses,
    };
  }
}