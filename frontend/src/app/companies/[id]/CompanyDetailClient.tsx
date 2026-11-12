"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { Company, Job, PageResponse } from "@/types/job";
import { idFromParam } from "@/lib/urls";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, initials } from "@/lib/format";
import { translateLocation } from "@/lib/job-categories";
import { JobCard } from "@/components/jobs/JobCard";
import { JobContent } from "@/components/jobs/JobContent";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Building2,
  MapPin,
  Globe,
  Calendar,
  Briefcase,
  ChevronRight,
  ExternalLink,
  Users,
  Hash,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const PAGE_SIZE = 6;

export default function CompanyDetailClient() {
  const t = useTranslations("companyDetail");
  const { locale } = useLanguage();
  const params = useParams<{ id: string }>();
  const companyId = idFromParam(params.id);
  const [page, setPage] = useState(0);

  const companyQuery = useQuery<Company>({
    queryKey: ["public-company", companyId],
    queryFn: async () => {
      const res = await api.get<Company>(`/public/companies/${companyId}`);
      return res.data;
    },
    retry: false,
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["company-jobs", companyId, page],
    queryFn: async () => {
      const search = new URLSearchParams();
      search.append("companyId", companyId);
      search.append("page", String(page));
      search.append("size", String(PAGE_SIZE));
      search.append("sort", "createdAt,desc");
      const res = await api.get<PageResponse<Job>>(
        `/public/jobs?${search.toString()}`,
      );
      return res.data;
    },
    enabled: !!companyId,
    retry: false,
  });

  if (companyQuery.isLoading) {
    return <LoadingState message={t("loading")} />;
  }

  if (companyQuery.isError || !companyQuery.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          title={t("notFoundTitle")}
          message={getApiErrorMessage(companyQuery.error, t("notFoundDesc"))}
          onRetry={() => companyQuery.refetch()}
        />
        <div className="mt-4 text-center">
          <Link
            href="/jobs"
            className="text-sm font-semibold text-brand hover:underline"
          >
            {t("backToJobs")}
          </Link>
        </div>
      </div>
    );
  }

  const company = companyQuery.data;
  const jobs = jobsQuery.data?.content ?? [];
  const totalElements = jobsQuery.data?.totalElements ?? 0;
  const totalPages = jobsQuery.data?.totalPages ?? 0;

  const infoRows = [
    {
      label: t("industryLabel"),
      value: company.industry,
      icon: Building2,
    },
    {
      label: t("locationLabel"),
      value: company.location ? translateLocation(company.location, locale) : undefined,
      icon: MapPin,
    },
    {
      label: t("taxCodeLabel"),
      value: company.taxCode,
      icon: Hash,
    },
    {
      label: t("joinedLabel"),
      value: company.createdAt ? formatDate(company.createdAt) : undefined,
      icon: Calendar,
    },
  ].filter((row) => !!row.value);

  return (
    <div className="bg-canvas min-h-screen">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted mb-1">
        <Link href="/" className="hover:text-brand">
          {t("home")}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/companies" className="hover:text-brand">
          {t("companies")}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="line-clamp-1 max-w-[260px] font-medium text-ink-soft">
          {company.name}
        </span>
      </nav>

      {/* Hero doanh nghiệp */}
      <section className="relative overflow-hidden">
        <div className="relative h-48 overflow-hidden bg-gradient-to-b from-white via-brand-soft to-canvas sm:h-56 lg:h-64 md:overflow-visible">
          <span
            aria-hidden
            className="pointer-events-none hidden md:block absolute -right-24 -top-32 h-72 w-72 rounded-full bg-brand/20 blur-[60px]"
          />
          <span
            aria-hidden
            className="pointer-events-none hidden md:block absolute -bottom-24 left-20 h-56 w-56 rounded-full bg-white/60 blur-[48px]"
          />
          <span className="absolute left-5 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand shadow-sm backdrop-blur-sm sm:left-8 sm:top-5">
            <Building2 className="h-3.5 w-3.5" />
            {t("badge")}
          </span>
        </div>

        <div className="-mt-16 flex flex-col lg:flex-row lg:items-end lg:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Avatar */}
          <div className="flex shrink-0">
            <div className="relative inline-block">
              <div className="relative h-28 w-28 shrink-0 rounded-2xl overflow-hidden border-4 border-white bg-white shadow-[0_8px_24px_rgba(15,23,42,0.14)] sm:h-36 sm:w-36">
                {company.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={company.logoUrl}
                    alt={company.name}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-sky text-brand text-xl font-bold sm:text-2xl">
                    {initials(company.name)}
                  </div>
                )}
              </div>
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute -right-2 -bottom-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand shadow-[0_2px_8px_rgba(15,23,42,0.12)] hover:bg-brand hover:text-white transition-colors"
                  title={t("companyWebsite")}
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-4 flex-1 lg:mt-0 lg:flex lg:flex-col lg:justify-end min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <Briefcase className="h-3.5 w-3.5" />
                {t("activeJobsBadge", { count: totalElements })}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[10px] font-medium text-muted">
                {company.location ? translateLocation(company.location, locale) : t("nationwide")}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[34px] leading-tight">
              {company.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
              {company.industry && (
                <span className="flex items-center gap-1">
                  <Building2 className="h-4 w-4 text-brand" />
                  {company.industry}
                </span>
              )}
              <span className="flex items-center gap-1 text-muted">
                <Calendar className="h-3.5 w-3.5" />
                {t("joinedDate", { date: formatDate(company.createdAt) })}
              </span>
            </div>
          </div>
        </div>

        {/* Quick actions bar */}
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 border-t border-line bg-white px-4 sm:px-6 lg:px-8 py-4">
          <a
            href="#jobs"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            {t("viewActiveJobs")}
            <ArrowRight className="h-4 w-4" />
          </a>
          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              <Globe className="h-4 w-4" />
              {t("companyWebsite")}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Nội dung chính */}
          <main className="lg:col-span-8 space-y-8">
            <section className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="border-b border-line bg-brand-soft/40 p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                    <Building2 className="h-3.5 w-3.5" />
                  </span>
                  {t("aboutCompany")}
                </h2>
              </div>
              <div className="p-6 sm:p-8">
                {company.description ? (
                  <JobContent text={company.description} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-line/50 text-line">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-sm text-muted">
                      {t("noDescription")}
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section id="jobs" className="scroll-mt-24 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                      <Briefcase className="h-3.5 w-3.5" />
                    </span>
                    {t("jobsAtCompany", { name: company.name })}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    {t("jobsAtCompanyDesc")}
                  </p>
                </div>
                <Link
                  href="/jobs"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  {t("viewAllJobs")}
                </Link>
              </div>

              {jobsQuery.isLoading ? (
                <LoadingState message={t("loadingJobs")} />
              ) : jobsQuery.isError ? (
                <ErrorState
                  message={getApiErrorMessage(
                    jobsQuery.error,
                    t("loadJobsError"),
                  )}
                  onRetry={() => jobsQuery.refetch()}
                />
              ) : jobs.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title={t("emptyJobsTitle")}
                  description={t("emptyJobsDesc")}
                  action={
                    <Link
                      href="/jobs"
                      className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
                    >
                      {t("exploreJobs")}
                    </Link>
                  }
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {jobs.map((job) => (
                      <JobCard key={job.id} job={job} variant="box" />
                    ))}
                  </div>
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    pageSize={PAGE_SIZE}
                    itemLabel={t("itemLabel")}
                    onChange={(next) => {
                      setPage(next);
                      document
                        .getElementById("jobs")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  />
                </>
              )}
            </section>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6 self-start lg:sticky lg:top-24">
            <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="border-b border-line p-4 sm:p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Info className="h-3 w-3" />
                  </span>
                  {t("companyInfo")}
                </h3>
              </div>
              <div className="p-4 sm:p-5 space-y-4">
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <row.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted">
                        {row.label}
                      </dt>
                      <dd className="text-sm font-medium text-ink-soft line-clamp-2">
                        {row.value}
                      </dd>
                    </div>
                  </div>
                ))}
                {company.website && (
                  <div className="flex items-start gap-3 pt-2 border-t border-line/50">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Globe className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted">
                        Website
                      </dt>
                      <dd className="min-w-0">
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="line-clamp-1 text-sm font-medium text-brand hover:underline"
                        >
                          {company.website.replace(/^https?:\/\//, "")}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}
              </div>
              <div className="border-t border-line/50 p-4 sm:p-5">
                <Link
                  href="#jobs"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.20)] transition hover:bg-brand-strong"
                >
                  {t("viewActiveJobs")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-brand/15 bg-gradient-to-br from-brand-soft to-white p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-brand shadow-sm">
                  <Sparkles className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold text-ink">{t("prepareCvTitle")}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                {t("prepareCvDesc")}
              </p>
              <Link
                href="/cv/create"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                {t("createAiCv")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Info({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
