import { apiRequest } from "@/lib/api-client";
import type { AuthResponse, User } from "@/types";

export function loginRequest(username: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    authenticated: false,
    body: JSON.stringify({ username, password }),
  });
}

export function registerRequest(
  name: string,
  username: string,
  password: string,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    authenticated: false,
    body: JSON.stringify({ name, username, password }),
  });
}

export function getMeRequest(): Promise<User> {
  return apiRequest<User>("/auth/me");
}
