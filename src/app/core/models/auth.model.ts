export type UserRole =
  | 'SuperAdmin'
  | 'Admin'
  | 'Manager'
  | 'Supervisor'
  | 'Employee';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole | string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: AuthUser;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}
