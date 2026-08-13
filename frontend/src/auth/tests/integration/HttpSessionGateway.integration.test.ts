import { HttpSessionGateway } from '../../infrastructure/adapters/HttpSessionGateway';
import { HttpClient } from '../../../shared/infrastructure/http/HttpClient';
import { ApiRoutes } from '@app/common/src/api/routes';
import { authenticateUser } from '../../../shared/tests/integration/testHelper';

describe('The HttpSessionGateway', () => {
  const baseUrl = process.env.TEST_BACKEND_URL || 'http://localhost:4001';

  describe('refresh', () => {
    it('renews access token with valid refresh cookie', async () => {
      const email = `refresh-${Date.now()}@example.com`;
      const { refreshCookie } = await authenticateUser(email, 'Test User');

      const response = await fetch(`${baseUrl}${ApiRoutes.Auth.Refresh}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: refreshCookie,
        },
        credentials: 'include',
      });
      const body = await response.json();

      expect(response.ok).toBe(true);
      expect(body.accessToken).toBeDefined();
    });

    it('fails to refresh without a cookie', async () => {
      const response = await fetch(`${baseUrl}${ApiRoutes.Auth.Refresh}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      expect(response.ok).toBe(false);
    });
  });

  describe('logout', () => {
    it('invalidates the session', async () => {
      const email = `logout-${Date.now()}@example.com`;
      const { accessToken, refreshCookie } = await authenticateUser(email, 'Test User');

      const httpClient = new HttpClient(baseUrl);
      const gateway = new HttpSessionGateway(httpClient);
      await gateway.logout(accessToken);

      const response = await fetch(`${baseUrl}${ApiRoutes.Auth.Refresh}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: refreshCookie,
        },
      });

      expect(response.ok).toBe(false);
    });
  });
});
