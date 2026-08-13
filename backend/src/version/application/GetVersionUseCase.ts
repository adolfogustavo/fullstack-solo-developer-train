import { VersionProvider } from './ports/VersionProvider';
import { VersionDTO } from './VersionDTO';

export class GetVersionUseCase {
  constructor(private versionProvider: VersionProvider) {}

  async execute(): Promise<VersionDTO> {
    const version = await this.versionProvider.getVersion();
    const commit = await this.versionProvider.getCommit();

    return { version, commit };
  }
}
