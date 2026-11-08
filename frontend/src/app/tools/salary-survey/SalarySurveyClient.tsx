"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { PageHero } from "@/components/layout/PageHero";
import type { Job, PageResponse } from "@/types/job";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  BarChart3,
  Briefcase,
  Building2,
  Info,
  TrendingUp,
  Wallet,
} from "lucide-react";

interface SalaryGroup {
  category: string;
  jobCount: number;
  salaryCount: number;
  min: number;
  max: number;
  average: number;
}

function formatMillion(value: number) {
  if (!value) return "—";
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} tỷ`;
  return `${Math.round(value / 1_000_000)} triệu`;
}

function groupSalaries(jobs: Job[]): SalaryGroup[] {
  const map = new Map<
    string,
    { jobCount: number; salaryCount: number; minSum: number; maxSum: number }
  >();
  for (const job of jobs) {
    const category = job.category?.trim() || "Khác";
    const entry = map.get(category) ?? {
      jobCount: 0,
      salaryCount: 0,
      minSum: 0,
      maxSum: 0,
    };
    entry.jobCount += 1;
    if (job.salaryMin || job.salaryMax) {
      entry.salaryCount += 1;
      entry.minSum += job.salaryMin ?? job.salaryMax ?? 0;
      entry.maxSum += job.salaryMax ?? job.salaryMin ?? 0;
    }
    map.set(category, entry);
  }
  return Array.from(map.entries())
    .map(([category, entry]) => {
      const divisor = Math.max(1, entry.salaryCount);
      const min = Math.round(entry.minSum / divisor);
      const max = Math.round(entry.maxSum / divisor);
      return {
        category,
        jobCount: entry.jobCount,
        salaryCount: entry.salaryCount,
        min,
        max,
        average: Math.round((min + max) / 2),
      };
    })
    .sort((a, b) => b.salaryCount - a.salaryCount || b.average - a.average);
}

export default function SalarySurveyClient() {
  const [activeCategory, setActiveCategory] = useState("");

  const jobsQuery = useQuery<Job[]>({
    queryKey: ["salary-survey-jobs"],
    queryFn: async () => {
      // Lấy tối đa 150 tin đang mở gần nhất để tổng hợp (page size tối đa 50).
      const pages = await Promise.all(
        [0, 1, 2].map(async (page) => {
          const res = await api.get<PageResponse<Job>>(
            `/public/jobs?size=50&page=${page}`,
          );
          return res.data.content ?? [];
        }),
      );
      return pages.flat();
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const jobs = useMemo(() => jobsQuery.data ?? [], [jobsQuery.data]);

  const withSalary = useMemo(
    () => jobs.filter((job) => job.salaryMin || job.salaryMax),
    [jobs],
  );

  const groups = useMemo(() => groupSalaries(jobs), [jobs]);

  const overall = useMemo(() => {
    if (withSalary.length === 0) return null;
    const min =
      withSalary.reduce(
        (sum, job) => sum + (job.salaryMin ?? job.salaryMax ?? 0),
        0,
      ) / withSalary.length;
    const max =
      withSalary.reduce(
        (sum, job) => sum + (job.salaryMax ?? job.salaryMin ?? 0),
        0,
      ) / withSalary.length;
    return {
      min: Math.round(min),
      max: Math.round(max),
      average: Math.round((min + max) / 2),
      count: withSalary.length,
    };
  }, [withSalary]);

  const topJobs = useMemo(
    () =>
      [...withSalary]
        .sort(
          (a, b) =>
            (b.salaryMax ?? b.salaryMin ?? 0) -
            (a.salaryMax ?? a.salaryMin ?? 0),
        )
        .slice(0, 8),
    [withSalary],
  );

  const activeGroup = activeCategory
    ? groups.find((group) => group.category === activeCategory)
    : null;

  const categoryJobs = useMemo(
    () =>
      activeCategory
        ? withSalary
            .filter((job) => (job.category?.trim() || "Khác") === activeCategory)
            .sort(
              (a, b) =>
                (b.salaryMax ?? b.salaryMin ?? 0) -
                (a.salaryMax ?? a.salaryMin ?? 0),
            )
        : [],
    [withSalary, activeCategory],
  );

  if (jobsQuery.isLoading) {
    return <LoadingState message="Đang tổng hợp dữ liệu lương..." />;
  }

  if (jobsQuery.isError) {
    return (
      <div className="cl-container py-10">
        <ErrorState
          title="Không thể tải dữ liệu lương"
          message={getApiErrorMessage(
            jobsQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => jobsQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Dữ liệu thị trường"
        title="Khảo sát lương thực tế"
        description="Tổng hợp mức lương từ các tin tuyển dụng đang mở trên FindWork. Số liệu được tính trực tiếp từ dữ liệu đăng tuyển, không do AI tạo."
        icon={BarChart3}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Briefcase className="h-3.5 w-3.5 text-brand" /> {jobs.length} tin
            đang mở
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Wallet className="h-3.5 w-3.5 text-brand" /> {withSalary.length} tin
            có mức lương
          </span>
        </div>
      </PageHero>

      {overall && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="cl-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Lương trung bình
            </p>
            <p className="mt-1 text-2xl font-extrabold text-brand">
              {formatMillion(overall.average)}
            </p>
            <p className="text-xs text-muted">/ tháng, từ tin có lương</p>
          </div>
          <div className="cl-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Khoảng phổ biến
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {formatMillion(overall.min)} - {formatMillion(overall.max)}
            </p>
            <p className="text-xs text-muted">trung bình cận dưới - cận trên</p>
          </div>
          <div className="cl-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Mẫu dữ liệu
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {overall.count}
            </p>
            <p className="text-xs text-muted">tin tuyển dụng có mức lương</p>
          </div>
        </div>
      )}

      <div className="cl-card p-4">
        <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p>
            Đây là thống kê từ tin tuyển dụng thật, không phải khảo sát do AI
            sinh. Mức lương có thể chênh lệch theo kinh nghiệm, kỹ năng và quy mô
            doanh nghiệp. Tin ghi &quot;Thỏa thuận&quot; không được tính vào mức
            lương trung bình.
          </p>
        </div>
      </div>

      <div className="cl-card p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <TrendingUp className="h-4 w-4 text-brand" /> Lương theo ngành nghề
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory("")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              !activeCategory
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-ink-soft hover:bg-sky"
            }`}
          >
            Tất cả
          </button>
          {groups.map((group) => (
            <button
              key={group.category}
              type="button"
              onClick={() => setActiveCategory(group.category)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                activeCategory === group.category
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-ink-soft hover:bg-sky"
              }`}
            >
              {group.category} ({group.salaryCount})
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 pr-3 font-semibold">Ngành nghề</th>
                <th className="pb-2 pr-3 text-right font-semibold">Tin có lương</th>
                <th className="pb-2 pr-3 text-right font-semibold">Từ</th>
                <th className="pb-2 pr-3 text-right font-semibold">Đến</th>
                <th className="pb-2 text-right font-semibold">Trung bình</th>
              </tr>
            </thead>
            <tbody>
              {(activeGroup ? [activeGroup] : groups).map((group) => (
                <tr
                  key={group.category}
                  className="border-b border-line/60 last:border-0"
                >
                  <td className="py-2.5 pr-3 font-semibold text-ink">
                    {group.category}
                  </td>
                  <td className="py-2.5 pr-3 text-right text-ink-soft">
                    {group.salaryCount}/{group.jobCount}
                  </td>
                  <td className="py-2.5 pr-3 text-right text-ink-soft">
                    {formatMillion(group.min)}
                  </td>
                  <td className="py-2.5 pr-3 text-right text-ink-soft">
                    {formatMillion(group.max)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-emerald-700">
                    {formatMillion(group.average)}
                  </td>
                </tr>
              ))}
              {groups.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted">
                    Chưa có tin tuyển dụng nào kèm mức lương.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeCategory && (
        <div className="cl-card p-5 sm:p-6">
          <p className="text-sm font-bold text-ink">
            Tin tuyển dụng ngành {activeCategory}
          </p>
          <div className="mt-3 space-y-2">
            {categoryJobs.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-3 transition hover:border-brand/40 hover:bg-sky/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {job.title}
                  </p>
                  <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                    <Building2 className="h-3 w-3" />
                    {job.company?.name ?? "—"}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-emerald-700">
                  {formatMillion(job.salaryMin ?? job.salaryMax ?? 0)} -{" "}
                  {formatMillion(job.salaryMax ?? job.salaryMin ?? 0)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {topJobs.length > 0 && (
        <div className="cl-card p-5 sm:p-6">
          <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Wallet className="h-4 w-4 text-brand" /> Tin trả lương cao nhất
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {topJobs.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="rounded-xl border border-line bg-white p-3 transition hover:border-brand/40 hover:bg-sky/40"
              >
                <p className="truncate text-sm font-semibold text-ink">
                  {job.title}
                </p>
                <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                  <Building2 className="h-3 w-3" />
                  {job.company?.name ?? "—"}
                </p>
                <p className="mt-1 text-xs font-bold text-emerald-700">
                  {formatMillion(job.salaryMin ?? job.salaryMax ?? 0)} -{" "}
                  {formatMillion(job.salaryMax ?? job.salaryMin ?? 0)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
