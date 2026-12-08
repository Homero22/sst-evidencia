import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { dbConnection } from './db';
import { ENTITIES } from './entities';
import { TrainingModule } from './training/training.module';
import { HealthController } from './health.controller';
import { StatsController } from './stats/stats.controller';
import { StatsService } from './stats/stats.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...dbConnection(),
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      entities: ENTITIES,
      uuidExtension: 'pgcrypto',
      synchronize: process.env.NODE_ENV !== 'production', // en producción: migraciones
    }),
    AuthModule,
    TrainingModule,
    AdminModule,
  ],
  controllers: [HealthController, StatsController],
  providers: [StatsService],
})
export class AppModule {}
