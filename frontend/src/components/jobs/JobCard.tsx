"use client";

import Link from "next/link";
import type { Job } from "@/types/job";
import {
  formatSalaryShort,
  isJobOpen,
  isNewJob,
  timeAgo,
  initials,
} from "@/lib/format";
import { useSavedJobs } from "@/lib/saved-jobs";
import { companyPath, jobPath } from "@/lib/urls";
import { toast } from "sonner";
import { MapPin, Coins, Heart } from "lucide-react";

interface JobCardProps {
  job: Job;
  compact?: boolean;
  /**
   * `row` — thẻ ngang dùng cho danh sách dạng danh bạ.
   * `box` — thẻ vuông gọn dùng cho lưới nhiều cột trên desktop.
   */
  variant?: "row" | "box";
}

/**
 * Thẻ việc làm dùng chung cho toàn hệ thống.
 * - `row`: logo trái, nội dung phải, phù hợp danh sách 1 cột.
 * - `box`: bố cục gọn trong lưới 2–3 cột, nhấn vào logo + tiêu đề + chip lương/địa điểm.
 */
export function JobCard({ job, compact = false, variant = "row" }: JobCardProps) {
  const companyName = job.company?.name || "Doanh nghiệp tuyển dụng";
  const open = isJobOpen(job);
  const { isSaved, toggle } = useSavedJobs();
  const saved = isSaved(job.id);
  const isNew = isNewJob(job.createdAt);
  const hot = isNew && open;

  const handleToggleSaved = () => {
    const nowSaved = toggle(job);
    toast.success(
      nowSaved ? "Đã lưu tin tuyển dụng." : "Đã bỏ lưu tin tuyển dụng.",
    );
  };

  if (variant === "box") {
    return (
      <article className="cl-card cl-card-hover group relative flex flex-col p-4">
        <div className="flex items-start gap-3">
          <Link
            href={jobPath(job)}
            className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5"
            aria-hidden
            tabIndex={-1}
          >
            {job.company?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={job.company.logoUrl}
                alt={companyName}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center rounded-lg bg-sky text-sm font-bold text-brand">
                {initials(companyName)}
              </span>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              href={jobPath(job)}
              className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition-colors group-hover:text-brand"
              title={job.title}
            >
              {job.title}
            </Link>
            {job.company?.id ? (
              <Link
                href={companyPath(job.company)}
                className="mt-1 line-clamp-1 text-xs text-muted transition hover:text-brand"
                title={companyName}
              >
                {companyName}
              </Link>
            ) : (
              <p className="mt-1 line-clamp-1 text-xs text-muted">{companyName}</p>
            )}
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-ink-soft">
              <Coins className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="line-clamp-1">{formatSalaryShort(job)}</span>
            </span>
            <span className="flex min-w-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">
                {job.location || "Toàn quốc"}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleSaved}
            aria-label={saved ? "Bỏ lưu tin tuyển dụng" : "Lưu tin tuyển dụng"}
            aria-pressed={saved}
            title={saved ? "Bỏ lưu tin" : "Lưu tin để xem sau"}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
              saved
                ? "border-danger/30 bg-rose-50 text-danger"
                : "border-brand/30 text-brand hover:border-brand hover:bg-sky"
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="cl-card cl-card-hover group relative flex gap-3 p-4 sm:gap-4 sm:p-5">
      {hot && !compact && (
        <span className="cl-badge-hot absolute left-0 top-0 z-10 rounded-br-lg rounded-tl-[12px]">
          HOT JOB
        </span>
      )}

      {/* Logo công ty */}
      <Link              href={jobPath(job)}
        className="mt-3 flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5 sm:mt-0 sm:h-[84px] sm:w-[84px]"
        aria-hidden
        tabIndex={-1}
      >
        {job.company?.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={job.company.logoUrl}
            alt={companyName}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-lg bg-sky text-sm font-bold text-brand">
            {initials(companyName)}
          </span>
        )}
      </Link>

      {/* Nội dung */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={jobPath(job)}
              className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition-colors group-hover:text-brand sm:text-base"
              title={job.title}
            >
              {job.title}
            </Link>
            {job.company?.id ? (
              <Link
                href={companyPath(job.company)}
                className="mt-0.5 line-clamp-1 text-xs text-muted transition hover:text-brand"
              >
                {companyName}
              </Link>
            ) : (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                {companyName}
              </p>
            )}
          </div>
          {!open && (
            <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-danger">
              Đã đóng
            </span>
          )}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{job.location || "Toàn quốc"}</span>
          </span>
          <span className="text-line">|</span>
          <span>{timeAgo(job.createdAt) || "Mới đăng"}</span>
          {!compact && job.category && (
            <>
              <span className="hidden text-line sm:inline">|</span>
              <span className="hidden line-clamp-1 text-brand sm:inline">
                {job.category}
              </span>
            </>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Coins className="h-4 w-4 shrink-0 text-amber-500" />
            <span className="line-clamp-2">{formatSalaryShort(job)}</span>
          </p>
          <button
            type="button"
            onClick={handleToggleSaved}
            aria-label={saved ? "Bỏ lưu tin tuyển dụng" : "Lưu tin tuyển dụng"}
            aria-pressed={saved}
            title={saved ? "Bỏ lưu tin" : "Lưu tin để xem sau"}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
              saved
                ? "border-danger bg-rose-50 text-danger"
                : "border-line text-muted hover:border-brand/40 hover:bg-sky hover:text-brand"
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
