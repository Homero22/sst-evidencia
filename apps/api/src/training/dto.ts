import { Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Max, Min, MinLength, ValidateNested,
} from 'class-validator';
import { ListQuery } from '../common/list-query';
import { TEMPLATES } from './templates';

export class CreateTrainingDto {
  @IsString() @MinLength(3) title: string;
  @IsOptional() @IsInt() @Min(1) @Max(100) passThresholdPct?: number;
  @IsOptional() @IsIn(Object.keys(TEMPLATES)) template?: string;
}
export class UpdateTrainingDto {
  @IsOptional() @IsString() @MinLength(3) title?: string;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsInt() @Min(1) @Max(100) passThresholdPct?: number;
}
export class TrainingListQuery extends ListQuery {
  @IsOptional() @IsIn(['active', 'inactive']) status?: 'active' | 'inactive';
  @IsOptional() @IsString() topic?: string;
}
export class StartDto {
  @IsString() cedula: string;
  @IsString() @MinLength(3) fullName: string;
  @IsBoolean() consent: boolean;
}
export class AnswerDto {
  @IsUUID() scenarioId: string;
  @IsString() @IsNotEmpty() optionId: string;
  @IsInt() @Min(0) elapsedMs: number;
}

export class TapDto {
  @IsNumber() x: number;
  @IsNumber() y: number;
  @IsInt() @Min(0) t: number;
}
export class HuntDto {
  @IsUUID() scenarioId: string;
  @IsArray() @ArrayMaxSize(80) @ValidateNested({ each: true }) @Type(() => TapDto) taps: TapDto[];
  @IsInt() @Min(0) durationMs: number;
}

export class PracticeDto {
  @IsInt() @Min(0) @Max(20) found: number;
  @IsInt() @Min(0) @Max(20) hints: number;
  @IsInt() @Min(0) durationMs: number;
}
