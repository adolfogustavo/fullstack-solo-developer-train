import jwt from 'jsonwebtoken';
import { Hono } from 'hono';
import { createAuthMiddleware } from '../../../../infrastructure/http/AuthMiddleware';
import { JWTTokenVerifier } from '../../../../infrastructure/adapters/JWTTokenVerifier';
import { InMemoryUserRepository } from '../../../../../users/domain/repositories/UserRepository';
import { User } from '../../../../../users/domain/entities/User';
import { Email } from '../../../../../users/domain/value-objects/Email';

describe('The AuthMiddleware', () => {
  const secret = 'test-secret';
  const tokenVerifier = new JWTTokenVerifier(secret);

  function createApp(userRepository: InMemoryUserRepository) {
    const app = new Hono<{ Variables: { userId: string } }>();
    const middleware = createAuthMiddleware(tokenVerifier, userRepository);
    app.use('/protected/*', middleware);
    app.get('/protected/test', (context) => context.json({ userId: context.get('userId') }));
    return app;
  }

  it('adds userId to context for valid token', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test');
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(user);
    const token = jwt.sign({ email: 'test@example.com' }, secret);
    const app = createApp(userRepository);

    const res = await app.request('/protected/test', {
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.userId).toBe(user.id.value);
  });

  it('requires authorization header', async () => {
    const userRepository = new InMemoryUserRepository();
    const app = createApp(userRepository);

    const res = await app.request('/protected/test');

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'Authorization header required' });
  });

  it('does not accept invalid token format', async () => {
    const userRepository = new InMemoryUserRepository();
    const app = createApp(userRepository);

    const res = await app.request('/protected/test', {
      headers: { authorization: 'InvalidFormat' },
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'Invalid token format' });
  });

  it('does not accept invalid token signature', async () => {
    const wrongTokenVerifier = new JWTTokenVerifier('wrong-secret');
    const userRepository = new InMemoryUserRepository();
    const app = new Hono<{ Variables: { userId: string } }>();
    const middleware = createAuthMiddleware(wrongTokenVerifier, userRepository);
    app.use('/protected/*', middleware);
    app.get('/protected/test', (context) => context.json({ userId: context.get('userId') }));
    const token = jwt.sign({ email: 'test@example.com' }, secret);

    const res = await app.request('/protected/test', {
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'Invalid token' });
  });

  it('requires existing user', async () => {
    const userRepository = new InMemoryUserRepository();
    const app = createApp(userRepository);
    const token = jwt.sign({ email: 'nonexistent@example.com' }, secret);

    const res = await app.request('/protected/test', {
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'User not found' });
  });
});
