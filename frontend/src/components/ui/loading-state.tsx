"use client";

import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
  compact?: boolean;
}

export function LoadingState({
  message,
  className,
  compact = false,
}: LoadingStateProps) {
  const t = useTranslations("common");
  const resolvedMessage = message ?? t("loading");
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-muted",
        compact ? "py-8" : "py-20",
        className,
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-brand" />
      <span className="text-xs font-medium">{resolvedMessage}</span>
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5"
        >
          <div className="flex items-start gap-3">
            <div className="h-12 w-12 rounded-lg bg-sky" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-sky" />
              <div className="h-3 w-1/2 rounded bg-sky" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full rounded bg-sky" />
            <div className="h-3 w-2/3 rounded bg-sky" />
          </div>
          <div className="mt-4 flex gap-2">
            <div className="h-5 w-14 rounded bg-sky" />
            <div className="h-5 w-14 rounded bg-sky" />
          </div>
        </div>
      ))}
    </div>
  );
}
