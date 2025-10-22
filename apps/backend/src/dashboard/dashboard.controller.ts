import { Controller, Get, NotFoundException, Req, UseGuards, Query, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { SubjectsService } from '../subjects/subjects.service';
import { ModulesService } from '../modules/modules.service';
import { AttemptsService } from '../attempts/attempts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly usersService: UsersService,
    private readonly subjectsService: SubjectsService,
    private readonly modulesService: ModulesService,
    private readonly attemptsService: AttemptsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getDashboard(@Query('email') email: string) {
    const norm = (email ?? '').trim().toLowerCase();
    if (!norm) throw new BadRequestException('email es requerido');

    // soporta sync o async
    const profile: any = await Promise.resolve(this.usersService.findByEmail(norm));
    if (!profile) throw new BadRequestException('Usuario no encontrado');

    // Si tu UsersService guarda programId como string, resolvemos a number
    const programMap: Record<string, number> = {
      'prog-admin': 1,
      'prog-dg': 3,
      'prog-is': 5,
    };
    const resolvedProgramId: number =
      typeof profile.programId === 'string'
        ? (programMap[profile.programId] ?? Number(profile.programId))
        : Number(profile.programId);

    // materias del programa
    const allSubjects: any[] = await Promise.resolve(
      this.subjectsService.findByProgram(resolvedProgramId),
    );

    // si quieres “materias del semestre actual”
    const currentSubjects = Array.isArray(allSubjects)
      ? allSubjects.filter((s) => s.semester === profile.semester)
      : [];

    // armamos respuesta por materia
    const subjects = await Promise.all(
      allSubjects.map(async (subj: any) => {
        // módulos de la materia (solo para mostrar en UI)
        const mods = await Promise.resolve(this.modulesService.findBySubject(subj.id));

        // 🔴 AQUÍ EL ARREGLO: progreso se calcula por subjectId, no por lista de módulos
        const progress = await this.attemptsService.getSubjectProgress(
          Number(profile.id),
          Number(subj.id),
        );

        return { ...subj, modules: mods, progress };
      }),
    );

    return { profile, subjects, currentSubjects };
  }
}