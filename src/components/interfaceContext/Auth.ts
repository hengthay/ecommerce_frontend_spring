// Define User Type
export interface User {
  id: string | number;
  username: string;
  email: string;
  role: "ADMIN" | "USER" | string;
  active: boolean
}

// Type of response
export interface AuthResponse {
  token?: string;
  accessToken?: string;
  user?: User;
}

// Type of login
export interface LoginCredentials {
  email: string;
  password: string;
}

// Type of register
export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
}