// apps/backend/src/attempts/dto/answer-one.dto.ts
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class AnswerOneDto {
  @Type(() => Number) @IsInt() @Min(1)
  questionId!: number;

  // puede ser string o string[], lo dejamos como unknown pero DECLARADO para el ValidationPipe
  @IsOptional()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answerGiven?: any;

  @IsOptional()
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0)
  timeMs?: number;
}
