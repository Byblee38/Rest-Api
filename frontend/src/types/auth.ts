export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    accessToken: string;
  };
}

export interface LogoutResponse {
  message: string;
}
