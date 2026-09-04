import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { ApiRoutes } from '@app/common/src/api/routes';
import { HttpUserRepository } from '../../infrastructure/adapters/HttpUserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { AuthenticatedHttpClient } from '../../../shared/infrastructure/http/AuthenticatedHttpClient';
import { HttpClient } from '../../../shared/infrastructure/http/HttpClient';
import { InMemoryTokenStorage } from '../../../auth/application/ports/TokenStorage';
import type { SessionGateway } from '../../../auth/application/ports/SessionGateway';
import { requestOTP, getTestOTP } from '../../../shared/tests/integration/testHelper';

function getBaseUrl(): string {
  return process.env.TEST_BACKEND_URL || 'http://localhost:4001';
}

const noOrder = () => ({ orderBy: Maybe.none<string>(), orderType: 'NONE' as const });

async function loginAsAdmin(): Promise<string> {
  await requestOTP('admin@example.com');
  const response = await fetch(`${getBaseUrl()}${ApiRoutes.Auth.Verify}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', code: getTestOTP() }),
  });
  const body = await response.json();
  return body.accessToken;
}

async function createAuthenticatedRepository(): Promise<HttpUserRepository> {
  const accessToken = await loginAsAdmin();
  const tokenStorage = new InMemoryTokenStorage();
  tokenStorage.saveAccessToken(accessToken);
  const sessionGateway: SessionGateway = {
    refresh: () => Promise.reject(new Error('refresh should not be called')),
    logout: () => Promise.resolve(),
  };
  const authenticatedClient = new AuthenticatedHttpClient(new HttpClient(getBaseUrl()), tokenStorage, sessionGateway);
  return new HttpUserRepository(authenticatedClient);
}

describe('The HttpUserRepository matching', () => {
  it('fetches users filtered by search text from the API', async () => {
    const repository = await createAuthenticatedRepository();
    const uniqueTerm = `findme${Date.now()}`;
    await repository.create(User.create(Email.create(`${uniqueTerm}@example.com`), uniqueTerm));
    const criteria = Criteria.create([{ field: 'search', operator: 'CONTAINS', value: uniqueTerm }], noOrder());

    const result = await repository.matching(criteria);

    expect(result.data).toHaveLength(1);
    expect(result.data[0].email.value).toBe(`${uniqueTerm}@example.com`);
    expect(result.pagination).toMatchObject({ page: 1, total: 1 });
  });
});
