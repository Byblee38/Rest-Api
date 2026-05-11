import { useState } from "react";
import { loginService } from "../api/services/auth.service";
import toast from "react-hot-toast";
import { setAuthToken, setAuthUser } from "./useAuth";

export const useLogin = () => {
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await loginService({ email, password });
      setAuthToken(response.user.accessToken);
      setAuthUser({ name: response.user.name, email: response.user.email });
      toast.success(response.message);
      return response;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login gagal");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    login,
    loading,
  };
};
