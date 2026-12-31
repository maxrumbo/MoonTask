import type { Locale, TaskStatus } from "@/types";

export function getTodayLocalIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(deadline: string | null, status: TaskStatus): boolean {
  if (!deadline || status === "Done") return false;
  return deadline < getTodayLocalIso();
}

export function isTaskDueToday(deadline: string | null): boolean {
  if (!deadline) return false;
  return deadline === getTodayLocalIso();
}

export function formatDeadline(deadline: string | null, locale: Locale): string {
  if (!deadline) return "";
  const [year, month, day] = deadline.split("-").map(Number);
  if (!year || !month || !day) return deadline;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dateObj);
}
