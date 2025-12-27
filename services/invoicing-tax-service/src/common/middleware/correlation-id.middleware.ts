/* services/invoicing-tax-service/src/common/middleware/correlation-id.middleware.ts */

import type { NextFunction, Request, Response } from 'express';

import { createCorrelationId, runWithRequestContext } from '@monas-ros/observability';

export function correlationIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const headerValue = req.header('x-correlation-id');
  const correlationId =
    typeof headerValue === 'string' && headerValue.length > 0 ? headerValue : createCorrelationId();

  res.setHeader('x-correlation-id', correlationId);
  runWithRequestContext({ correlationId }, () => next());
}
