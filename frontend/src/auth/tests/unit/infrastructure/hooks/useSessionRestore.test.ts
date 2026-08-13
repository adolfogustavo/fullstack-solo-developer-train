import { renderHook, waitFor } from '@testing-library/react';
import { useSessionRestore } from '../../../../infrastructure/ui/hooks/useSessionRestore';
import { InMemoryTokenStorage } from '../../../../application/ports/TokenStorage';
import type { RefreshTokenUseCase } from '../../../../application/RefreshTokenUseCase';

function createValidToken(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `${header}.${payload}.signature`;
}

function createRefreshStub(shouldFail = false): RefreshTokenUseCase {
  return {
    execute: shouldFail ? () => Promise.reject(new Error('Refresh failed')) : () => Promise.resolve(),
  } as RefreshTokenUseCase;
}

describe('The useSessionRestore', () => {
  it('identifies as authenticated when token exists in memory', () => {
    const tokenStorage = new InMemoryTokenStorage();
    tokenStorage.saveAccessToken(createValidToken());
    const refreshToken = createRefreshStub();

    const { result } = renderHook(() => useSessionRestore(tokenStorage, refreshToken));

    expect(result.current.status).toBe('authenticated');
    expect(result.current.isRestoring).toBe(false);
  });

  it('restores session successfully when no token but refresh succeeds', async () => {
    const tokenStorage = new InMemoryTokenStorage();
    const refreshToken = createRefreshStub();

    const { result } = renderHook(() => useSessionRestore(tokenStorage, refreshToken));

    expect(result.current.status).toBe('restoring');
    expect(result.current.isRestoring).toBe(true);

    await waitFor(() => {
      expect(result.current.status).toBe('authenticated');
    });
  });

  it('fails to restore session when refresh fails', async () => {
    const tokenStorage = new InMemoryTokenStorage();
    const refreshToken = createRefreshStub(true);

    const { result } = renderHook(() => useSessionRestore(tokenStorage, refreshToken));

    expect(result.current.status).toBe('restoring');

    await waitFor(() => {
      expect(result.current.status).toBe('unauthenticated');
    });
  });
});
