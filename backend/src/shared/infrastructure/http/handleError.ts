import { Context } from 'hono';
import { Logger } from '../../application/ports/Logger';
import { DomainError } from '../../domain/DomainError';

export function handleError(error: unknown, context: Context, logger: Logger, operation: string): Response {
  if (error instanceof DomainError) {
    const statusMap = {
      notFound: 404,
      validation: 422,
      other: 400,
    } as const;
    const status = statusMap[error.type];
    return context.json({ error: error.message }, status);
  }
  logger.error(error, `${operation} operation failed`);
  return context.json({ error: 'Internal server error' }, 500);
}
