/* services/invoicing-tax-service/src/common/filters/http-exception.filter.ts */

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { apiError } from '../errors/error.response.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'invoicing-tax-service',
  });

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<{ method?: string; url?: string }>();

    const correlationId = getCorrelationId();
    const appEnv = process.env.APP_ENV ?? process.env.NODE_ENV ?? 'development';
    const isProd = appEnv === 'production';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body = apiError('INTERNAL_ERROR', 'Internal server error', undefined, correlationId);

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (status === HttpStatus.BAD_REQUEST) {
        body = apiError(
          'VALIDATION_ERROR',
          'Validation error',
          isProd ? undefined : res,
          correlationId,
        );
      } else if (status === HttpStatus.UNAUTHORIZED) {
        body = apiError('UNAUTHORIZED', 'Unauthorized', undefined, correlationId);
      } else if (status === HttpStatus.FORBIDDEN) {
        body = apiError('FORBIDDEN', 'Forbidden', undefined, correlationId);
      } else if (status === HttpStatus.NOT_FOUND) {
        body = apiError('NOT_FOUND', 'Not found', undefined, correlationId);
      } else if (status === HttpStatus.CONFLICT) {
        body = apiError('CONFLICT', 'Conflict', isProd ? undefined : res, correlationId);
      } else {
        body = apiError(
          'INTERNAL_ERROR',
          isProd ? 'Internal server error' : exception.message,
          isProd ? undefined : res,
          correlationId,
        );
      }
    }

    this.logger.error('http.error', {
      correlationId,
      method: request.method,
      path: request.url,
      status,
      error:
        exception instanceof Error
          ? {
              name: exception.name,
              message: exception.message,
              ...(isProd ? {} : { stack: exception.stack }),
            }
          : String(exception),
    });

    response.status(status).json(body);
  }
}
