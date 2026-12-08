import { IsDateString, IsIn, IsOptional, IsUUID } from 'class-validator';
import { ListQuery } from '../common/list-query';

export class AttemptListQuery extends ListQuery {
  @IsOptional() @IsUUID() trainingId?: string;
  @IsOptional() @IsUUID() workerId?: string;
  @IsOptional() @IsIn(['in_progress', 'passed', 'failed']) status?: string;
  @IsOptional() @IsDateString() from?: string;
  @IsOptional() @IsDateString() to?: string;
}
