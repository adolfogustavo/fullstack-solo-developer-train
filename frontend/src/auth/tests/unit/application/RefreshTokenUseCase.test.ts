import { RefreshTokenUseCase } from '../../../application/RefreshTokenUseCase';
import { InMemoryTokenStorage } from '../../../application/ports/TokenStorage';
import type { SessionGateway } from '../../../application/ports/SessionGateway';

describe('The RefreshTokenUseCase', () => {
  const createDependencies = () => {
    const tokenStorage = new InMemoryTokenStorage();
    const sessionGateway: SessionGateway = {
      refresh: vi.fn().mockResolvedValue({
        accessToken: 'new-access-token',
      }),
      logout: vi.fn(),
    };
    const useCase = new RefreshTokenUseCase(tokenStorage, sessionGateway);
    return { useCase, tokenStorage, sessionGateway };
  };

  it('updates access token in storage on successful refresh', async () => {
    const { useCase, tokenStorage, sessionGateway } = createDependencies();

    await useCase.execute();

    expect(tokenStorage.getAccessToken().getOrElse('')).toBe('new-access-token');
    expect(sessionGateway.refresh).toHaveBeenCalledWith();
  });
});
