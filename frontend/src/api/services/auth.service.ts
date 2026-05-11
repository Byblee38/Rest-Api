import api from "../axios";
import type {
  LoginPayload,
  LoginResponse,
  LogoutResponse,
} from "../../types/auth";

export const loginService = async (
  payload: LoginPayload,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/v1/auth/login", payload);
  return response.data;
};

export const logoutService = async (): Promise<LogoutResponse> => {
  const response = await api.post<LogoutResponse>("/v1/auth/logout");
  return response.data;
};
