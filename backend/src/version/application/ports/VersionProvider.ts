export interface VersionProvider {
  getVersion(): Promise<string>;
  getCommit(): Promise<string>;
}
