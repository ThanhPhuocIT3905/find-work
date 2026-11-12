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
  ShieldCheck,
  Phone,
  Mail,
  HeartHandshake,
  Gift,
  Info,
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
            href="/companies"
            className="text-sm font-semibold text-brand hover:underline"
          >
            ← {t("companies")}
          </Link>
        </div>
      </div>
    );
  }

  const company = companyQuery.data;
  const jobs = jobsQuery.data?.content ?? [];
  const totalElements = jobsQuery.data?.totalElements ?? 0;
  const totalPages = jobsQuery.data?.totalPages ?? 0;

  const emailList = company.email
    ? company.email
        .split(/\s*(?:[,;|/]|\s+-\s+)\s*/)
        .map((e) => e.trim())
        .filter(Boolean)
    : [];
  const phoneList = company.phone
    ? company.phone
        .split(/\s*(?:[,;|/]|\s+-\s+)\s*/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const infoRows = [
    {
      label: t("industryLabel"),
      value: company.industry,
      icon: Building2,
    },
    {
      label: "Quy mô nhân sự",
      value: company.companySize,
      icon: Users,
    },
    {
      label: "Năm thành lập",
      value: company.foundedYear ? String(company.foundedYear) : undefined,
      icon: Calendar,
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
    <div className="bg-canvas min-h-screen py-6">
      <div className="cl-container space-y-6">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            {t("home")}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/companies" className="hover:text-brand">
            {t("companies")}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="line-clamp-1 max-w-[320px] font-medium text-ink-soft">
            {company.name}
          </span>
        </nav>

        {/* Hero doanh nghiệp */}
        <section className="cl-card overflow-hidden">
          {/* Banner */}
          <div className="relative h-32 w-full overflow-hidden bg-gradient-to-r from-brand/15 via-sky to-brand-soft sm:h-40">
            {company.bannerUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={company.bannerUrl}
                alt={company.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/15 blur-3xl"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-16 left-24 h-44 w-44 rounded-full bg-white/70 blur-2xl"
                />
              </>
            )}

            <div className="absolute left-4 top-3.5 flex flex-wrap items-center gap-2 sm:left-6 sm:top-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand shadow-sm backdrop-blur-sm">
                <Building2 className="h-3.5 w-3.5" />
                {t("badge")}
              </span>
              {company.verified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Đã xác minh
                </span>
              )}
            </div>
          </div>

          {/* Nội dung chính của Hero */}
          <div className="px-5 pb-6 sm:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {/* Logo */}
                <div className="relative -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-2 shadow-[0_6px_20px_rgba(15,23,42,0.12)] sm:-mt-14 sm:h-28 sm:w-28">
                  {company.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-xl bg-sky text-xl font-bold text-brand sm:text-2xl">
                      {initials(company.name)}
                    </div>
                  )}
                </div>

                {/* Tên & huy hiệu */}
                <div className="min-w-0 pt-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <Briefcase className="h-3.5 w-3.5" />
                      {t("activeJobsBadge", { count: totalElements })}
                    </span>
                    {company.companySize && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-soft">
                        <Users className="h-3 w-3 text-muted" />
                        {company.companySize}
                      </span>
                    )}
                    {company.foundedYear && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-soft">
                        Thành lập {company.foundedYear}
                      </span>
                    )}
                  </div>

                  <h1 className="text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl lg:text-[26px]">
                    {company.name}
                  </h1>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft sm:text-sm">
                    {company.industry && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-brand">
                        <Building2 className="h-4 w-4 shrink-0" />
                        {company.industry}
                      </span>
                    )}
                    {company.location && (
                      <span className="inline-flex items-center gap-1 text-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="line-clamp-1 max-w-md">
                          {company.location ? translateLocation(company.location, locale) : t("nationwide")}
                        </span>
                      </span>
                    )}
                    {company.createdAt && (
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        {t("joinedDate", { date: formatDate(company.createdAt) })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex shrink-0 flex-wrap items-center gap-2.5 pt-2 sm:pt-0">
                <a
                  href="#jobs"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong sm:text-sm"
                >
                  {t("viewActiveJobs")}
                  <ArrowRight className="h-4 w-4" />
                </a>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand sm:text-sm"
                  >
                    <Globe className="h-4 w-4" />
                    {t("companyWebsite")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Nội dung 2 cột */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Cột chính */}
          <main className="space-y-6 lg:col-span-8">
            {/* Giới thiệu công ty */}
            <section className="cl-card overflow-hidden">
              <div className="border-b border-line bg-brand-soft/40 px-5 py-4 sm:px-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                    <Building2 className="h-3.5 w-3.5" />
                  </span>
                  {t("aboutCompany")}
                </h2>
              </div>
              <div className="p-5 sm:p-6">
                {company.description ? (
                  <JobContent text={company.description} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky text-brand">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm text-muted">
                      {t("noDescription")}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Văn hóa & Phúc lợi (nếu có) */}
            {(company.culture || company.benefits) && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {company.culture && (
                  <section className="cl-card overflow-hidden">
                    <div className="border-b border-line bg-brand-soft/30 px-5 py-3.5">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky text-brand">
                          <HeartHandshake className="h-3.5 w-3.5" />
                        </span>
                        Văn hóa doanh nghiệp
                      </h2>
                    </div>
                    <div className="p-5">
                      <JobContent text={company.culture} />
                    </div>
                  </section>
                )}

                {company.benefits && (
                  <section className="cl-card overflow-hidden">
                    <div className="border-b border-line bg-brand-soft/30 px-5 py-3.5">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                          <Gift className="h-3.5 w-3.5" />
                        </span>
                        Chế độ phúc lợi
                      </h2>
                    </div>
                    <div className="p-5">
                      <JobContent text={company.benefits} />
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Danh sách việc làm */}
            <section id="jobs" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                      <Briefcase className="h-3.5 w-3.5" />
                    </span>
                    {t("jobsAtCompany", { name: company.name })} ({totalElements})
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
          <aside className="space-y-5 self-start lg:col-span-4 lg:sticky lg:top-24">
            <div className="cl-card overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Info className="h-3.5 w-3.5" />
                  </span>
                  {t("companyInfo")}
                </h3>
              </div>

              <dl className="space-y-3.5 p-5">
                {infoRows.map((row) => (
                  <div key={row.label} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <row.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {row.label}
                      </dt>
                      <dd className="mt-0.5 break-words text-sm font-medium text-ink-soft">
                        {row.value}
                      </dd>
                    </div>
                  </div>
                ))}

                {phoneList.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Điện thoại ({phoneList.length})
                      </dt>
                      <dd className="mt-1 flex flex-wrap gap-1.5">
                        {phoneList.map((phone) => (
                          <a
                            key={phone}
                            href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-0.5 text-xs font-medium text-ink-soft transition hover:border-brand/40 hover:text-brand"
                          >
                            {phone}
                          </a>
                        ))}
                      </dd>
                    </div>
                  </div>
                )}

                {emailList.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Mail className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Email liên hệ ({emailList.length})
                      </dt>
                      <dd className="mt-1 flex flex-col gap-1">
                        {emailList.map((addr) => (
                          <a
                            key={addr}
                            href={`mailto:${addr}`}
                            className="truncate text-xs font-medium text-brand hover:underline"
                          >
                            {addr}
                          </a>
                        ))}
                      </dd>
                    </div>
                  </div>
                )}

                {company.website && (
                  <div className="flex items-start gap-3 border-t border-line/60 pt-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Globe className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Website
                      </dt>
                      <dd className="mt-0.5 min-w-0">
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 truncate text-sm font-medium text-brand hover:underline"
                        >
                          <span className="truncate">
                            {company.website.replace(/^https?:\/\//, "")}
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              <div className="border-t border-line/60 p-4 sm:p-5">
                <a
                  href="#jobs"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.20)] transition hover:bg-brand-strong"
                >
                  {t("viewActiveJobs")}
                  <ArrowRight className="h-4 w-4" />
                </a>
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
                href="/tools/ats-check"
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
