import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ENTITIES } from '../entities';
import { PublicController, TrainingController } from './training.controller';
import { TrainingService } from './training.service';

@Module({
  imports: [TypeOrmModule.forFeature(ENTITIES)],
  controllers: [TrainingController, PublicController],
  providers: [TrainingService],
})
export class TrainingModule {}
