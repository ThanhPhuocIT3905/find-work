"use client";

import { useLanguage } from "@/context/LanguageContext";
import {
  getApplicationStatusLabel,
  APPLICATION_STATUS_STYLES,
  getJobStatusLabel,
  JOB_STATUS_STYLES,
} from "@/lib/format";
import type { ApplicationStatus } from "@/types/application";
import type { JobStatus } from "@/types/job";
import { cn } from "@/lib/utils";

interface BadgeProps {
  className?: string;
}

export function JobStatusBadge({
  status,
  className,
}: BadgeProps & { status: JobStatus }) {
  const { locale } = useLanguage();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        JOB_STATUS_STYLES[status] ?? "bg-sky text-ink-soft border-line",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {getJobStatusLabel(status, locale)}
    </span>
  );
}

export function ApplicationStatusBadge({
  status,
  className,
}: BadgeProps & { status: ApplicationStatus }) {
  const { locale } = useLanguage();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        APPLICATION_STATUS_STYLES[status] ?? "bg-sky text-ink-soft border-line",
        className,
      )}
    >
      {getApplicationStatusLabel(status, locale)}
    </span>
  );
}
