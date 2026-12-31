import { apiRequest } from "@/lib/api-client";
import type { ChatHistoryItem, ChatResponse, Locale } from "@/types";

export function sendChatMessage(
  message: string,
  history: ChatHistoryItem[],
  locale?: Locale,
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>("/chat", {
    method: "POST",
    body: JSON.stringify({ message, history, locale }),
  });
}
