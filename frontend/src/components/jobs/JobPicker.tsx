"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Search } from "lucide-react";

export interface JobPickerJob {
  id: string;
  title: string;
  company?: { name?: string | null } | null;
}

interface JobPickerProps {
  id?: string;
  value: string;
  onChange: (jobId: string) => void;
  jobs: JobPickerJob[];
  placeholder?: string;
  emptyOptionLabel?: string;
  allowEmpty?: boolean;
  className?: string;
}

/**
 * Ô chọn tin tuyển dụng gọn: chiều rộng bằng ô nhập, có tìm kiếm.
 * Tránh dùng <select> native vì popup sẽ rộng bằng option dài nhất.
 */
export function JobPicker({
  id,
  value,
  onChange,
  jobs,
  placeholder = "Chọn tin tuyển dụng",
  emptyOptionLabel = "Không chọn — tự nhập thông tin bên dưới",
  allowEmpty = true,
  className,
}: JobPickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = jobs.find((job) => job.id === value);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return jobs;
    return jobs.filter((job) =>
      `${job.title} ${job.company?.name ?? ""}`.toLowerCase().includes(keyword),
    );
  }, [jobs, query]);

  const pick = (jobId: string) => {
    onChange(jobId);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((current) => !current);
          setQuery("");
        }}
        className="cl-input flex w-full items-center justify-between gap-2 text-left"
      >
        <span className={cn("truncate", !selected && "text-muted")}>
          {selected ? selected.title : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-line bg-white shadow-[0_12px_32px_rgba(15,23,42,0.14)]">
          <div className="border-b border-line p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm theo vị trí hoặc công ty..."
                className="cl-input h-9 w-full pl-8 text-[12px]"
              />
            </div>
          </div>

          <ul role="listbox" className="max-h-60 overflow-y-auto py-1">
            {allowEmpty && (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={!value}
                  onClick={() => pick("")}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] transition",
                    !value
                      ? "bg-sky font-semibold text-brand-strong"
                      : "text-ink-soft hover:bg-canvas",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">
                    {emptyOptionLabel}
                  </span>
                  {!value && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              </li>
            )}

            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-[11px] text-muted">
                Không tìm thấy tin tuyển dụng phù hợp.
              </li>
            ) : (
              filtered.map((job) => {
                const active = job.id === value;
                return (
                  <li key={job.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => pick(job.id)}
                      className={cn(
                        "flex w-full items-start gap-2 px-3 py-2 text-left transition",
                        active ? "bg-sky" : "hover:bg-canvas",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-[12px]",
                            active
                              ? "font-semibold text-brand-strong"
                              : "font-medium text-ink",
                          )}
                        >
                          {job.title}
                        </span>
                        {job.company?.name && (
                          <span className="mt-0.5 block truncate text-[10px] uppercase tracking-wide text-muted">
                            {job.company.name}
                          </span>
                        )}
                      </span>
                      {active && (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
