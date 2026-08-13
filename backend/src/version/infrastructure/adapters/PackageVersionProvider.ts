import * as fs from 'fs';
import { execSync } from 'child_process';
import * as path from 'path';

import { VersionProvider } from '../../application/ports/VersionProvider';

const appVersionEnvName = 'APP_VERSION';
const gitCommitEnvName = 'GIT_COMMIT';
const gitRevisionCommand = 'git rev-parse HEAD';
const unknownCommit = 'unknown';

export class PackageVersionProvider implements VersionProvider {
  constructor(
    private readTextFile: (filePath: string) => string = (filePath) => fs.readFileSync(filePath, 'utf-8'),
    private runCommand: (command: string) => string = (command) => execSync(command, { encoding: 'utf-8' }).trim()
  ) {}

  async getVersion(): Promise<string> {
    if (process.env[appVersionEnvName]) {
      return process.env[appVersionEnvName];
    }
    return this.readVersionFromPackage();
  }

  async getCommit(): Promise<string> {
    if (process.env[gitCommitEnvName]) {
      return process.env[gitCommitEnvName];
    }
    return this.readCommitFromGit();
  }

  private readVersionFromPackage(): string {
    const packageContent = this.readTextFile(this.resolvePackagePath());
    const packageJson = JSON.parse(packageContent);
    return packageJson.version;
  }

  private readCommitFromGit(): string {
    try {
      return this.runCommand(gitRevisionCommand);
    } catch {
      return unknownCommit;
    }
  }

  private resolvePackagePath(): string {
    return path.resolve(process.cwd(), '..', 'package.json');
  }
}
