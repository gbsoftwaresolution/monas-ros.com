/* services/pricing-service/src/main.ts */

import 'reflect-metadata';

import { createLogger } from '@monas-ros/observability';
import { getEnvConfig } from './config/env.js';
import { createApp } from './create-app.js';

async function bootstrap(): Promise<void> {
  const env = getEnvConfig();
  const service = env.serviceName;
  const port = env.port;

  const logger = createLogger({ service });

  const app = await createApp();

  await app.listen(port);
  logger.info('service.started', { port });
}

void bootstrap();
