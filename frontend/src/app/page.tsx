"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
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
import { initials } from "@/lib/format";
import { CATEGORY_META } from "@/lib/job-categories";
import { CAREER_GUIDES } from "@/lib/career-guide";
import { guideVisual } from "@/lib/guide-visuals";
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronRight,
  Clock,
  FileText,
  Mail,
  MapPin,
  Search,
  Users,
} from "lucide-react";

const TRENDING_TAGS = [
  { label: "Java", href: "/jobs?keyword=Java" },
  { label: "React", href: "/jobs?keyword=React" },
  { label: "Spring Boot", href: "/jobs?keyword=Spring%20Boot" },
  { label: "Next.js", href: "/jobs?keyword=Next.js" },
  { label: "Remote", href: "/jobs?jobType=REMOTE" },
  { label: "Thực tập", href: "/jobs?jobType=INTERNSHIP" },
];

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
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("Toàn quốc");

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
      {/* Banner + tìm kiếm */}
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-sky/80 blur-3xl"
        />
        <div className="cl-container relative grid gap-10 py-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
              <Briefcase className="h-3.5 w-3.5" />
              Cổng thông tin việc làm
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Việc làm mơ ước
              <br />
              <span className="text-brand">đang chờ bạn</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              Khám phá hàng trăm cơ hội nghề nghiệp từ các doanh nghiệp hàng đầu
              Việt Nam. Tìm việc nhanh, ứng tuyển dễ, hoàn toàn miễn phí cho ứng
              viên.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.06)] sm:flex-row sm:items-center"
            >
              <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl px-3">
                <Search className="h-5 w-5 shrink-0 text-brand" />
                <input
                  type="search"
                  placeholder="Bạn muốn tìm việc gì?"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  aria-label="Từ khóa tìm việc"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
              </label>
              <div className="relative shrink-0 border-t border-line pt-1 sm:border-l sm:border-t-0 sm:pl-2 sm:pt-0">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft sm:top-1/2" />
                <select
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  aria-label="Địa điểm"
                  className="h-12 w-full appearance-none rounded-xl bg-transparent pl-8 pr-7 text-sm text-ink-soft outline-none sm:w-[140px]"
                >
                  {LOCATIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                Tìm việc
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-ink-soft">Phổ biến:</span>
              {TRENDING_TAGS.map((tag) => (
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

          {/* Thống kê */}
          <div className="grid grid-cols-2 gap-3">
            <StatBox
              icon={Briefcase}
              value={stats?.totalActiveJobs}
              label="Tin đang tuyển"
            />
            <StatBox
              icon={Building2}
              value={stats?.totalCompanies}
              label="Doanh nghiệp"
            />
            <StatBox
              icon={Users}
              value={stats?.totalCandidates}
              label="Ứng viên"
            />
            <StatBox
              icon={FileText}
              value={stats?.totalApplications}
              label="Hồ sơ đã gửi"
            />
          </div>
        </div>
      </section>

      {/* Việc làm hấp dẫn */}
      <section className="cl-container py-8">
        <SectionHead title="Việc làm hấp dẫn" href="/jobs" />
        {jobsQuery.isLoading ? (
          <CardSkeletonGrid count={6} />
        ) : jobsQuery.isError ? (
          <ErrorState
            message={getApiErrorMessage(
              jobsQuery.error,
              "Không thể tải danh sách việc làm.",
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
            title="Chưa có tin tuyển dụng nào"
            description="Hiện tại chưa có tin đăng nào đang mở. Hãy quay lại sau hoặc đăng tin tuyển dụng đầu tiên."
            action={
              <Link
                href="/recruiter/jobs/create"
                className="cl-btn cl-btn-primary"
              >
                Đăng tin tuyển dụng
              </Link>
            }
          />
        )}
      </section>

      {/* Việc làm theo ngành nghề */}
      <section className="border-y border-line bg-canvas">
        <div className="cl-container py-10">
          <SectionHead title="Việc làm theo ngành nghề" href="/jobs" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {topCategories.map((item) => {
              const Icon = item.icon;
              const count = categoryCounts.get(item.name) ?? 0;
              return (
                <Link
                  key={item.name}
                  href={`/jobs?category=${encodeURIComponent(item.name)}`}
                  className="group flex min-h-[140px] flex-col items-center justify-center gap-2.5 rounded-xl border border-line bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="line-clamp-2 text-sm font-semibold leading-5 text-ink group-hover:text-brand">
                    {item.name}
                  </span>
                  <span className="text-xs text-muted">
                    {count > 0
                      ? `${count.toLocaleString("vi-VN")} việc làm`
                      : "Đang cập nhật"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nhà tuyển dụng hàng đầu */}
      {companies.length > 0 && (
        <section className="cl-container py-8">
          <SectionHead title="Nhà tuyển dụng hàng đầu" href="/companies" />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        </section>
      )}

      {/* Cơ hội nghề nghiệp */}
      <section className="border-y border-line bg-sky">
        <div className="cl-container flex flex-col items-center justify-between gap-4 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-2xl font-extrabold text-ink sm:text-3xl">
              {(stats?.totalActiveJobs ?? 0).toLocaleString("vi-VN")} cơ hội
              nghề nghiệp cho bạn
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              Cập nhật liên tục từ {stats?.totalCompanies ?? 0} doanh nghiệp
              trên toàn quốc.
            </p>
          </div>
          <Link href="/jobs" className="cl-btn cl-btn-primary shrink-0">
            Khám phá ngay <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Cẩm nang tìm việc */}
      <section className="cl-container py-8">
        <SectionHead title="Cẩm nang tìm việc" href="/career-guide" />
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
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] md:flex-row">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">
                Nhận việc làm mới phù hợp ngay khi được đăng
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Đăng ký nhận thông báo việc làm theo ngành nghề và khu vực bạn
                quan tâm.
              </p>
            </div>
          </div>
          <JobAlertForm compact />
        </div>
      </section>
    </div>
  );
}

function SectionHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="cl-section-title">{title}</h2>
      <Link
        href={href}
        className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-brand hover:underline"
      >
        Xem tất cả <ChevronRight className="h-5 w-5" />
      </Link>
    </div>
  );
}

function StatBox({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Briefcase;
  value?: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky text-brand">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 text-2xl font-bold tracking-tight text-ink">
        {typeof value === "number" ? value.toLocaleString("vi-VN") : "—"}
      </p>
      <p className="text-xs font-medium text-muted">{label}</p>
    </div>
  );
}

function CompanyCard({ company }: { company: Company }) {
  return (
    <Link
      href={`/companies/${company.id}`}
      className="cl-card cl-card-hover group overflow-hidden"
    >
      <div className="relative flex h-20 items-center justify-center bg-sky">
        <span className="text-2xl font-extrabold text-brand/25">
          {initials(company.name)}
        </span>
      </div>
      <div className="px-3 pb-3">
        <div className="-mt-6 flex items-end gap-2.5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-line bg-white p-1">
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
          <div className="min-w-0 pb-1">
            <h3 className="line-clamp-2 text-sm font-bold leading-5 text-ink transition group-hover:text-brand">
              {company.name}
            </h3>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
          {company.topJobTitles && company.topJobTitles.length > 0 ? (
            <>
              Đang tuyển:{" "}
              <span className="font-semibold text-ink-soft">
                {company.topJobTitles.join(", ")}
              </span>
            </>
          ) : (
            company.description ||
            "Doanh nghiệp đang cập nhật thông tin tuyển dụng."
          )}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2 text-xs">
          <span className="font-semibold text-brand">
            {company.activeJobCount ?? 0} việc đang tuyển
          </span>
          <span className="flex items-center gap-1 text-muted">
            <MapPin className="h-3.5 w-3.5" />
            <span className="line-clamp-1">
              {company.location || "Toàn quốc"}
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
