import { Context, Next } from 'hono';
import { UserRepository } from '../../../users/domain/repositories/UserRepository';
import { Email } from '../../../users/domain/value-objects/Email';
import { TokenVerifier } from '../../application/ports/TokenVerifier';
import { extractBearerToken } from '../../../shared/infrastructure/http/extractBearerToken';

export function createAuthMiddleware(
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
      context.set('userId', user.id.value);
      await next();
    } catch {
      return context.json({ error: 'Invalid token' }, 401);
    }
  };
}
