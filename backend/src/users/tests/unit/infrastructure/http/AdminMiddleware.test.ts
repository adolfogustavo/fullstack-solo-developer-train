import jwt from 'jsonwebtoken';
import { Hono } from 'hono';
import { createAdminMiddleware } from '../../../../infrastructure/http/AdminMiddleware';
import { JWTTokenVerifier } from '../../../../../auth/infrastructure/adapters/JWTTokenVerifier';
import { InMemoryUserRepository } from '../../../../domain/repositories/UserRepository';
import { User } from '../../../../domain/entities/User';
import { Email } from '../../../../domain/value-objects/Email';
import { UserRole } from '../../../../domain/value-objects/UserRole';

describe('The AdminMiddleware', () => {
  const secret = 'test-secret';
  const tokenVerifier = new JWTTokenVerifier(secret);

  function createApp(userRepository: InMemoryUserRepository) {
    const app = new Hono<{ Variables: { userId: string } }>();
    const middleware = createAdminMiddleware(tokenVerifier, userRepository);
    app.use('/admin/*', middleware);
    app.get('/admin/test', (context) => context.json({ userId: context.get('userId') }));
    return app;
  }

  it('allows request when user is admin', async () => {
    const user = User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin());
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(user);
    const token = jwt.sign({ email: 'admin@example.com' }, secret);
    const app = createApp(userRepository);

    const res = await app.request('/admin/test', {
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.userId).toBe(user.id.value);
  });

  it('denies access when user is member', async () => {
    const user = User.create(Email.create('member@example.com'), 'Member');
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(user);
    const token = jwt.sign({ email: 'member@example.com' }, secret);
    const app = createApp(userRepository);

    const res = await app.request('/admin/test', {
      headers: { authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toEqual({ error: 'Admin access required' });
  });

  it('requires authorization header', async () => {
    const userRepository = new InMemoryUserRepository();
    const app = createApp(userRepository);

    const res = await app.request('/admin/test');

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'Authorization header required' });
  });
});
