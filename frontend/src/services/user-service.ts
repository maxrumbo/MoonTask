import { apiRequest } from "@/lib/api-client";
import type { User } from "@/types";

export function fetchUsers(): Promise<User[]> {
  return apiRequest<User[]>("/users");
}
