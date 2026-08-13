import { eq } from 'drizzle-orm';
import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';
import * as schema from '../../../shared/infrastructure/database/schema';

describe('The Admin API', () => {
  let app: ReturnType<typeof createServer>;

  beforeAll(async () => {
    process.env.ADMIN_EMAIL = 'admin@example.com';
    await Factory.connectToPostgresInMemory();
    app = createServer();
  });

  afterAll(async () => {
    delete process.env.ADMIN_EMAIL;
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

  async function loginAsAdmin(): Promise<string> {
    await postJson(ApiRoutes.Auth.Login, { email: 'admin@example.com' });
    const otp = await getOtpForEmail('admin@example.com');
    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'admin@example.com', code: otp });
    const body = await res.json();
    return body.accessToken;
  }

  async function loginAsMember(): Promise<string> {
    await postJson(ApiRoutes.Auth.Login, { email: 'member@example.com' });
    const otp = await getOtpForEmail('member@example.com');
    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'member@example.com', code: otp });
    const body = await res.json();
    return body.accessToken;
  }

  it('admin can create a user', async () => {
    const adminToken = await loginAsAdmin();

    const res = await postJson(
      ApiRoutes.Users.Create,
      { email: 'new@example.com', name: 'New User', role: 'member' },
      { Authorization: `Bearer ${adminToken}` }
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.email).toBe('new@example.com');
    expect(body.role).toBe('member');
  });

  it('admin can list all users', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(ApiRoutes.Users.List, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items.length).toBeGreaterThanOrEqual(1);
  });

  it('admin can change user role', async () => {
    const adminToken = await loginAsAdmin();
    const createRes = await postJson(
      ApiRoutes.Users.Create,
      { email: 'promote@example.com', name: 'To Promote' },
      { Authorization: `Bearer ${adminToken}` }
    );
    const createBody = await createRes.json();

    const res = await app.request(ApiRoutes.Users.Role.replace(':id', createBody.id), {
      method: 'PATCH',
      body: JSON.stringify({ role: 'admin' }),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.role).toBe('admin');
  });

  it('admin can delete a user', async () => {
    const adminToken = await loginAsAdmin();
    const createRes = await postJson(
      ApiRoutes.Users.Create,
      { email: 'delete@example.com', name: 'To Delete' },
      { Authorization: `Bearer ${adminToken}` }
    );
    const createBody = await createRes.json();

    const res = await app.request(ApiRoutes.Users.Delete.replace(':id', createBody.id), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(204);
  });

  it('member cannot access admin endpoints', async () => {
    const memberToken = await loginAsMember();

    const res = await app.request(ApiRoutes.Users.List, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });

    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('Admin access required');
  });

  it('unauthenticated cannot access admin endpoints', async () => {
    const res = await app.request(ApiRoutes.Users.List);

    expect(res.status).toBe(401);
  });
});
