import { apiRequest } from "@/lib/api-client";
import type { Task, TaskFiltersState, TaskPayload, TaskStatus } from "@/types";

export function fetchTasks(filters?: Partial<TaskFiltersState>): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.assigneeId) params.set("assignee_id", filters.assigneeId);
  if (filters?.search?.trim()) params.set("search", filters.search.trim());

  const query = params.toString();
  return apiRequest<Task[]>(query ? `/tasks?${query}` : "/tasks");
}

export function createTask(payload: TaskPayload): Promise<Task> {
  return apiRequest<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTask(id: number, payload: TaskPayload): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteTask(id: number): Promise<void> {
  return apiRequest<void>(`/tasks/${id}`, {
    method: "DELETE",
  });
}
