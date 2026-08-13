import { Context, Next } from 'hono';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { Email } from '../../domain/value-objects/Email';
import { TokenVerifier } from '../../../auth/application/ports/TokenVerifier';
import { extractBearerToken } from '../../../shared/infrastructure/http/extractBearerToken';

export function createAdminMiddleware(
  tokenVerifier: TokenVerifier,
  userRepository: UserRepository
): (context: Context, next: Next) => Promise<Response | void> {
  return async (context: Context, next: Next): Promise<Response | void> => {
    const authHeader = context.req.header('authorization');
    if (!authHeader) {
      return context.json({ error: 'Authorization header required' }, 401);
    }
    const maybeToken = extractBearerToken(authHeader);
    if (maybeToken.isNone()) {
      return context.json({ error: 'Invalid token format' }, 401);
    }
    const token = maybeToken.getOrThrow();
    try {
      const payload = tokenVerifier.verify(token);
      const email = Email.create(payload.email);
      const maybeUser = await userRepository.findByEmail(email);
      if (maybeUser.isNone()) {
        return context.json({ error: 'User not found' }, 401);
      }
      const user = maybeUser.getOrThrow();
      if (!user.isAdmin()) {
        return context.json({ error: 'Admin access required' }, 403);
      }
      context.set('userId', user.id.value);
      await next();
    } catch {
      return context.json({ error: 'Invalid token' }, 401);
    }
  };
}
