import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export type InterStep = 'RESULTS' | 'MINIGAME' | 'FINISHED';

export class AdvanceIntermissionDto {
  @IsInt() @Min(1)
  subjectId!: number;

  @IsIn(['RESULTS', 'MINIGAME', 'FINISHED'])
  step!: InterStep;

  /** id del minijuego (en minúsculas), opcional */
  @IsOptional() @IsString()
  minigameId?: string;
}
