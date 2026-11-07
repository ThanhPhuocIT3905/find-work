import type { ApplicationStatus } from "@/types/application";
import { APPLICATION_STATUS_LABELS, formatDate } from "@/lib/format";
import { Check, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ApplicationTimelineProps {
  status: ApplicationStatus;
  appliedAt?: string;
  className?: string;
}

interface Step {
  key: string;
  label: string;
  description: string;
}

const BASE_STEPS: Step[] = [
  {
    key: "APPLIED",
    label: "Nộp đơn",
    description: "Hồ sơ đã được gửi đến nhà tuyển dụng",
  },
  {
    key: "REVIEWING",
    label: "Xem xét",
    description: "Nhà tuyển dụng đang xem hồ sơ của bạn",
  },
  {
    key: "SHORTLISTED",
    label: "Vòng trong",
    description: "Bạn nằm trong danh sách được chọn",
  },
];

const FINAL_LABELS: Record<string, string> = {
  ACCEPTED: "Trúng tuyển",
  REJECTED: "Chưa phù hợp",
};

const ORDER: Record<ApplicationStatus, number> = {
  APPLIED: 0,
  REVIEWING: 1,
  SHORTLISTED: 2,
  ACCEPTED: 3,
  REJECTED: 3,
};

export function ApplicationTimeline({
  status,
  appliedAt,
  className,
}: ApplicationTimelineProps) {
  const currentIndex = ORDER[status];
  const isFinal = status === "ACCEPTED" || status === "REJECTED";
  const isRejected = status === "REJECTED";

  const steps: Step[] = [
    ...BASE_STEPS,
    {
      key: "RESULT",
      label: isFinal ? FINAL_LABELS[status] : "Kết quả",
      description: isFinal
        ? isRejected
          ? "Hồ sơ chưa phù hợp với vị trí lần này"
          : "Chúc mừng! Bạn đã được nhận vào vị trí này"
        : "Nhà tuyển dụng sẽ thông báo kết quả cuối cùng",
    },
  ];

  return (
    <ol className={cn("space-y-0", className)}>
      {steps.map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        const finalRejected = isRejected && step.key === "RESULT";

        return (
          <li key={step.key} className="relative flex gap-3 pb-4 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[11px] top-6 h-full w-0.5",
                  done
                    ? isRejected
                      ? "bg-rose-200"
                      : "bg-emerald-200"
                    : "bg-line",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold",
                finalRejected
                  ? "border-rose-500 bg-rose-500 text-white"
                  : current
                    ? "border-brand bg-brand text-white"
                    : done
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-line bg-white text-muted",
              )}
            >
              {finalRejected ? (
                <X className="h-3.5 w-3.5" />
              ) : done ? (
                <Check className="h-3.5 w-3.5" />
              ) : current ? (
                <Clock className="h-3.5 w-3.5" />
              ) : (
                index + 1
              )}
            </span>
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  "text-xs font-bold",
                  finalRejected
                    ? "text-rose-600"
                    : current
                      ? "text-brand"
                      : done
                        ? "text-ink"
                        : "text-muted",
                )}
              >
                {step.label}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[11px] leading-relaxed",
                  current || done ? "text-muted" : "text-muted",
                )}
              >
                {step.description}
              </p>
              {index === 0 && appliedAt && (
                <p className="mt-0.5 text-[11px] font-medium text-muted">
                  {formatDate(appliedAt)}
                </p>
              )}
            </div>
          </li>
        );
      })}
      <li className="sr-only">
        Trạng thái hiện tại: {APPLICATION_STATUS_LABELS[status]}
      </li>
    </ol>
  );
}
