// apps/backend/src/attempts/dto/start-attempt.dto.ts
import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class StartAttemptDto {
  @Type(() => Number) @IsInt() @Min(1)
  subjectId!: number;

  @Type(() => Number) @IsInt() @Min(1)
  block!: number;
}

export type StartAttemptResDto = {
  attemptId: number;
  subjectId: number;
  block: number;
  status: 'IN_PROGRESS' | 'FINISHED' | 'TIMED_OUT';
  total: number;
  startedAt: string;
};