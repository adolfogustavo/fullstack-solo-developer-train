export interface RefreshResult {
  accessToken: string;
}

export interface SessionGateway {
  refresh(): Promise<RefreshResult>;
  logout(accessToken: string): Promise<void>;
}
