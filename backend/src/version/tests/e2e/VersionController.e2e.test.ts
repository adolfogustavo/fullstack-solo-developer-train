import { createServer } from '../../../shared/infrastructure/server';
import { Factory } from '../../../shared/infrastructure/factory';
import { ApiRoutes } from '@app/common/src/api/routes';

describe('The Version API', () => {
  let app: ReturnType<typeof createServer>;

  beforeAll(async () => {
    await Factory.connectToPostgresInMemory();
    app = createServer();
  });

  afterAll(async () => {
    await Factory.disconnectFromPostgres();
  });

  it('returns version and commit on GET /version', async () => {
    const res = await app.request(ApiRoutes.Version);

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.version).toBe('1.0.0');
    expect(body.commit).toBeDefined();
  });
});
