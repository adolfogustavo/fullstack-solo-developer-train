export interface UserDTO {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
}
