import { eq } from 'drizzle-orm';
import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';
import * as schema from '../../../shared/infrastructure/database/schema';

describe('The Profile API', () => {
  let app: ReturnType<typeof createServer>;

  beforeAll(async () => {
    await Factory.connectToPostgresInMemory();
    app = createServer();
  });

  afterAll(async () => {
    await Factory.disconnectFromPostgres();
  });

  beforeEach(async () => {
    const db = Factory.getDb();
    await db.delete(schema.sessions);
    await db.delete(schema.loginAttempts);
    await db.delete(schema.users);
  });

  function postJson(path: string, data: object, headers: Record<string, string> = {}): Promise<Response> {
    return app.request(path, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  }

  async function getOtpForEmail(email: string): Promise<string> {
    const db = Factory.getDb();
    const rows = await db.select().from(schema.loginAttempts).where(eq(schema.loginAttempts.email, email));
    return rows[0]?.otpCode as string;
  }

  async function registerAndLogin(email: string, name: string): Promise<string> {
    await postJson(ApiRoutes.Users.Register, { email, name });
    await postJson(ApiRoutes.Auth.Login, { email });
    const otp = await getOtpForEmail(email);
    const verifyRes = await postJson(ApiRoutes.Auth.Verify, { email, code: otp });
    const body = await verifyRes.json();
    return body.accessToken;
  }

  it('provides user profile for authenticated request', async () => {
    const token = await registerAndLogin('test@example.com', 'John Doe');

    const res = await app.request(ApiRoutes.Profile.Me, {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.email).toBe('test@example.com');
    expect(body.name).toBe('John Doe');
    expect(body.id).toBeDefined();
  });

  it('requires authentication for profile', async () => {
    const res = await app.request(ApiRoutes.Profile.Me);

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Authorization');
  });

  it('allows name change for authenticated request', async () => {
    const token = await registerAndLogin('test@example.com', 'John Doe');

    const res = await app.request(ApiRoutes.Profile.Me, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Jane Doe' }),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.name).toBe('Jane Doe');
    expect(body.email).toBe('test@example.com');
  });

  it('requires authentication for name update', async () => {
    const res = await app.request(ApiRoutes.Profile.Me, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Jane Doe' }),
      headers: { 'Content-Type': 'application/json' },
    });

    expect(res.status).toBe(401);
  });
});
