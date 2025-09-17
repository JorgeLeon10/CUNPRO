// apps/backend/src/attempts/dto/submit-attempt.dto.ts
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDefined, IsInt, Min, ValidateNested } from 'class-validator';

export class SubmitItemDto {
  @IsInt() @Min(1)
  questionId!: number;

  // Puede ser string o string[], lo aceptamos con IsDefined()
  @IsDefined()
  answerGiven!: string | string[];

  @IsInt() @Min(0)
  timeMs!: number;
}

export class SubmitAttemptDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => SubmitItemDto)
  items!: SubmitItemDto[];
}
