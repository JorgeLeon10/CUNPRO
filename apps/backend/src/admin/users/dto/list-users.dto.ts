import { IsInt, IsOptional, IsString, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class ListUsersDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 10;

  @IsString()
  @IsOptional()
  search?: string;

  // Si tu enum es 'ADMIN' | 'STUDENT' ajusta los valores:
  @IsOptional()
  @IsIn(['ADMIN', 'STUDENT'])
  role?: 'ADMIN' | 'STUDENT';

  // Ej: createdAt:desc  | name:asc
  @IsString()
  @IsOptional()
  sort?: string;
}
