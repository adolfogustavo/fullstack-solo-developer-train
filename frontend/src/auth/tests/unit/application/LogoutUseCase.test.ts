import { LogoutUseCase } from '../../../application/LogoutUseCase';
import { InMemoryTokenStorage } from '../../../application/ports/TokenStorage';
import type { SessionGateway } from '../../../application/ports/SessionGateway';

describe('The LogoutUseCase', () => {
  const createDependencies = () => {
    const tokenStorage = new InMemoryTokenStorage();
    tokenStorage.saveAccessToken('access-token');
    const sessionGateway: SessionGateway = {
      refresh: vi.fn(),
      logout: vi.fn(),
    };
    const useCase = new LogoutUseCase(tokenStorage, sessionGateway);
    return { useCase, tokenStorage, sessionGateway };
  };

  it('clears access token and calls backend logout', async () => {
    const { useCase, tokenStorage, sessionGateway } = createDependencies();

    await useCase.execute();

    expect(tokenStorage.getAccessToken().isNone()).toBe(true);
    expect(sessionGateway.logout).toHaveBeenCalledWith('access-token');
  });

  it('clears token even without calling backend when no token exists', async () => {
    const tokenStorage = new InMemoryTokenStorage();
    const sessionGateway: SessionGateway = { refresh: vi.fn(), logout: vi.fn() };
    const useCase = new LogoutUseCase(tokenStorage, sessionGateway);

    await useCase.execute();

    expect(sessionGateway.logout).not.toHaveBeenCalled();
  });
});
