"use client";

import { useState } from "react";
import { Building2, Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CompanyOption {
  id: string;
  name: string;
  website?: string | null;
  location?: string | null;
  logoUrl?: string | null;
}

interface CompanyComboboxProps {
  companies: CompanyOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Ô chọn công ty có tìm kiếm, thay cho dropdown dài hàng trăm dòng.
 * Gõ tên, website hoặc địa điểm để lọc nhanh.
 */
export function CompanyCombobox({
  companies,
  value,
  onChange,
  placeholder = "— Chọn công ty —",
  searchPlaceholder = "Tìm theo tên, website, địa điểm...",
  emptyText = "Không tìm thấy công ty phù hợp.",
  disabled = false,
  className,
}: CompanyComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = companies.find((company) => company.id === value);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? companies.filter((company) =>
        [company.name, company.website, company.location]
          .filter(Boolean)
          .some((field) =>
            String(field).toLowerCase().includes(normalizedQuery),
          ),
      )
    : companies;

  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2 text-left text-sm text-ink transition hover:border-brand/50 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selected.logoUrl}
              alt=""
              className="h-5 w-5 shrink-0 rounded object-cover"
            />
          ) : (
            <Building2 className="h-4 w-4 shrink-0 text-muted" />
          )}
          <span
            className={cn(
              "truncate",
              selected ? "font-medium text-ink" : "text-muted",
            )}
          >
            {selected ? selected.name : placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted transition",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-40 mt-1 w-full overflow-hidden rounded-xl border border-line bg-white shadow-xl">
            <div className="relative border-b border-line p-2">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setOpen(false);
                  if (event.key === "Enter" && filtered.length > 0) {
                    event.preventDefault();
                    choose(filtered[0].id);
                  }
                }}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-8 pr-2 text-xs text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>
            <ul
              role="listbox"
              className="max-h-60 overflow-y-auto py-1 text-sm"
            >
              <li>
                <button
                  type="button"
                  onClick={() => choose("")}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-muted hover:bg-sky"
                >
                  <span className="h-4 w-4" />
                  {placeholder}
                </button>
              </li>
              {filtered.map((company) => (
                <li key={company.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={company.id === value}
                    onClick={() => choose(company.id)}
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-sky",
                      company.id === value && "bg-brand-soft",
                    )}
                  >
                    {company.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={company.logoUrl}
                        alt=""
                        className="h-6 w-6 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-canvas text-[10px] font-bold text-brand">
                        {company.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {company.name}
                      </span>
                      {(company.location || company.website) && (
                        <span className="block truncate text-[10px] text-muted">
                          {[company.location, company.website]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </span>
                    {company.id === value && (
                      <Check className="h-4 w-4 shrink-0 text-brand" />
                    )}
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="px-3 py-3 text-center text-xs text-muted">
                  {emptyText}
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
