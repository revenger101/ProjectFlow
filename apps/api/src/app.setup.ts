import path from 'node:path';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const API_PREFIX = 'api';

/**
 * Global configuration shared by main.ts and the e2e tests,
 * so that tests run against exactly the same setup as production.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: config.getOrThrow<string>('WEB_URL'),
    credentials: true,
  });

  if ('useStaticAssets' in app && typeof app.useStaticAssets === 'function') {
    (app as NestExpressApplication).useStaticAssets(path.resolve(process.cwd(), 'uploads'), {
      prefix: '/uploads/',
    });
  }
}

export function setupSwagger(app: INestApplication): void {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('ProjectFlow API')
      .setDescription('API de ProjectFlow – Sesame Junior Entreprise')
      .setVersion('0.0.0')
      .addBearerAuth()
      .build(),
  );
  SwaggerModule.setup(`${API_PREFIX}/docs`, app, document);
}
