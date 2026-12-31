"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MessageSquare, Send, Sparkles, SquarePen, X } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { ApiError } from "@/lib/api-client";
import { sendChatMessage } from "@/services/chat-service";
import type { ChatHistoryItem } from "@/types";

interface ChatMessage {
  id: number;
  role: "user" | "model";
  content: string;
}

export function ChatWidget() {
  const { locale, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const nextIdRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  async function submitPrompt(rawText: string) {
    const text = rawText.trim();
    if (!text || loading) return;

    const history: ChatHistoryItem[] = messages.slice(-10).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      role: "user",
      content: text,
    };

    setInput("");
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await sendChatMessage(text, history, locale);
      setMessages((prev) => [
        ...prev,
        {
          id: nextIdRef.current++,
          role: "model",
          content: response.reply,
        },
      ]);
    } catch (err) {
      let errorText = t.chat.errors.unavailable;
      if (err instanceof ApiError) {
        if (err.status === 503) {
          errorText = t.chat.errors.notConfigured;
        } else if (err.status === 0) {
          errorText = t.chat.errors.network;
        }
      }
      setMessages((prev) => [
        ...prev,
        {
          id: nextIdRef.current++,
          role: "model",
          content: errorText,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitPrompt(input);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-5 sm:bottom-5 sm:gap-3">
      {open ? (
        <section
          id="moontask-chat-panel"
          aria-label={t.chat.title}
          className="flex h-[460px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_16px_44px_rgba(22,32,51,0.18)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-[#3B4B75] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <h2 className="truncate text-sm font-semibold">{t.chat.title}</h2>
                <p className="mt-0.5 truncate text-[11px] text-blue-100/90">
                  {t.chat.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  aria-label={t.chat.clear}
                  title={t.chat.clear}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <SquarePen className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{t.chat.clear}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.common.close}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-blue-100 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 space-y-3 overflow-y-auto bg-[#F5F7FB] p-3.5"
            aria-live="polite"
          >
            <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700 shadow-2xs">
              {t.chat.welcome}
            </div>

            {messages.length === 0 ? (
              <div className="space-y-1.5 pt-1">
                <p className="px-1 text-[11px] font-medium text-slate-500">
                  {t.chat.promptsLabel}
                </p>
                <div className="flex flex-col gap-1.5">
                  {t.chat.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitPrompt(prompt)}
                      className="cursor-pointer rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left text-xs leading-snug text-slate-700 transition-colors hover:border-[#3B4B75]/40 hover:bg-[#EDF2FA] hover:text-[#162033] focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-tr-sm bg-[#3B4B75] text-white"
                      : "rounded-tl-sm border border-slate-200/80 bg-white text-slate-800 shadow-2xs"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-2xs">
                  {t.chat.thinking}
                </div>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200/80 bg-white p-2.5">
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="moontask-chat-input">
                {t.chat.placeholder}
              </label>
              <input
                id="moontask-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                placeholder={t.chat.placeholder}
                className="min-h-9 flex-1 rounded-full border border-slate-200/90 bg-[#F5F7FB] px-3.5 text-xs text-[#162033] placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
              />
              <button
                type="button"
                id="moontask-chat-send"
                disabled={!input.trim() || loading}
                onClick={() => submitPrompt(input)}
                aria-label={t.chat.send}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#3B4B75] text-white transition-colors hover:bg-[#2C3A5E] disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4B75]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        id="moontask-chat-launcher"
        aria-expanded={open}
        aria-controls="moontask-chat-panel"
        aria-label={t.chat.launcherLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3B4B75] text-sm font-semibold text-white shadow-lg shadow-[#162033]/20 transition-all hover:bg-[#2C3A5E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4B75] sm:h-12 sm:w-auto sm:px-4"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{t.chat.title}</span>
      </button>
    </div>
  );
}
