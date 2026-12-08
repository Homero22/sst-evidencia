import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

/** Parámetros comunes de listados: búsqueda, paginación y orden. */
export class ListQuery {
  @IsOptional() @IsString() @MaxLength(100) q?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize: number = 20;
  @IsOptional() @IsString() sort?: string;
  @IsOptional() @IsIn(['asc', 'desc']) dir: 'asc' | 'desc' = 'desc';
}

export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }

/** Texto de búsqueda para ILIKE, escapando comodines. */
export const like = (q: string) => `%${q.trim().replace(/[\\%_]/g, (c) => '\\' + c)}%`;

/** Columna de orden permitida (lista blanca) o la de defecto. */
export const sortBy = (map: Record<string, string>, key: string | undefined, fallback: string) =>
  (key && map[key]) || map[fallback];
