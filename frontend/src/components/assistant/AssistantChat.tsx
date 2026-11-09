"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import api from "@/lib/axios";
import { API_URL } from "@/lib/config";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import type {
  AssistantAction,
  AssistantConversationSummary,
  AssistantJob,
  AssistantMessage,
} from "@/types/assistant";
import { AssistantMessageContent } from "./AssistantMessageContent";
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  History,
  Loader2,
  MapPin,
  Maximize2,
  Plus,
  SendHorizonal,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";

type Variant = "panel" | "page";

const SUGGESTIONS: Record<string, string[]> = {
  ROLE_CANDIDATE: [
    "Tìm việc Frontend tại Đà Nẵng, lương từ 12 triệu",
    "CV của tôi cần cải thiện gì?",
    "Tôi học CNTT thì nên làm nghề gì?",
    "Đơn ứng tuyển gần đây của tôi thế nào?",
  ],
  ROLE_RECRUITER: [
    "Tin tuyển dụng nào của tôi có nhiều ứng viên nhất?",
    "Viết JD cho vị trí Backend Developer",
    "Có bao nhiêu hồ sơ mới trong 7 ngày qua?",
    "Vì sao tin của tôi ít ứng viên?",
  ],
  ROLE_ADMIN: [
    "Thống kê tuyển dụng của hệ thống hiện nay",
    "Ngành nào đang có nhiều tin tuyển dụng nhất?",
    "Số lượng ứng viên và nhà tuyển dụng",
    "Tin tuyển dụng nào sắp hết hạn?",
  ],
  GUEST: [
    "FindWork AI có thể giúp gì cho tôi?",
    "Tôi muốn tìm việc phù hợp với kỹ năng",
    "Làm sao để CV dễ được nhà tuyển dụng chọn?",
    "Quy trình ứng tuyển trên FindWork thế nào?",
  ],
};

const ROLE_LABELS: Record<string, string> = {
  ROLE_CANDIDATE: "Ứng viên",
  ROLE_RECRUITER: "Nhà tuyển dụng",
  ROLE_ADMIN: "Quản trị viên",
  GUEST: "Khách",
};

const WELCOME: Record<string, string> = {
  ROLE_CANDIDATE:
    "Tôi có thể giúp bạn tìm việc phù hợp, cải thiện CV, theo dõi đơn ứng tuyển và luyện phỏng vấn — dựa trên dữ liệu thật của bạn trên FindWork.",
  ROLE_RECRUITER:
    "Tôi có thể giúp bạn soạn JD, phân tích ứng viên và theo dõi hiệu quả tin tuyển dụng của công ty.",
  ROLE_ADMIN:
    "Tôi có thể tổng hợp số liệu tuyển dụng, người dùng và ngành nghề đang có nhu cầu trên hệ thống.",
  GUEST:
    "Đăng nhập để tôi hiểu hồ sơ, CV và đơn ứng tuyển của bạn, từ đó hỗ trợ chính xác hơn.",
};

interface StreamMetaPayload {
  conversationId: string;
  title: string;
  messageId: string;
  jobs: AssistantJob[];
  actions: AssistantAction[];
  suggestions: string[];
  provider: string;
}

interface AssistantChatProps {
  variant?: Variant;
  onClose?: () => void;
  className?: string;
}

