import type { TokenStorage } from './ports/TokenStorage';
import type { SessionGateway } from './ports/SessionGateway';

export class LogoutUseCase {
  constructor(
    private tokenStorage: TokenStorage,
    private sessionGateway: SessionGateway
  ) {}

  async execute(): Promise<void> {
    const accessToken = this.tokenStorage.getAccessToken().getOrElse('');
    this.tokenStorage.clear();
    if (accessToken) {
      await this.sessionGateway.logout(accessToken);
    }
  }
}
