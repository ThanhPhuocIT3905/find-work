"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { toast } from "sonner";
import type { Job } from "@/types/job";
import {
  daysUntil,
  formatSalaryShort,
  getJobTypeLabel,
  initials,
  isNewJob,
  timeAgo,
} from "@/lib/format";
import { translateCategory, translateLocation } from "@/lib/job-categories";
import { useSavedJobs } from "@/lib/saved-jobs";
import { companyPath, jobPath } from "@/lib/urls";
import { Briefcase, Clock3, Heart, MapPin } from "lucide-react";

/**
 * Một dòng kết quả trong danh sách việc làm công khai.
 * Ưu tiên khả năng quét nhanh: vị trí, công ty, địa điểm, hình thức, lương.
 */
export function JobResultItem({ job }: { job: Job }) {
  const tCard = useTranslations("jobCard");
  const tJobs = useTranslations("jobsPage");
  const { locale } = useLanguage();
  const companyName = job.company?.name || tCard("defaultCompany");
  const { isSaved, toggle } = useSavedJobs();
  const saved = isSaved(job.id);
  const isNew = isNewJob(job.createdAt);
  const daysLeft = daysUntil(job.deadline);
  const deadlineSoon =
    daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
      ? daysLeft === 0
        ? tJobs("deadlineToday")
        : tJobs("daysLeft", { days: daysLeft })
      : null;
  const skills = job.skills?.filter(Boolean) ?? [];
  const visibleSkills = skills.slice(0, 3);
  const salary = `${formatSalaryShort(job, locale)}${
    job.currency && job.currency !== "VND" ? ` ${job.currency}` : ""
  }`;

  const handleToggleSaved = () => {
    const nowSaved = toggle(job);
    toast.success(nowSaved ? tCard("savedToast") : tCard("unsavedToast"));
  };

  return (
    <article className="group relative rounded-xl border border-line bg-white p-4 transition hover:border-brand/35 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <div className="flex min-w-0 flex-1 gap-3 sm:gap-4">
          <Link
            href={jobPath(job)}
            tabIndex={-1}
            aria-hidden
            className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5 sm:h-16 sm:w-16"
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
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={jobPath(job)}
                title={job.title}
                className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition-colors group-hover:text-brand sm:text-base"
              >
                {job.title}
              </Link>
              {isNew && (
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  {tJobs("newBadge")}
                </span>
              )}
              {job.canApplyInternally === false && (
                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                  {tJobs("aggregatedBadge")}
                </span>
              )}
            </div>

            {job.company?.id ? (
              <Link
                href={companyPath(job.company)}
                className="mt-0.5 line-clamp-1 text-xs text-muted transition hover:text-brand"
                title={companyName}
              >
                {companyName}
              </Link>
            ) : (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                {companyName}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">
                  {job.location ? translateLocation(job.location, locale) : tCard("nationwide")}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 shrink-0" />
                {getJobTypeLabel(job.jobType, locale)}
              </span>
              <span className="flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5 shrink-0" />
                {timeAgo(job.createdAt, locale) || tCard("justPosted")}
              </span>
            </div>

            {(visibleSkills.length > 0 || job.category) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {job.category && (
                  <span className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                    {translateCategory(job.category, locale)}
                  </span>
                )}
                {visibleSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-sky px-2 py-0.5 text-[11px] font-medium text-brand"
                  >
                    {skill}
                  </span>
                ))}
                {skills.length > visibleSkills.length && (
                  <span className="rounded-md bg-sky px-2 py-0.5 text-[11px] font-medium text-brand">
                    +{skills.length - visibleSkills.length}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-between gap-3 border-t border-line pt-3 sm:w-44 sm:flex-col sm:items-end sm:justify-between sm:border-0 sm:pt-0">
          <div className="shrink-0 sm:text-right">
            <p className="whitespace-nowrap text-sm font-bold text-emerald-600 sm:text-[15px]">
              {salary}
            </p>
            {deadlineSoon && (
              <p className="mt-0.5 text-[11px] font-medium text-amber-600">
                {deadlineSoon}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSaved}
              aria-label={saved ? tCard("unsaveJob") : tCard("saveJob")}
              aria-pressed={saved}
              title={saved ? tCard("unsaveTitle") : tCard("saveTitle")}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                saved
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-line bg-white text-muted hover:border-brand/40 hover:bg-sky hover:text-brand"
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            </button>
            <Link
              href={jobPath(job)}
              className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg bg-brand px-3 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              {tJobs("viewDetails")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
