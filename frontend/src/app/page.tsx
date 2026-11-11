"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/axios";
import type {
  CategoryStat,
  Company,
  Job,
  PageResponse,
  PublicStats,
} from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { JobAlertForm } from "@/components/jobs/JobAlertForm";
import { CardSkeletonGrid } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatSalaryShort, initials } from "@/lib/format";
import { companyPath, jobPath } from "@/lib/urls";
import { cn } from "@/lib/utils";
import {
  CATEGORY_META,
  translateCategory,
  translateLocation,
} from "@/lib/job-categories";
import { CAREER_GUIDES } from "@/lib/career-guide";
import { guideVisual } from "@/lib/guide-visuals";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

const LOCATIONS = [
  "Toàn quốc",
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
];

export default function HomePage() {
  const router = useRouter();
  const t = useTranslations("home");
  const { locale } = useLanguage();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("Toàn quốc");

  const trendingTags = [
    { label: "Java", href: "/jobs?keyword=Java" },
    { label: "React", href: "/jobs?keyword=React" },
    { label: "Spring Boot", href: "/jobs?keyword=Spring%20Boot" },
    { label: "Next.js", href: "/jobs?keyword=Next.js" },
    { label: "Remote", href: "/jobs?jobType=REMOTE" },
    { label: t("internship"), href: "/jobs?jobType=INTERNSHIP" },
  ];

  const jobsQuery = useQuery({
    queryKey: ["home-jobs"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>(
        "/public/jobs?page=0&size=6&sort=createdAt,desc",
      );
      return res.data;
    },
  });

  const statsQuery = useQuery({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const res = await api.get<PublicStats>("/public/stats");
      return res.data;
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["public-categories"],
    queryFn: async () => {
      const res = await api.get<CategoryStat[]>("/public/categories");
      return res.data;
    },
  });

  const companiesQuery = useQuery({
    queryKey: ["home-companies"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Company>>(
        "/public/companies?page=0&size=6&sort=name,asc",
      );
      return res.data;
    },
  });

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.append("keyword", keyword.trim());
    if (location && location !== "Toàn quốc")
      params.append("location", location);
    router.push(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const jobs = jobsQuery.data?.content ?? [];
  const stats = statsQuery.data;
  const companies = companiesQuery.data?.content ?? [];
  const numLocale = locale === "en" ? "en-US" : "vi-VN";

  const categoryCounts = new Map<string, number>(
    (categoriesQuery.data ?? []).map((item) => [item.name, item.jobCount]),
  );
  const topCategories = [...CATEGORY_META]
    .sort(
      (a, b) =>
        (categoryCounts.get(b.name) ?? 0) - (categoryCounts.get(a.name) ?? 0),
    )
    .slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#dbe3ee 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(to bottom, #000 0%, transparent 88%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, #000 0%, transparent 88%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-32 h-[460px] w-[460px] rounded-full bg-sky blur-3xl"
        />
        <div className="cl-container relative grid gap-10 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-strong shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
              </span>
              {t("heroBadge")}
            </span>
            <h1 className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[56px]">
              {t("heroTitle1")}
              <br />
              <span className="relative inline-block text-brand">
                {t("heroTitleHighlight")}
                <span
                  aria-hidden
                  className="absolute -bottom-1.5 left-0 h-[6px] w-full rounded-full bg-brand/15"
                />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              {t("heroDesc")}
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_12px_32px_rgba(15,23,42,0.08)] transition focus-within:border-brand/50 focus-within:shadow-[0_16px_40px_rgba(8,102,217,0.12)] sm:flex-row sm:items-center"
            >
              <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl px-3">
                <Search className="h-5 w-5 shrink-0 text-brand" />
                <input
                  type="search"
                  placeholder={t("searchPlaceholder")}
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  aria-label={t("searchAria")}
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
              </label>
              <div className="relative shrink-0 border-t border-line pt-1 sm:border-l sm:border-t-0 sm:pl-2 sm:pt-0">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft sm:top-1/2" />
                <select
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  aria-label={t("locationAria")}
                  className="h-12 w-full appearance-none rounded-xl bg-transparent pl-8 pr-7 text-sm text-ink-soft outline-none sm:w-[150px]"
                >
                  {LOCATIONS.map((item) => (
                    <option key={item} value={item}>
                      {translateLocation(item, locale)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                {t("searchBtn")}
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-ink-soft">
                <Sparkles className="h-3.5 w-3.5 text-brand" /> {t("popular")}
              </span>
              {trendingTags.map((tag) => (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className="cl-chip bg-white"
                >
                  {tag.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Bảng tin nhanh */}
          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-2 rotate-2 rounded-[26px] border border-line bg-canvas/80"
            />
            <div className="relative overflow-hidden rounded-2xl bg-ink p-5 shadow-[0_20px_48px_rgba(15,23,42,0.22)]">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-brand/35 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                  <Zap className="h-3.5 w-3.5 text-brand" /> {t("justUpdated")}
                </p>
                <Link
                  href="/jobs"
                  className="text-[11px] font-semibold text-white/70 transition hover:text-white"
                >
                  {t("viewAll")}
                </Link>
              </div>

              <ul className="relative mt-3 space-y-0.5">
                {jobs.slice(0, 3).map((job) => (
                  <li key={job.id}>
                    <Link
                      href={jobPath(job)}
                      className="group flex items-start gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.07]"
                    >
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10 text-[11px] font-bold text-white">
                        {job.company?.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={job.company.logoUrl}
                            alt={job.company.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        ) : (
                          initials(job.company?.name ?? job.title)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-white transition group-hover:text-sky">
                          {job.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-white/55">
                          {job.company?.name}
                          {job.location ? ` · ${translateLocation(job.location, locale)}` : ""}
                        </span>
                      </span>
                      <span className="mt-0.5 shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-sky">
                        {formatSalaryShort(job, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
                {jobs.length === 0 && (
                  <li className="px-2 py-8 text-center text-xs text-white/50">
                    {t("updatingJobs")}
                  </li>
                )}
              </ul>

              <div className="relative mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-white/55">
                <span>
                  {typeof stats?.totalActiveJobs === "number"
                    ? t("activeJobsCount", {
                        count: stats.totalActiveJobs.toLocaleString(numLocale),
                      })
                    : t("newJobsDaily")}
                </span>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-1 font-semibold text-white transition hover:text-sky"
                >
                  {t("explore")} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dải số liệu */}
      <section className="border-b border-line bg-canvas">
        <div className="cl-container grid grid-cols-2 gap-y-6 py-6 sm:grid-cols-4">
          {[
            { value: stats?.totalActiveJobs, label: t("statActiveJobs") },
            { value: stats?.totalCompanies, label: t("statCompanies") },
            { value: stats?.totalCandidates, label: t("statCandidates") },
            { value: stats?.totalApplications, label: t("statApplications") },
          ].map((item, index) => (
            <div
              key={item.label}
              className={cn(
                "px-1 sm:px-6",
                index > 0 && "sm:border-l sm:border-line",
                index === 0 && "sm:pl-0",
              )}
            >
              <p className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                {typeof item.value === "number"
                  ? item.value.toLocaleString(numLocale)
                  : "—"}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Việc làm hấp dẫn */}
      <section className="cl-container py-8">
        <SectionHead
          eyebrow={t("sec1Eyebrow")}
          title={t("sec1Title")}
          href="/jobs"
          viewAllLabel={t("viewAll")}
        />
        {jobsQuery.isLoading ? (
          <CardSkeletonGrid count={6} />
        ) : jobsQuery.isError ? (
          <ErrorState
            message={getApiErrorMessage(
              jobsQuery.error,
              t("loadJobsError"),
            )}
            onRetry={() => jobsQuery.refetch()}
          />
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} variant="box" />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Briefcase}
            title={t("emptyJobsTitle")}
            description={t("emptyJobsDesc")}
            action={
              <Link
                href="/recruiter/jobs/create"
                className="cl-btn cl-btn-primary"
              >
                {t("postJobBtn")}
              </Link>
            }
          />
        )}
      </section>

      {/* Việc làm theo ngành nghề */}
      <section className="border-y border-line bg-canvas">
        <div className="cl-container py-10">
          <SectionHead
            eyebrow={t("sec2Eyebrow")}
            title={t("sec2Title")}
            href="/jobs"
            viewAllLabel={t("viewAll")}
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {topCategories.map((item) => {
              const Icon = item.icon;
              const count = categoryCounts.get(item.name) ?? 0;
              return (
                <Link
                  key={item.name}
                  href={`/jobs?category=${encodeURIComponent(item.name)}`}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-ink transition group-hover:text-brand">
                      {translateCategory(item.name, locale)}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {count > 0
                        ? t("categoryJobsCount", {
                            count: count.toLocaleString(numLocale),
                          })
                        : t("categoryUpdating")}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-brand opacity-0 transition group-hover:opacity-100" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nhà tuyển dụng hàng đầu */}
      {companies.length > 0 && (
        <section className="cl-container py-8">
          <SectionHead
            eyebrow={t("sec3Eyebrow")}
            title={t("sec3Title")}
            href="/companies"
            viewAllLabel={t("viewAll")}
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        </section>
      )}

      {/* Quy trình */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand/25 blur-3xl"
        />
        <div className="cl-container relative py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky/70">
                {t("processEyebrow")}
              </p>
              <h2 className="mt-1.5 max-w-xl text-2xl font-extrabold tracking-tight sm:text-[30px]">
                {t("processTitle")}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/cv/templates"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
              >
                {t("createCvFree")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/90 transition hover:border-white/40 hover:bg-white/5"
              >
                {t("viewJobs")}
              </Link>
            </div>
          </div>

          <div className="mt-9 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {[
              {
                step: "01",
                title: t("step1Title"),
                body: t("step1Body"),
                href: "/cv/templates",
              },
              {
                step: "02",
                title: t("step2Title"),
                body: t("step2Body"),
                href: "/jobs",
              },
              {
                step: "03",
                title: t("step3Title"),
                body: t("step3Body"),
                href: "/jobs",
              },
            ].map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group relative block border-t border-white/15 pt-5 transition hover:border-brand"
              >
                <span className="text-[40px] font-black leading-none tracking-tight text-white/15 transition group-hover:text-brand/50">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-white/60">
                  {item.body}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Cẩm nang tìm việc */}
      <section className="cl-container py-8">
        <SectionHead
          eyebrow={t("sec4Eyebrow")}
          title={t("sec4Title")}
          href="/career-guide"
          viewAllLabel={t("viewAll")}
        />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {CAREER_GUIDES.slice(0, 3).map((guide) => {
            const visual = guideVisual(guide.category);
            const Icon = visual.icon;
            return (
              <Link
                key={guide.slug}
                href={`/career-guide/${guide.slug}`}
                className="cl-card cl-card-hover group overflow-hidden"
              >
                <div className="relative flex h-32 items-center justify-center bg-sky">
                  <Icon className="h-12 w-12 text-brand/40" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-strong">
                    {guide.category}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition group-hover:text-brand">
                    {guide.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                    {guide.excerpt}
                  </p>
                  <span className="mt-2 flex items-center gap-1 text-[11px] text-muted">
                    <Clock className="h-3.5 w-3.5" /> {guide.readTime}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Nhận việc làm qua email */}
      <section className="cl-container pb-12">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-canvas p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage: "radial-gradient(#dbe3ee 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              maskImage:
                "linear-gradient(to right, transparent, #000 55%, #000)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, #000 55%, #000)",
            }}
          />
          <div className="relative flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-[0_6px_16px_rgba(8,102,217,0.28)]">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">
                  {t("alertTitle")}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {t("alertDesc")}
                </p>
              </div>
            </div>
            <JobAlertForm compact />
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  href,
  viewAllLabel,
}: {
  eyebrow: string;
  title: string;
  href: string;
  viewAllLabel: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-ink sm:text-[26px]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className="group inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-brand-strong transition hover:text-brand"
      >
        {viewAllLabel}
        <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function CompanyCard({ company }: { company: Company }) {
  const t = useTranslations("home");
  const { locale } = useLanguage();

  return (
    <Link
      href={companyPath(company)}
      className="cl-card cl-card-hover group flex h-full flex-col overflow-hidden"
    >
      {/* Khung ảnh bìa (Cover): nếu có coverUrl thì hiện ảnh, không có thì hiện nền xanh + chữ viết tắt */}
      <div className="relative flex h-24 shrink-0 items-center justify-center overflow-hidden bg-sky">
        {company.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={company.coverUrl}
            alt={company.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <span className="select-none text-2xl font-extrabold text-brand/25">
            {initials(company.name)}
          </span>
        )}
      </div>

      {/* Phần thân thẻ */}
      <div className="flex flex-1 flex-col px-4 pb-4">
        {/* Hàng Logo + Tên công ty */}
        <div className="flex items-start gap-3">
          {/* Chỉ mình Logo dùng -mt-7 và có relative z-10 để đè nhẹ lên ảnh bìa */}
          <span className="relative z-10 -mt-7 flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-sm">
            {company.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            ) : (
              <span className="text-sm font-bold text-brand">
                {initials(company.name)}
              </span>
            )}
          </span>

          {/* Tên công ty nằm hoàn toàn ở vùng nền trắng, không bao giờ bị ảnh bìa che */}
          <div className="min-w-0 flex-1 pt-2.5">
            <h3
              title={company.name}
              className="line-clamp-2 text-sm font-bold leading-5 text-ink transition group-hover:text-brand"
            >
              {company.name}
            </h3>
          </div>
        </div>

        {/* Mô tả / Vị trí đang tuyển (cố định chiều cao 2 dòng để các thẻ cao bằng nhau) */}
        <p className="mt-3 line-clamp-2 min-h-[40px] text-xs leading-5 text-muted">
          {company.topJobTitles && company.topJobTitles.length > 0 ? (
            <>
              {t("hiringPrefix")}{" "}
              <span className="font-semibold text-ink-soft">
                {company.topJobTitles.join(", ")}
              </span>
            </>
          ) : (
            company.description || t("companyUpdating")
          )}
        </p>

        {/* Chân thẻ: Số việc đang tuyển (1 dòng không gãy) + Địa điểm */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-2.5 text-xs">
          <span className="shrink-0 whitespace-nowrap font-semibold text-brand">
            {t("companyOpenJobs", { count: company.activeJobCount ?? 0 })}
          </span>
          <span className="flex min-w-0 items-center gap-1 text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {translateLocation(company.location || t("nationwide"), locale)}
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}