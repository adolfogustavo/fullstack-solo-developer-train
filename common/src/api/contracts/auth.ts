import type { UserDTO } from './users';

export interface LoginRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  code: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserDTO;
}

export interface MessageResponse {
  message: string;
}

export interface ErrorResponse {
  error: string;
}
