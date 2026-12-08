import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp, setupSwagger } from './app.setup.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  setupSwagger(app);
  app.enableShutdownHooks();

  const port = app.get(ConfigService).getOrThrow<number>('API_PORT');
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`API ready on http://localhost:${port}/api`);
  logger.log(`Swagger on http://localhost:${port}/api/docs`);
}

await bootstrap();
