import { STORAGE_KEYS } from "@/lib/constants";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000/api";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEYS.TOKEN);
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.TOKEN);
  window.localStorage.removeItem(STORAGE_KEYS.USER);
}

interface RequestOptions extends RequestInit {
  authenticated?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { authenticated = true, headers: customHeaders, ...rest } = options;
  const token = authenticated ? getStoredToken() : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
    });
  } catch {
    throw new ApiError(0, "Network error");
  }

  if (response.status === 401) {
    const body = await response.json().catch(() => ({ detail: "Unauthorized" }));
    const detail = typeof body?.detail === "string" ? body.detail : "Unauthorized";
    // Only redirect when an existing authenticated session expired (not during login failure).
    if (authenticated && token && typeof window !== "undefined") {
      clearStoredSession();
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }
    throw new ApiError(401, detail);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    let detail = response.statusText || "Request failed";
    if (body && typeof body.detail === "string") {
      detail = body.detail;
    } else if (body && Array.isArray(body.detail) && body.detail[0]?.msg) {
      detail = String(body.detail[0].msg);
    }
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
