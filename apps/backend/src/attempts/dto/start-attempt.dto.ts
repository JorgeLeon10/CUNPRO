// apps/backend/src/attempts/dto/start-attempt.dto.ts
import { IsInt, Min } from 'class-validator';

export class StartAttemptDto {
  @IsInt() @Min(1)
  subjectId!: number;

  @IsInt() @Min(1)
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