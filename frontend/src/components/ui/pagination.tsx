"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalElements?: number;
  pageSize?: number;
  onChange: (page: number) => void;
  className?: string;
  itemLabel?: string;
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  pageSize = 10,
  onChange,
  className,
  itemLabel,
}: PaginationProps) {
  const { locale } = useLanguage();
  const isEn = locale === "en";
  const resolvedLabel = itemLabel ?? (isEn ? "items" : "mục");

  if (!totalPages || totalPages <= 1) return null;

  const safePage = Math.min(Math.max(page, 0), totalPages - 1);
  const windowSize = 5;
  let start = Math.max(0, safePage - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize);
  start = Math.max(0, end - windowSize);

  const pages = Array.from(
    { length: end - start },
    (_, index) => start + index,
  );

  const from = totalElements ? safePage * pageSize + 1 : null;
  const to =
    totalElements !== undefined
      ? Math.min((safePage + 1) * pageSize, totalElements)
      : null;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row",
        className,
      )}
    >
      <p className="text-xs text-muted">
        {from !== null && to !== null ? (
          isEn ? (
            <>
              Showing{" "}
              <span className="font-semibold text-ink-soft">{from}</span>–
              <span className="font-semibold text-ink-soft">{to}</span> of{" "}
              <span className="font-semibold text-ink-soft">
                {totalElements}
              </span>{" "}
              {resolvedLabel}
            </>
          ) : (
            <>
              Hiển thị{" "}
              <span className="font-semibold text-ink-soft">{from}</span>–
              <span className="font-semibold text-ink-soft">{to}</span> trong{" "}
              <span className="font-semibold text-ink-soft">
                {totalElements}
              </span>{" "}
              {resolvedLabel}
            </>
          )
        ) : isEn ? (
          <>
            Page {safePage + 1} / {totalPages}
          </>
        ) : (
          <>
            Trang {safePage + 1} / {totalPages}
          </>
        )}
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(safePage - 1)}
          disabled={safePage === 0}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:bg-sky disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={isEn ? "Previous page" : "Trang trước"}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onChange(pageNumber)}
            className={cn(
              "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition",
              pageNumber === safePage
                ? "border-brand bg-brand text-white "
                : "border-line bg-white text-ink-soft hover:bg-sky",
            )}
          >
            {pageNumber + 1}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onChange(safePage + 1)}
          disabled={safePage >= totalPages - 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:bg-sky disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={isEn ? "Next page" : "Trang sau"}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