export function AssistantChat({
  variant = "panel",
  onClose,
  className,
}: AssistantChatProps) {
  const { user, isLoading } = useAuth();
  const mounted = useMounted();
  const pathname = usePathname();
  const role = user?.role ?? "GUEST";
  const roleSuggestions = SUGGESTIONS[role] ?? SUGGESTIONS.GUEST;
  const welcome = WELCOME[role] ?? WELCOME.GUEST;

  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [jobs, setJobs] = useState<AssistantJob[]>([]);
  const [actions, setActions] = useState<AssistantAction[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [streamId, setStreamId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<AssistantConversationSummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const localIdRef = useRef(0);

  const scrollToBottom = useCallback(() => {
    const node = scrollRef.current;
    if (node) {
      node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending, scrollToBottom]);

  const resetConversation = () => {
    setMessages([]);
    setJobs([]);
    setActions([]);
    setSuggestions([]);
    setConversationId(null);
    setInput("");
    setError(null);
    setStatus("");
    setHistoryOpen(false);
    inputRef.current?.focus();
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await api.get<AssistantConversationSummary[]>(
        "/assistant/conversations",
      );
      setHistory(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Không tải được lịch sử trò chuyện."));
    } finally {
      setHistoryLoading(false);
    }
  };

  const openHistory = () => {
    setHistoryOpen(true);
    void loadHistory();
  };

  const openConversation = async (id: string) => {
    try {
      const res = await api.get<{
        id: string;
        title: string;
        messages: AssistantMessage[];
      }>(`/assistant/conversations/${id}`);
      setConversationId(res.data.id);
      setMessages(res.data.messages);
      setJobs([]);
      setActions([]);
      setSuggestions([]);
      setHistoryOpen(false);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Không mở được cuộc trò chuyện."));
    }
  };

  const deleteConversation = async (id: string) => {
    if (!window.confirm("Xóa cuộc trò chuyện này?")) return;
    try {
      await api.delete(`/assistant/conversations/${id}`);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (conversationId === id) resetConversation();
    } catch (err) {
      setError(getApiErrorMessage(err, "Không xóa được cuộc trò chuyện."));
    }
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || sending) return;
    if (!user) {
      setError("Vui lòng đăng nhập để sử dụng trợ lý AI.");
      return;
    }

    const optimistic: AssistantMessage = {
      id: `local-${++localIdRef.current}`,
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");
    setError(null);
    setStatus("Đang kết nối trợ lý…");
    setSending(true);
    setStreamId(null);

    let answerId: string | null = null;
    let assistantText = "";

    try {
      const token = localStorage.getItem("findwork_token");
      const response = await fetch(`${API_URL}/assistant/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ conversationId, message: text }),
      });

      if (!response.ok) {
        let message = "Trợ lý đang bận. Vui lòng thử lại sau ít phút.";
        try {
          const body = (await response.json()) as { message?: string };
          if (body?.message) message = body.message;
        } catch {
          // Giữ thông báo mặc định
        }
        throw new Error(message);
      }
      if (!response.body) {
        throw new Error("Trình duyệt không hỗ trợ phản hồi dạng streaming.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const handleEvent = (event: string, data: string) => {
        if (event === "status") {
          const payload = JSON.parse(data) as { message?: string };
          if (payload.message) setStatus(payload.message);
          return;
        }
        if (event === "meta") {
          const payload = JSON.parse(data) as StreamMetaPayload;
          answerId = payload.messageId;
          setConversationId(payload.conversationId);
          setJobs(payload.jobs ?? []);
          setActions(payload.actions ?? []);
          setSuggestions(payload.suggestions ?? []);
          setStreamId(payload.messageId);
          setStatus("");
          setMessages((prev) => [
            ...prev,
            { id: payload.messageId, role: "assistant", content: "" },
          ]);
          return;
        }
        if (event === "delta") {
          const payload = JSON.parse(data) as { text?: string };
          if (!payload.text || !answerId) return;
          assistantText += payload.text;
          const id = answerId;
          setMessages((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, content: assistantText } : item,
            ),
          );
          return;
        }
        if (event === "done") {
          const payload = JSON.parse(data) as { message?: AssistantMessage };
          if (payload.message && answerId) {
            const finalMessage = payload.message;
            setMessages((prev) =>
              prev.map((item) => (item.id === answerId ? finalMessage : item)),
            );
          }
          return;
        }
        if (event === "error") {
          const payload = JSON.parse(data) as { message?: string };
          throw new Error(payload.message ?? "Trợ lý đang bận.");
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        let separator = buffer.indexOf("\n\n");
        while (separator >= 0) {
          const block = buffer.slice(0, separator);
          buffer = buffer.slice(separator + 2);
          let eventName = "message";
          const dataLines: string[] = [];
          block.split("\n").forEach((line) => {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trimStart());
            }
          });
          if (dataLines.length) {
            handleEvent(eventName, dataLines.join("\n"));
          }
          separator = buffer.indexOf("\n\n");
        }
      }
    } catch (err) {
      setMessages((prev) =>
        prev.filter((item) => {
          if (item.id === optimistic.id) return false;
          return !(item.role === "assistant" && item.id === answerId && !item.content);
        }),
      );
      if (!assistantText) setInput(text);
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Trợ lý đang bận. Vui lòng thử lại sau ít phút.",
      );
    } finally {
      setSending(false);
      setStreamId(null);
      setStatus("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const autoGrow = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.target.value);
    const node = event.target;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 120)}px`;
  };

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || "/")}`;
  const lastAssistantIndex = messages.reduce(
    (acc, message, index) => (message.role === "assistant" ? index : acc),
    -1,
  );

  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-col overflow-hidden bg-white",
        variant === "page" ? "h-full" : "h-full rounded-2xl",
        className,
      )}
    >
      {/* Header */}
      <div className="relative flex shrink-0 items-center gap-3 border-b border-line px-4 py-3">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #0866d9 0%, rgba(8,102,217,0.4) 45%, transparent 100%)",
          }}
        />
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
          <Sparkles className="h-[18px] w-[18px]" />
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-success" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-bold text-ink">
            FindWork AI Assistant
          </p>
          <p className="flex items-center gap-1.5 truncate text-[11.5px] text-muted">
            Trợ lý nghề nghiệp
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="font-medium text-brand-strong">
              {mounted && user ? ROLE_LABELS[user.role] : "Khách"}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {mounted && user && (
            <>
              <button
                type="button"
                onClick={openHistory}
                aria-label="Lịch sử trò chuyện"
                className="rounded-lg p-2 text-muted transition hover:bg-sky hover:text-brand"
              >
                <History className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetConversation}
                aria-label="Cuộc trò chuyện mới"
                className="rounded-lg p-2 text-muted transition hover:bg-sky hover:text-brand"
              >
                <Plus className="h-4 w-4" />
              </button>
            </>
          )}
          {variant === "panel" && (
            <Link
              href="/ai-assistant"
              aria-label="Mở toàn màn hình"
              className="hidden rounded-lg p-2 text-muted transition hover:bg-sky hover:text-brand sm:block"
            >
              <Maximize2 className="h-4 w-4" />
            </Link>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trợ lý AI"
              className="rounded-lg p-2 text-muted transition hover:bg-sky hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="animate-[fw-fade-in_0.2s_ease-out]">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-ink">
                  {mounted && user
                    ? `Xin chào ${user.fullName.split(" ").slice(-1)[0]}!`
                    : "Xin chào!"}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                  {welcome}
                </p>
              </div>
            </div>

            <p className="mb-2 mt-5 text-[10.5px] font-bold uppercase tracking-wider text-muted">
              Bạn muốn làm gì hôm nay?
            </p>
            <div className="space-y-1.5">
              {roleSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    if (!user) {
                      setError("Vui lòng đăng nhập để sử dụng trợ lý AI.");
                      return;
                    }
                    void send(suggestion);
                  }}
                  className="group flex w-full items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-left text-[12.5px] font-medium text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand-strong"
                >
                  <span className="min-w-0 flex-1">{suggestion}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </button>
              ))}
            </div>

            {!mounted || isLoading ? null : !user ? (
              <Link
                href={loginHref}
                className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-strong"
              >
                Đăng nhập để bắt đầu
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div key={message.id}>
                {message.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-white shadow-[0_2px_8px_rgba(8,102,217,0.18)]">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      {message.content ? (
                        <AssistantMessageContent content={message.content} />
                      ) : (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-[12px] text-muted">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" />
                          {status || "Đang phân tích dữ liệu của bạn…"}
                        </div>
                      )}

                      {!message.content && null}

                      {index === lastAssistantIndex && jobs.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                            Việc làm phù hợp
                          </p>
                          {jobs.map((job) => (
                            <Link
                              key={job.id}
                              href={job.url}
                              className="block rounded-xl border border-line bg-white p-3 transition hover:border-brand/40 hover:bg-sky/60"
                            >
                              <p className="line-clamp-1 text-[13px] font-bold text-ink">
                                {job.title}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[11.5px] text-muted">
                                {job.company}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-soft">
                                <span className="inline-flex items-center gap-1">
                                  <Wallet className="h-3 w-3 text-brand" />
                                  <span className="font-semibold text-brand-strong">
                                    {job.salary}
                                  </span>
                                </span>
                                {job.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-muted" />
                                    {job.location}
                                  </span>
                                )}
                                {job.jobType && (
                                  <span className="inline-flex items-center gap-1">
                                    <Briefcase className="h-3 w-3 text-muted" />
                                    {job.jobType}
                                  </span>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {index === lastAssistantIndex && actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {actions.map((action) => (
                            <Link
                              key={`${action.href}-${action.label}`}
                              href={action.href}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition",
                                action.kind === "primary"
                                  ? "bg-brand text-white hover:bg-brand-strong"
                                  : "bg-sky text-brand-strong hover:bg-brand-soft",
                              )}
                            >
                              {action.label}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {index === lastAssistantIndex &&
                        message.content.length > 0 &&
                        suggestions.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {suggestions.slice(0, 4).map((suggestion) => (
                              <button
                                key={suggestion}
                                type="button"
                                onClick={() => void send(suggestion)}
                                disabled={sending}
                                className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand-strong disabled:opacity-50"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {sending && !streamId && (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-[12px] text-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" />
                  {status || "Đang phân tích dữ liệu của bạn…"}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="mx-4 mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">
          {error}
        </p>
      )}

      {/* Composer */}
      <div className="shrink-0 border-t border-line bg-white p-3">
        {!mounted || isLoading ? (
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
        ) : user ? (
          <>
            <div className="flex items-end gap-2 rounded-xl border border-line bg-white px-3 py-2 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10">
              <textarea
                ref={inputRef}
                value={input}
                onChange={autoGrow}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={2000}
                placeholder="Hỏi về việc làm, CV, ứng tuyển…"
                aria-label="Câu hỏi cho trợ lý AI"
                className="max-h-[120px] min-h-[24px] flex-1 resize-none bg-transparent text-[13px] leading-6 text-ink outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={!input.trim() || sending}
                aria-label="Gửi câu hỏi"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SendHorizonal className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] leading-4 text-muted">
              Trợ lý dùng dữ liệu thật trong tài khoản của bạn. Hãy kiểm tra lại thông
              tin quan trọng.
            </p>
          </>
        ) : (
          <Link
            href={loginHref}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-strong"
          >
            Đăng nhập để trò chuyện
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* History overlay */}
      {historyOpen && (
        <div className="absolute inset-0 z-20 flex flex-col bg-white">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <p className="text-[14px] font-bold text-ink">Lịch sử trò chuyện</p>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              aria-label="Đóng lịch sử"
              className="rounded-lg p-2 text-muted transition hover:bg-sky hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {historyLoading ? (
              <div className="flex items-center justify-center py-10 text-muted">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <p className="px-3 py-8 text-center text-[12.5px] text-muted">
                Chưa có cuộc trò chuyện nào.
              </p>
            ) : (
              <ul className="space-y-1">
                {history.map((item) => (
                  <li key={item.id} className="group flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => void openConversation(item.id)}
                      className="min-w-0 flex-1 rounded-lg px-3 py-2 text-left transition hover:bg-sky"
                    >
                      <p className="line-clamp-1 text-[12.5px] font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {formatDate(item.updatedAt)} · {item.messageCount} tin nhắn
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteConversation(item.id)}
                      aria-label="Xóa cuộc trò chuyện"
                      className="mt-2 rounded-lg p-1.5 text-slate-300 opacity-100 transition hover:bg-rose-50 hover:text-danger sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-t border-line p-3">
            <button
              type="button"
              onClick={resetConversation}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-3 py-2 text-[12.5px] font-semibold text-white transition hover:bg-brand-strong"
            >
              <Plus className="h-4 w-4" />
              Cuộc trò chuyện mới
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
