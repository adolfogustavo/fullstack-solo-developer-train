import type { TokenStorage } from './ports/TokenStorage';
import type { SessionGateway } from './ports/SessionGateway';

export class RefreshTokenUseCase {
  constructor(
    private tokenStorage: TokenStorage,
    private sessionGateway: SessionGateway
  ) {}

  async execute(): Promise<void> {
    const result = await this.sessionGateway.refresh();
    this.tokenStorage.saveAccessToken(result.accessToken);
  }
}
