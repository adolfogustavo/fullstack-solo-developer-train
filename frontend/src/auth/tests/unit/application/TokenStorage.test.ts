import { InMemoryTokenStorage } from '../../../application/ports/TokenStorage';

describe('The InMemoryTokenStorage', () => {
  it('returns none when no access token is saved', () => {
    const storage = new InMemoryTokenStorage();

    const result = storage.getAccessToken();

    expect(result.isNone()).toBe(true);
  });

  it('saves and retrieves access token', () => {
    const storage = new InMemoryTokenStorage();

    storage.saveAccessToken('access-token');
    const result = storage.getAccessToken();

    expect(result.isSome()).toBe(true);
    expect(result.getOrElse('')).toBe('access-token');
  });

  it('clears the access token', () => {
    const storage = new InMemoryTokenStorage();
    storage.saveAccessToken('access-token');

    storage.clear();

    expect(storage.getAccessToken().isNone()).toBe(true);
  });
});
