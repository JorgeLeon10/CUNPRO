import { BadRequestException, Injectable } from '@nestjs/common';
import { SubjectsService } from '../subjects/subjects.service';

@Injectable()
export class ModulesService {
  constructor(private readonly subjectsService: SubjectsService) {}

  // Mapeo "créditos -> número de rachas"
  private RACHAS_BY_CREDITS: Record<number, number> = {
    2: 4,
    3: 5,
  };

  // CAMBIO 1: Añadir 'async'
  async findBySubject(subjectId: number) {

    // CAMBIO 2: Añadir 'await'
    const subj = await this.subjectsService.findOne(subjectId);
    
    if (!subj) {
      throw new BadRequestException('Materia no encontrada');
    }

    // fallback: si no hay regla en el mapa, usa al menos 2 rachas (o el número de créditos)
    const totalRachas =
      this.RACHAS_BY_CREDITS[subj.credits] ?? Math.max(2, subj.credits);

    // IDs deterministas: subjectId*100 + índice (1..N)
    return Array.from({ length: totalRachas }, (_, i) => ({
      id: subjectId * 100 + (i + 1),
      name: `Racha ${i + 1}`,
      subjectId,
    }));
  }
}