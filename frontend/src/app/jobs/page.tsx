"use client";

import { Suspense, useMemo, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Job, PageResponse } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { JobAlertForm } from "@/components/jobs/JobAlertForm";
import { Pagination } from "@/components/ui/pagination";
import { CardSkeletonGrid } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { JOB_TYPE_LABELS } from "@/lib/format";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import type { JobType } from "@/types/job";
import {
  Search,
  MapPin,
  RotateCcw,
  Briefcase,
  X,
  Mail,
  ChevronDown,
} from "lucide-react";

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Mới cập nhật" },
  { value: "salaryMax,desc", label: "Lương cao nhất" },
  { value: "deadline,asc", label: "Sắp hết hạn" },
];

const SALARY_OPTIONS = [
  { value: "", label: "Tất cả mức lương" },
  { value: "10000000", label: "Từ 10 triệu" },
  { value: "20000000", label: "Từ 20 triệu" },
  { value: "30000000", label: "Từ 30 triệu" },
  { value: "50000000", label: "Từ 50 triệu" },
];

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const keyword = searchParams.get("keyword") || "";
  const location = searchParams.get("location") || "";
  const category = searchParams.get("category") || "";
  const jobType = searchParams.get("jobType") || "";
  const skill = searchParams.get("skill") || "";
  const minSalary = searchParams.get("minSalary") || "";
  const sort = searchParams.get("sort") || "createdAt,desc";
  const page = Math.max(0, Number(searchParams.get("page")) || 0);

  const keywordRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);

  const buildUrl = (
    overrides: Record<string, string | number | null | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "")
        params.delete(key);
      else params.set(key, String(value));
    });
    return `/jobs${params.toString() ? `?${params.toString()}` : ""}`;
  };

  const navigate = (
    overrides: Record<string, string | number | null | undefined>,
  ) => {
    router.push(buildUrl(overrides));
  };

  const submitSearch = () => {
    navigate({
      keyword: keywordRef.current?.value.trim() ?? "",
      location: locationRef.current?.value.trim() ?? "",
      page: 0,
    });
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "jobs",
      keyword,
      location,
      category,
      jobType,
      skill,
      minSalary,
      sort,
      page,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (location) params.append("location", location);
      if (category) params.append("category", category);
      if (jobType) params.append("jobType", jobType);
      if (skill) params.append("skill", skill);
      if (minSalary) params.append("minSalary", minSalary);
      params.append("page", page.toString());
      params.append("size", "9");
      if (sort) params.append("sort", sort);
      const res = await api.get<PageResponse<Job>>(
        `/public/jobs?${params.toString()}`,
      );
      return res.data;
    },
  });

  const totalElements = data?.totalElements ?? data?.page?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? data?.page?.totalPages ?? 0;

  const activeFilters = useMemo(() => {
    const chips: {
      key: string;
      label: string;
      clear: Record<string, string | number | null>;
    }[] = [];
    if (keyword)
      chips.push({
        key: "keyword",
        label: `Từ khóa: ${keyword}`,
        clear: { keyword: null, page: 0 },
      });
    if (location)
      chips.push({
        key: "location",
        label: `Địa điểm: ${location}`,
        clear: { location: null, page: 0 },
      });
    if (category)
      chips.push({
        key: "category",
        label: category,
        clear: { category: null, page: 0 },
      });
    if (jobType)
      chips.push({
        key: "jobType",
        label: JOB_TYPE_LABELS[jobType as JobType] ?? jobType,
        clear: { jobType: null, page: 0 },
      });
    if (skill)
      chips.push({
        key: "skill",
        label: `Kỹ năng: ${skill}`,
        clear: { skill: null, page: 0 },
      });
    if (minSalary) {
      const salaryLabel =
        SALARY_OPTIONS.find((option) => option.value === minSalary)?.label ??
        minSalary;
      chips.push({
        key: "minSalary",
        label: salaryLabel,
        clear: { minSalary: null, page: 0 },
      });
    }
    return chips;
  }, [keyword, location, category, jobType, skill, minSalary]);

  const resetFilters = () => {
    if (keywordRef.current) keywordRef.current.value = "";
    if (locationRef.current) locationRef.current.value = "";
    router.push("/jobs");
  };

  const heading = category || keyword || location || "mới nhất";

  const notifySearch = () => {
    const section = document.getElementById("job-alert");
    section?.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = section?.querySelector<HTMLInputElement>('input[type="email"]');
    window.setTimeout(() => input?.focus({ preventScroll: true }), 350);
  };

  return (
    <div className="bg-canvas">
      {/* Thanh tìm kiếm */}
      <div className="border-b border-line bg-white">
        <div className="cl-container py-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.05)] md:flex-row"
          >
            <label className="flex h-12 min-w-0 flex-1 items-center gap-2 px-3">
              <Search className="h-5 w-5 shrink-0 text-brand" />
              <input
                key={keyword}
                ref={keywordRef}
                type="search"
                defaultValue={keyword}
                placeholder="Bạn muốn tìm việc gì?"
                aria-label="Từ khóa tìm việc"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </label>
            <div className="flex items-center gap-2 border-t border-line pt-2 md:border-l md:border-t-0 md:pl-2 md:pt-0">
              <label className="flex h-12 min-w-0 flex-1 items-center gap-2 px-3">
                <MapPin className="h-5 w-5 shrink-0 text-ink-soft" />
                <input
                  key={location}
                  ref={locationRef}
                  type="text"
                  defaultValue={location}
                  placeholder="Địa điểm"
                  aria-label="Địa điểm"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
              </label>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                Tìm kiếm
              </button>
            </div>
          </form>

          {/* Bộ lọc nhanh */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <FilterSelect
              label="Ngành nghề"
              value={category}
              onChange={(value) => navigate({ category: value, page: 0 })}
              options={[
                { value: "", label: "Tất cả ngành nghề" },
                ...JOB_CATEGORIES.map((item) => ({ value: item, label: item })),
              ]}
            />
            <FilterSelect
              label="Mức lương"
              value={minSalary}
              onChange={(value) => navigate({ minSalary: value, page: 0 })}
              options={SALARY_OPTIONS}
            />
            <FilterSelect
              label="Loại công việc"
              value={jobType}
              onChange={(value) => navigate({ jobType: value, page: 0 })}
              options={[
                { value: "", label: "Tất cả hình thức" },
                ...Object.entries(JOB_TYPE_LABELS).map(([value, label]) => ({
                  value,
                  label,
                })),
              ]}
            />
            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-danger hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Xóa lọc
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="cl-container py-7">
        {/* Tiêu đề */}
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Tuyển dụng việc làm {heading}
        </h1>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={notifySearch}
            className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <Mail className="h-4 w-4" />
            Gửi thông báo cho tìm kiếm này
          </button>
          <p className="text-sm text-ink-soft">
            {isLoading ? (
              "Đang tìm việc làm phù hợp..."
            ) : (
              <>
                <strong className="text-base font-extrabold text-ink">
                  {totalElements.toLocaleString("vi-VN")}
                </strong>{" "}
                việc làm
              </>
            )}
          </p>
        </div>

        {activeFilters.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {activeFilters.map((chip) => (
              <button
                key={chip.key}
                onClick={() => navigate(chip.clear)}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-sky px-2.5 py-1 text-xs font-medium text-brand transition hover:bg-white"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {/* Sắp xếp */}
        <div className="mt-4 flex items-center justify-between border-y border-line py-2">
          <span className="text-sm text-muted">Sắp xếp</span>
          <div className="relative">
            <select
              value={sort}
              onChange={(event) =>
                navigate({ sort: event.target.value, page: 0 })
              }
              aria-label="Sắp xếp"
              className="appearance-none rounded-xl border border-line bg-white py-1.5 pl-3 pr-8 text-sm font-semibold text-ink-soft outline-none focus:border-brand"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          </div>
        </div>

        {/* Danh sách */}
        <div className="mt-4">
          {isLoading ? (
            <CardSkeletonGrid count={9} />
          ) : isError ? (
            <ErrorState
              message={getApiErrorMessage(
                error,
                "Không thể tải danh sách việc làm.",
              )}
              onRetry={() => refetch()}
            />
          ) : data?.content && data.content.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.content.map((job) => (
                  <JobCard key={job.id} job={job} variant="box" />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalElements={totalElements}
                pageSize={9}
                itemLabel="việc làm"
                onChange={(nextPage) => {
                  navigate({ page: nextPage });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={Briefcase}
              title="Chúng tôi không tìm thấy việc nào phù hợp với tìm kiếm của bạn."
              description="Hãy thử từ khóa khác, mở rộng địa điểm hoặc xóa bớt bộ lọc để xem nhiều việc làm hơn."
              action={
                <button
                  onClick={resetFilters}
                  className="cl-btn cl-btn-outline"
                >
                  Xem tất cả việc làm
                </button>
              }
            />
          )}
        </div>

        {/* Nhận việc làm mới */}
        <div
          id="job-alert"
          className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] md:flex-row"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">
                Nhận việc làm mới phù hợp ngay khi được đăng
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Đăng ký nhận thông báo việc làm theo tiêu chí tìm kiếm hiện tại
                của bạn.
              </p>
            </div>
          </div>
          <JobAlertForm
            keyword={keyword}
            location={location}
            category={category}
            compact
          />
        </div>

        {/* Nội dung SEO */}
        <div className="mt-8 border-t border-line pt-5 text-xs leading-6 text-muted">
          <h2 className="text-sm font-bold text-ink">
            Tìm việc làm nhanh và hiệu quả trên FindWork
          </h2>
          <p className="mt-1.5">
            FindWork tổng hợp tin tuyển dụng từ nhiều ngành nghề và khu vực trên
            toàn quốc, giúp bạn nhanh chóng tìm được công việc phù hợp với kỹ
            năng và mục tiêu nghề nghiệp. Bạn có thể lọc theo ngành nghề, mức
            lương, hình thức làm việc và địa điểm để thu hẹp kết quả.
          </p>
          <p className="mt-1.5">
            Mỗi tin tuyển dụng đều hiển thị rõ thông tin về doanh nghiệp, mức
            lương, địa điểm và thời gian cập nhật. Hãy lưu lại những tin bạn
            quan tâm để xem lại bất cứ lúc nào, hoặc bật thông báo việc làm để
            không bỏ lỡ cơ hội mới.
          </p>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="h-9 appearance-none rounded-xl border border-line bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-ink-soft outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
      >
        {options.map((option) => (
          <option key={`${label}-${option.value}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="cl-container py-8">
          <CardSkeletonGrid count={9} />
        </div>
      }
    >
      <JobsContent />
    </Suspense>
  );
}
