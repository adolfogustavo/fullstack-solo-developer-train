import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';
import * as schema from '../../../shared/infrastructure/database/schema';

describe('The Health API', () => {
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
    await db.delete(schema.health);
  });

  it('reports the system is healthy', async () => {
    const res = await app.request(ApiRoutes.Health);

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('healthy');
    expect(body.createdAt).toBeDefined();
    expect(body.lastCheckedAt).toBeDefined();
  });

  it('maintains the same health record on every request', async () => {
    const firstRes = await app.request(ApiRoutes.Health);
    const secondRes = await app.request(ApiRoutes.Health);

    const firstBody = await firstRes.json();
    const secondBody = await secondRes.json();
    expect(firstBody.id).toBe(secondBody.id);
  });

  it('measures uptime since first request', async () => {
    await app.request(ApiRoutes.Health);
    await new Promise((resolve) => setTimeout(resolve, 100));
    const secondRes = await app.request(ApiRoutes.Health);

    const secondBody = await secondRes.json();
    const createdAt = new Date(secondBody.createdAt).getTime();
    const lastCheckedAt = new Date(secondBody.lastCheckedAt).getTime();
    const uptimeMs = lastCheckedAt - createdAt;

    expect(uptimeMs).toBeGreaterThanOrEqual(100);
  });
});
