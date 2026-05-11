export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("token");
};

export const getAuthUser = (): { name: string; email: string } | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = localStorage.getItem("user");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as { name: string; email: string };
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return Boolean(getAuthToken());
};

export const setAuthToken = (token: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
};

export const setAuthUser = (user: { name: string; email: string }): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearAuthToken = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
};

export const clearAuthUser = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("user");
};
