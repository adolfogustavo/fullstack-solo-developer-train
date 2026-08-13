import { eq } from 'drizzle-orm';
import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';
import * as schema from '../../../shared/infrastructure/database/schema';

describe('The Auth API', () => {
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

  async function getOtpForEmail(email: string): Promise<string> {
    const db = Factory.getDb();
    const rows = await db.select().from(schema.loginAttempts).where(eq(schema.loginAttempts.email, email));
    return rows[0]?.otpCode as string;
  }

  function postJson(path: string, data: object, headers: Record<string, string> = {}): Promise<Response> {
    return app.request(path, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  }

  function extractRefreshCookie(res: Response): string {
    const cookies = res.headers.getSetCookie();
    const match = cookies.find((c) => c.startsWith('refreshToken='));
    return match ?? '';
  }

  it('allows user registration', async () => {
    const res = await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.email).toBe('test@example.com');
    expect(body.name).toBe('John Doe');
    expect(body.id).toBeDefined();
  });

  it('requires email for registration', async () => {
    const res = await postJson(ApiRoutes.Users.Register, { name: 'John Doe' });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('email is required');
  });

  it('does not allow duplicate registration', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });

    const res = await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'Jane Doe' });

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error).toContain('already exists');
  });

  it('initiates login for registered user', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });

    const res = await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toContain('OTP');
  });

  it('auto-creates user on first login', async () => {
    const res = await postJson(ApiRoutes.Auth.Login, { email: 'new@example.com' });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toContain('OTP');
  });

  it('requires active login session', async () => {
    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '123456' });

    expect(res.status).toBe(404);
  });

  it('does not accept wrong OTP code', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });

    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error).toContain('Invalid');
  });

  it('grants access token in body and refresh token as HttpOnly cookie', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    const otp = await getOtpForEmail('test@example.com');

    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: otp });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.accessToken).toBeDefined();
    expect(body.refreshToken).toBeUndefined();
    const cookie = extractRefreshCookie(res);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/auth');
  });

  it('blocks verification after 5 failed OTP attempts', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });

    const res = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: '000000' });

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error).toContain('Too many failed attempts');
  });

  it('refreshes tokens with valid refresh cookie', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    const otp = await getOtpForEmail('test@example.com');
    const verifyRes = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: otp });
    const cookie = extractRefreshCookie(verifyRes);

    const res = await app.request(ApiRoutes.Auth.Refresh, {
      method: 'POST',
      headers: { Cookie: cookie },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.accessToken).toBeDefined();
    expect(body.refreshToken).toBeUndefined();
    expect(extractRefreshCookie(res)).toContain('refreshToken=');
  });

  it('rejects refresh without cookie', async () => {
    const res = await app.request(ApiRoutes.Auth.Refresh, { method: 'POST' });

    expect(res.status).toBe(400);
  });

  it('invalidates session on logout', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    const otp = await getOtpForEmail('test@example.com');
    const verifyRes = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: otp });
    const verifyBody = await verifyRes.json();
    const accessToken = verifyBody.accessToken;
    const cookie = extractRefreshCookie(verifyRes);

    const logoutRes = await app.request(ApiRoutes.Auth.Logout, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(logoutRes.status).toBe(200);

    const refreshRes = await app.request(ApiRoutes.Auth.Refresh, {
      method: 'POST',
      headers: { Cookie: cookie },
    });

    expect(refreshRes.status).toBe(422);
  });

  it('invalidates previous session on new login', async () => {
    await postJson(ApiRoutes.Users.Register, { email: 'test@example.com', name: 'John Doe' });
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    const otp1 = await getOtpForEmail('test@example.com');
    const verifyRes1 = await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: otp1 });
    const oldCookie = extractRefreshCookie(verifyRes1);
    await postJson(ApiRoutes.Auth.Login, { email: 'test@example.com' });
    const otp2 = await getOtpForEmail('test@example.com');
    await postJson(ApiRoutes.Auth.Verify, { email: 'test@example.com', code: otp2 });

    const refreshRes = await app.request(ApiRoutes.Auth.Refresh, {
      method: 'POST',
      headers: { Cookie: oldCookie },
    });

    expect(refreshRes.status).toBe(422);
  });
});
