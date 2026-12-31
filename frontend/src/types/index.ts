export type TaskStatus = "Todo" | "In Progress" | "Done";

export type Locale = "en" | "id";

export interface UserSummary {
  id: number;
  name: string;
  username: string;
}

export interface User extends UserSummary {
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: User;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  deadline: string | null;
  assignee_id: number | null;
  assignee: UserSummary | null;
  created_at: string;
  updated_at: string;
}

export interface TaskPayload {
  title: string;
  description: string | null;
  status: TaskStatus;
  deadline: string | null;
  assignee_id: number | null;
}

export interface TaskFiltersState {
  status: TaskStatus | "";
  assigneeId: string;
  search: string;
}

export interface ChatHistoryItem {
  role: "user" | "model";
  content: string;
}

export interface ChatResponse {
  reply: string;
  tools_used: string[];
}
