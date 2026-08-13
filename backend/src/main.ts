import dotenv from 'dotenv';
dotenv.config();

import { createServer } from './shared/infrastructure/server';
import { Factory } from './shared/infrastructure/factory';

declare const Bun: {
  serve(options: { fetch: (req: Request) => Response | Promise<Response>; port: number }): void;
};

async function main(): Promise<void> {
  const logger = Factory.getLogger();
  const port = Number(process.env.BACKEND_PORT || 4000);
  const isTestMode = process.env.NODE_ENV === 'test';
  try {
    if (isTestMode) {
      await Factory.connectToPostgresInMemory();
      logger.info('Connected to PGlite (in-memory)');
    } else {
      await Factory.connectToPostgres();
      logger.info('Connected to PostgreSQL');
    }
    const server = createServer();
    Bun.serve({
      fetch: server.fetch,
      port,
    });
    logger.info(`Server running on port ${port}`);
    const shutdown = async () => {
      logger.info('Shutting down...');
      await Factory.disconnectFromPostgres();
      process.exit(0);
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    logger.error(error, 'Failed to start server');
    process.exit(1);
  }
}

main();
