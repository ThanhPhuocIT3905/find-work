"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AssistantChat } from "./AssistantChat";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

const HIDDEN_PREFIXES = ["/ai-assistant", "/login", "/register", "/admin", "/recruiter"];

/**
 * Nút trợ lý AI nổi toàn hệ thống + khung chat nhanh.
 * Trang /ai-assistant dùng không gian làm việc đầy đủ nên ẩn nút này.
 */
export function AssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  if (!pathname || HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="FindWork AI Assistant"
          className="fixed inset-x-3 bottom-[70px] top-16 z-[1060] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_rgba(15,23,42,0.22)] animate-[fw-fade-up_0.18s_ease-out] sm:inset-x-auto sm:bottom-24 sm:right-5 sm:top-auto sm:h-[min(640px,calc(100vh-130px))] sm:w-[392px] lg:bottom-24"
        >
          <AssistantChat variant="panel" onClose={() => setOpen(false)} />
        </div>
      )}

      <div className="fixed bottom-[64px] right-4 z-[1050] flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Mở FindWork AI Assistant"
            aria-expanded={open}
            title="Trợ lý AI"
            className={cn(
              "group relative flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white",
              "shadow-[0_10px_28px_rgba(8,102,217,0.38)] transition-all duration-200",
              "hover:-translate-y-0.5 hover:bg-brand-strong hover:shadow-[0_14px_34px_rgba(8,102,217,0.45)]",
              "sm:h-11 sm:w-auto sm:gap-2 sm:rounded-full sm:px-4",
            )}
          >
            <span
              aria-hidden
              className="absolute inset-0 -z-10 animate-ping rounded-full bg-brand/20 [animation-duration:2.6s]"
            />
            <Sparkles className="h-5 w-5 shrink-0" />
            <span className="hidden text-[13px] font-semibold sm:inline">
              Trợ lý AI
            </span>
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-success sm:hidden" />
          </button>
        )}

        {open && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng trợ lý AI"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink-soft shadow-lg transition hover:bg-sky hover:text-brand"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </>
  );
}
