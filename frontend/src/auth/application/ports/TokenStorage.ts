import { Maybe } from '@app/common/src/Maybe';

export interface TokenStorage {
  saveAccessToken(token: string): void;
  getAccessToken(): Maybe<string>;
  clear(): void;
}

export class InMemoryTokenStorage implements TokenStorage {
  private accessToken: Maybe<string> = Maybe.none();

  saveAccessToken(token: string): void {
    this.accessToken = Maybe.some(token);
  }

  getAccessToken(): Maybe<string> {
    return this.accessToken;
  }

  clear(): void {
    this.accessToken = Maybe.none();
  }
}
