import type { TaskStatus } from "@/types";

export const TASK_STATUSES: TaskStatus[] = ["Todo", "In Progress", "Done"];

export const DEMO_ACCOUNTS = [
  { username: "admin", name: "Admin", password: "password123" },
  { username: "budi", name: "Budi Santoso", password: "password123" },
  { username: "siti", name: "Siti Rahma", password: "password123" },
  { username: "andi", name: "Andi Wijaya", password: "password123" },
] as const;

export const STORAGE_KEYS = {
  TOKEN: "moontask_token",
  USER: "moontask_user",
  LOCALE: "moontask_locale",
} as const;
