import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class StartIntermissionDto {
  @IsInt() @Min(1)
  subjectId!: number;

  @IsInt() @Min(1)
  blockFrom!: number;

  @IsOptional() @IsInt() @Min(1)
  blockNext?: number;

  /** id del minijuego (en minúsculas), opcional */
  @IsOptional() @IsString()
  minigameId?: string;
}
