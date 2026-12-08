import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ensureDatabase } from './db';
import { AppModule } from './app.module';

async function bootstrap() {
  await ensureDatabase();
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
