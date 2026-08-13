import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PackageVersionProvider } from '../../../../infrastructure/adapters/PackageVersionProvider';

describe('The PackageVersionProvider', () => {
  let originalAppVersion: string | undefined;
  let originalGitCommit: string | undefined;

  beforeEach(() => {
    originalAppVersion = process.env.APP_VERSION;
    originalGitCommit = process.env.GIT_COMMIT;
  });

  afterEach(() => {
    restoreEnvironmentVariable('APP_VERSION', originalAppVersion);
    restoreEnvironmentVariable('GIT_COMMIT', originalGitCommit);
  });

  it('uses APP_VERSION when set', async () => {
    process.env.APP_VERSION = '2.0.0';

    const provider = new PackageVersionProvider(
      () => {
        throw new Error('should not read file');
      },
      () => {
        throw new Error('should not run git');
      }
    );

    const version = await provider.getVersion();

    expect(version).toBe('2.0.0');
  });

  it('reads version from package.json when APP_VERSION is not set', async () => {
    delete process.env.APP_VERSION;

    const provider = new PackageVersionProvider(
      () => '{"version": "1.0.0"}',
      () => {
        throw new Error('should not run git');
      }
    );

    const version = await provider.getVersion();

    expect(version).toBe('1.0.0');
  });

  it('uses GIT_COMMIT when set', async () => {
    process.env.GIT_COMMIT = 'def456';

    const provider = new PackageVersionProvider(
      () => {
        throw new Error('should not read file');
      },
      () => {
        throw new Error('should not run git');
      }
    );

    const commit = await provider.getCommit();

    expect(commit).toBe('def456');
  });

  it('falls back to git command when GIT_COMMIT is not set', async () => {
    delete process.env.GIT_COMMIT;

    const provider = new PackageVersionProvider(
      () => {
        throw new Error('should not read file');
      },
      () => 'abc123'
    );

    const commit = await provider.getCommit();

    expect(commit).toBe('abc123');
  });

  it('returns unknown when git command fails', async () => {
    delete process.env.GIT_COMMIT;

    const provider = new PackageVersionProvider(
      () => {
        throw new Error('should not read file');
      },
      () => {
        throw new Error('git not found');
      }
    );

    const commit = await provider.getCommit();

    expect(commit).toBe('unknown');
  });
});

function restoreEnvironmentVariable(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
    return;
  }
  process.env[name] = value;
}
