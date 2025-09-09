import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { SubjectsService } from '../subjects/subjects.service';
import { ModulesService } from '../modules/modules.service';
import { ResultsService } from '../results/results.service';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly usersService: UsersService,
    private readonly subjectsService: SubjectsService,
    private readonly modulesService: ModulesService,
    private readonly resultsService: ResultsService,
  ) {}

  @Get()
  getDashboard(@Query('email') email: string) {
    const norm = (email ?? '').trim().toLowerCase();
    if (!norm) throw new BadRequestException('email es requerido');

    const profile: any = this.usersService.findByEmail(norm);
    if (!profile) throw new BadRequestException('Usuario no encontrado');

    // Mapa de programId string -> num (según tu ProgramsService)
    const programMap: Record<string, number> = {
      'prog-admin': 1,
      'prog-dg': 3,
      'prog-is': 5,
    };
    const resolvedProgramId =
      typeof profile.programId === 'string'
        ? (programMap[profile.programId] ?? Number(profile.programId))
        : profile.programId;
    //
    const allSubjects = this.subjectsService.findByProgram(resolvedProgramId);
    const currentSubjects = Array.isArray(allSubjects)
      ? allSubjects.filter((s: any) => s.semester === profile.semester)
      : [];

    const subjects = allSubjects.map((subj: any) => {
      const mods = this.modulesService.findBySubject(subj.id);
      const progress = this.resultsService.getSubjectProgress(
        profile.id,
        mods.map((m: any) => ({ id: String(m.id), name: m.name })),
      );
      return { ...subj, modules: mods, progress };
    });

    return { profile, subjects };
  }
}
