/* services/invoicing-tax-service/src/main.ts */

import 'reflect-metadata';

import { json, urlencoded } from 'express';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { createLogger } from '@monas-ros/observability';

import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { ApiErrorDto, ApiErrorResponseDto } from './common/errors/error.dto.js';
import { getEnvConfig } from './config/env.js';

async function bootstrap(): Promise<void> {
  const env = getEnvConfig();
  const service = env.serviceName;
  const port = env.port;

  const logger = createLogger({ service });

  const app = await NestFactory.create(AppModule, { logger: false });

  // Basic request size limits.
  app.use(json({ limit: env.bodyLimit }));
  app.use(urlencoded({ extended: true, limit: env.bodyLimit }));

  // CORS with safe defaults: allow configured origins; in dev allow all.
  app.enableCors({
    origin: env.corsOrigins.length ? env.corsOrigins : env.isProd ? false : true,
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle(service)
    .setVersion('0.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig, {
    extraModels: [ApiErrorDto, ApiErrorResponseDto],
  });
  SwaggerModule.setup('/docs', app, document);

  await app.listen(port);
  logger.info('service.started', { port });
}

void bootstrap();
