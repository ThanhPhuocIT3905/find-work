"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { Bell, CheckCircle2, Loader2, Mail } from "lucide-react";

interface JobAlertFormProps {
  keyword?: string;
  location?: string;
  category?: string;
  /** Hiển thị gọn trong khối CTA ở cuối trang. */
  compact?: boolean;
  className?: string;
}

/**
 * Form đăng ký nhận thông báo việc làm mới qua email.
 * Gửi tiêu chí tìm kiếm hiện tại lên backend để lưu vào bảng job_alerts.
 */
export function JobAlertForm({
  keyword,
  location,
  category,
  compact = false,
  className,
}: JobAlertFormProps) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const mutation = useMutation({
    mutationFn: async (value: string) => {
      const res = await api.post("/public/job-alerts", {
        email: value,
        keyword: keyword || undefined,
        location: location || undefined,
        category: category || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      setDone(true);
      setEmail("");
      toast.success("Đã đăng ký nhận thông báo việc làm.", {
        description:
          "Chúng tôi sẽ gửi email khi có tin tuyển dụng mới phù hợp với tiêu chí của bạn.",
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể đăng ký nhận thông báo."));
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      toast.error("Vui lòng nhập email của bạn.");
      return;
    }
    mutation.mutate(value);
  };

  const criteria = [keyword, location, category].filter(Boolean).join(" · ");

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full flex-col gap-2 sm:flex-row",
        compact ? "max-w-md" : "max-w-xl",
        className,
      )}
    >
      <label className="relative flex h-10 min-w-0 flex-1 items-center">
        <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-brand" />
        <input
          type="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setDone(false);
          }}
          placeholder="Nhập email của bạn"
          aria-label="Email nhận thông báo việc làm"
          className="cl-input h-10 pl-9"
        />
      </label>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="cl-btn cl-btn-primary h-10 shrink-0 disabled:opacity-70"
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Đang gửi
          </>
        ) : done ? (
          <>
            <CheckCircle2 className="h-4 w-4" /> Đã đăng ký
          </>
        ) : (
          <>
            <Bell className="h-4 w-4" /> Đăng ký
          </>
        )}
      </button>
      {criteria && !compact && (
        <span className="sr-only">Tiêu chí: {criteria}</span>
      )}
    </form>
  );
}
