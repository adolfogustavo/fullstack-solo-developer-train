import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';
import * as schema from '../../../shared/infrastructure/database/schema';
import { eq } from 'drizzle-orm';

describe('The GET /users endpoint with criteria', () => {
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

  it('returns paginated response with default criteria', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(ApiRoutes.Users.List, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items).toBeDefined();
    expect(body.total).toBeDefined();
    expect(body.page).toBe(1);
    expect(body.limit).toBe(10);
    expect(body.totalPages).toBeDefined();
  });

  it('filters users by search query param', async () => {
    const adminToken = await loginAsAdmin();
    await postJson(
      ApiRoutes.Users.Create,
      { email: 'findme@example.com', name: 'Find Me' },
      { Authorization: `Bearer ${adminToken}` }
    );

    const res = await app.request(`${ApiRoutes.Users.List}?search=findme`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    const body = await res.json();
    expect(body.items.length).toBeGreaterThanOrEqual(1);
    expect(body.items.some((u: { email: string }) => u.email === 'findme@example.com')).toBe(true);
  });

  it('filters users by role query param', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(`${ApiRoutes.Users.List}?role=admin`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    const body = await res.json();
    expect(body.items.every((u: { role: string }) => u.role === 'admin')).toBe(true);
  });

  it('paginates with page and limit params', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(`${ApiRoutes.Users.List}?page=1&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    const body = await res.json();
    expect(body.page).toBe(1);
    expect(body.limit).toBe(5);
  });

  it('includes createdAt in user items', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(ApiRoutes.Users.List, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    const body = await res.json();
    expect(body.items[0].createdAt).toBeDefined();
  });
});
