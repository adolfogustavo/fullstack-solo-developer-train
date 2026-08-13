import { describe, it, expect } from 'vitest';
import { GetVersionUseCase } from '../../../application/GetVersionUseCase';
import { VersionProvider } from '../../../application/ports/VersionProvider';

describe('The GetVersion use case', () => {
  it('provides the application version information', async () => {
    const fakeProvider: VersionProvider = {
      getVersion: async () => '1.2.3',
      getCommit: async () => 'abc123',
    };
    const useCase = new GetVersionUseCase(fakeProvider);

    const result = await useCase.execute();

    expect(result.version).toBe('1.2.3');
    expect(result.commit).toBe('abc123');
  });
});
