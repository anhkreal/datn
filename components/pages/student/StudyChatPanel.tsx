"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { sendStudentDocChat, type DocChatLanguage } from "@/lib/api/studentDocChat";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: { snippet: string; page: number | null }[];
  outOfScope?: boolean;
};

type StudyChatPanelProps = {
  enrollmentId: number;
  itemId: number;
  itemTitle: string;
  materialType: string;
  hasFile: boolean;
  variant?: "inline" | "compact";
  onError?: (message: string) => void;
};

const GREETING: Record<DocChatLanguage, string> = {
  vi: "Hỏi về nội dung file này (chỉ dựa trên tài liệu).",
  en: "Ask about this file (answers based on the document only).",
};

export function StudyChatPanel({
  enrollmentId,
  itemId,
  itemTitle,
  materialType,
  hasFile,
  variant = "inline",
  onError,
}: StudyChatPanelProps) {
  const [language, setLanguage] = useState<DocChatLanguage>("vi");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const isSupported = hasFile && (materialType === "pdf" || materialType === "docx");

  useEffect(() => {
    setMessages([
      {
        id: "greeting",
        role: "assistant",
        content: GREETING[language],
      },
    ]);
    setInput("");
  }, [itemId, language]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const pushAssistant = useCallback(
    (payload: {
      content: string;
      citations?: ChatMessage["citations"];
      outOfScope?: boolean;
    }) => {
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: payload.content,
          citations: payload.citations,
          outOfScope: payload.outOfScope,
        },
      ]);
    },
    [],
  );

  const runChat = useCallback(
    async (mode: "ask" | "summarize", question?: string) => {
      if (!isSupported || isLoading) return;

      const trimmed = (question ?? "").trim();
      if (mode === "ask" && !trimmed) return;

      if (mode === "ask") {
        setMessages((current) => [
          ...current,
          { id: `user-${Date.now()}`, role: "user", content: trimmed },
        ]);
        setInput("");
      }

      setIsLoading(true);
      try {
        const response = await sendStudentDocChat(enrollmentId, itemId, {
          message: mode === "summarize" ? undefined : trimmed,
          language,
          mode,
        });
        pushAssistant({
          content: response.answer,
          citations: response.citations,
          outOfScope: response.out_of_scope,
        });
      } catch (err) {
        onError?.(err instanceof Error ? err.message : "Không thể gửi câu hỏi.");
      } finally {
        setIsLoading(false);
      }
    },
    [enrollmentId, isLoading, isSupported, itemId, language, onError, pushAssistant],
  );

  const containerClass =
    variant === "compact"
      ? "flex min-h-0 flex-1 flex-col"
      : "flex min-h-[min(70vh,36rem)] flex-col rounded-xl border border-outline-variant bg-surface-container-low p-lg";

  const messageAreaClass =
    variant === "compact"
      ? "custom-scrollbar min-h-[20rem] flex-1 space-y-md overflow-y-auto bg-surface-container-lowest p-md"
      : "custom-scrollbar mb-md min-h-[24rem] flex-1 space-y-md overflow-y-auto";

  if (!isSupported) {
    return (
      <div className={containerClass}>
        <p className="text-sm text-on-surface-variant">
          {materialType === "video"
            ? "Chỉ hỗ trợ file PDF/DOCX."
            : "Tài liệu này chưa có file đính kèm để hỏi đáp."}
        </p>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="mb-md flex flex-wrap items-center justify-between gap-sm">
        <p className="text-xs text-on-surface-variant">
          Hỏi về: <span className="font-medium text-on-surface">{itemTitle}</span>
        </p>
        <div className="flex items-center gap-xs">
          <span className="text-[11px] uppercase tracking-wide text-on-surface-variant">Ngôn ngữ</span>
          <button
            type="button"
            className={`rounded-full px-sm py-0.5 text-xs ${
              language === "vi" ? "bg-primary text-on-primary" : "bg-surface-container-high"
            }`}
            onClick={() => setLanguage("vi")}
          >
            VI
          </button>
          <button
            type="button"
            className={`rounded-full px-sm py-0.5 text-xs ${
              language === "en" ? "bg-primary text-on-primary" : "bg-surface-container-high"
            }`}
            onClick={() => setLanguage("en")}
          >
            EN
          </button>
        </div>
      </div>

      <div ref={scrollRef} className={messageAreaClass}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[95%] rounded-xl p-md text-base leading-relaxed ${
              message.role === "user"
                ? "ml-auto bg-primary text-on-primary"
                : "bg-surface-container-high text-on-surface"
            }`}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
            {message.citations && message.citations.length > 0 && (
              <div className="mt-sm space-y-xs border-t border-outline-variant/40 pt-sm">
                <p className="text-[10px] font-bold uppercase tracking-wide opacity-70">
                  Trích dẫn
                </p>
                {message.citations.map((cite, index) => (
                  <p key={`${message.id}-cite-${index}`} className="text-xs opacity-90">
                    {cite.page ? `[p.${cite.page}] ` : "• "}
                    {cite.snippet}
                  </p>
                ))}
              </div>
            )}
            {message.outOfScope && (
              <p className="mt-xs text-[11px] italic opacity-80">
                {language === "vi"
                  ? "Câu hỏi ngoài tài liệu sẽ không được trả lời."
                  : "Questions outside this document are not answered."}
              </p>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="max-w-[85%] rounded-xl bg-surface-container-high p-md text-base text-on-surface-variant">
            {language === "vi" ? "Đang phân tích tài liệu…" : "Analyzing document…"}
          </div>
        )}
      </div>

      <div className={`flex flex-wrap gap-xs ${variant === "compact" ? "border-t border-outline-variant p-sm" : ""}`}>
        <input
          className="min-w-[12rem] flex-1 rounded-lg border border-outline-variant px-md py-md text-base disabled:opacity-60"
          placeholder={
            language === "vi" ? "Hỏi về nội dung tài liệu…" : "Ask about this document…"
          }
          type="text"
          value={input}
          disabled={isLoading}
          maxLength={500}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void runChat("ask", input);
            }
          }}
        />
        <button
          type="button"
          className="rounded-lg bg-primary px-md py-sm text-sm font-bold text-on-primary disabled:opacity-50"
          disabled={isLoading || !input.trim()}
          onClick={() => void runChat("ask", input)}
        >
          {language === "vi" ? "Gửi" : "Send"}
        </button>
        <button
          type="button"
          className="rounded-lg border border-outline-variant px-md py-sm text-sm disabled:opacity-50"
          disabled={isLoading}
          onClick={() => void runChat("summarize")}
        >
          {language === "vi" ? "Tóm tắt" : "Summarize"}
        </button>
      </div>
    </div>
  );
}
