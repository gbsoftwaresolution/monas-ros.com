/* services/_template/src/main.ts */

import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { createLogger } from '@monas-ros/observability';

import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { ApiErrorDto, ApiErrorResponseDto } from './common/errors/error.dto.js';

async function bootstrap(): Promise<void> {
  const service = process.env.SERVICE_NAME ?? 'iam-service';
  const port = Number(process.env.PORT ?? 3000);

  const logger = createLogger({ service });

  const app = await NestFactory.create(AppModule, { logger: false });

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
