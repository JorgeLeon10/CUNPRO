import { IsInt } from 'class-validator';

export class FinishIntermissionDto {
  @IsInt() subjectId!: number;
}
