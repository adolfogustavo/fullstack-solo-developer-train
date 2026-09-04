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
    expect(body.data.length).toBeGreaterThanOrEqual(1);
    expect(body.pagination).toMatchObject({ page: 1, pageSize: 20 });
  });

  it('admin can filter users by search text and role', async () => {
    const adminToken = await loginAsAdmin();
    await postJson(
      ApiRoutes.Users.Create,
      { email: 'searchable-admin@example.com', name: 'Searchable Admin', role: 'admin' },
      { Authorization: `Bearer ${adminToken}` }
    );
    await postJson(
      ApiRoutes.Users.Create,
      { email: 'other-member@example.com', name: 'Other Member', role: 'member' },
      { Authorization: `Bearer ${adminToken}` }
    );

    const res = await app.request(`${ApiRoutes.Users.List}?search=searchable&role=admin`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toHaveLength(1);
    expect(body.data[0].email).toBe('searchable-admin@example.com');
  });

  it('admin can page through the users list', async () => {
    const adminToken = await loginAsAdmin();
    for (let index = 0; index < 3; index++) {
      await postJson(
        ApiRoutes.Users.Create,
        { email: `paged${index}@example.com`, name: `Paged ${index}` },
        { Authorization: `Bearer ${adminToken}` }
      );
    }

    const res = await app.request(`${ApiRoutes.Users.List}?page=1&pageSize=2`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toHaveLength(2);
    expect(body.pagination).toMatchObject({ page: 1, pageSize: 2 });
    expect(body.pagination.total).toBeGreaterThanOrEqual(3);
  });

  it('falls back to default paging when page or pageSize is invalid', async () => {
    const adminToken = await loginAsAdmin();

    const res = await app.request(`${ApiRoutes.Users.List}?page=not-a-number&pageSize=-5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.pagination.page).toBe(1);
    expect(body.pagination.pageSize).toBe(20);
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
