"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/axios";
import type { CategoryStat, Job, JobType, PageResponse } from "@/types/job";
import { JobResultItem } from "@/components/jobs/JobResultItem";
import { JobAlertForm } from "@/components/jobs/JobAlertForm";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { getApiErrorMessage } from "@/lib/api-error";
import { getJobTypeLabel, JOB_TYPE_LABELS } from "@/lib/format";
import {
  JOB_CATEGORIES,
  translateCategory,
  translateLocation,
} from "@/lib/job-categories";
import {
  ArrowRight,
  BellRing,
  Briefcase,
  Building2,
  ChevronDown,
  Heart,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

const PAGE_SIZE = 10;

const CITIES = [
  "Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
];

const POPULAR_CATEGORIES = [
  "IT - Phần mềm",
  "Kinh doanh / Bán hàng",
  "Marketing / Truyền thông",
  "Kế toán / Tài chính",
];

type FilterKey = "location" | "category" | "minSalary" | "jobType";
type Filters = Record<FilterKey, string>;

const EMPTY_FILTERS: Filters = {
  location: "",
  category: "",
  minSalary: "",
  jobType: "",
};

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details open className="group border-b border-line py-1 last:border-b-0">
      <summary className="flex list-none cursor-pointer items-center justify-between rounded-lg py-2.5 text-[13px] font-bold text-ink transition hover:text-brand [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-2">{children}</div>
    </details>
  );
}

function FilterOption({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-pressed={active}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition ${
        active
          ? "bg-sky font-semibold text-brand"
          : "text-ink-soft hover:bg-canvas hover:text-ink"
      }`}
    >
      <span
        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-brand" : "border-slate-300"
        }`}
      >
        {active && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof count === "number" && count > 0 && (
        <span className="text-[11px] font-normal text-muted">{count}</span>
      )}
    </button>
  );
}

function FiltersBody({
  value,
  onChange,
  counts,
}: {
  value: Filters;
  onChange: (patch: Partial<Filters>) => void;
  counts?: Map<string, number>;
}) {
  const t = useTranslations("jobsPage");
  const { locale } = useLanguage();
  const [showAllCategories, setShowAllCategories] = useState(false);

  const salaryOptions = [
    { value: "", label: t("salaryAll") },
    { value: "10000000", label: t("salaryFrom10") },
    { value: "20000000", label: t("salaryFrom20") },
    { value: "30000000", label: t("salaryFrom30") },
    { value: "50000000", label: t("salaryFrom50") },
  ];

  const selectedCategoryIndex = JOB_CATEGORIES.indexOf(value.category);
  const firstCategories = JOB_CATEGORIES.slice(0, 7);
  const visibleCategories = showAllCategories
    ? JOB_CATEGORIES
    : selectedCategoryIndex >= 7 && value.category
      ? [...firstCategories, value.category]
      : firstCategories;

  return (
    <div>
      <FilterSection title={t("locationFilter")}>
        <FilterOption
          active={!value.location}
          label={t("allLocations")}
          onClick={() => onChange({ location: "" })}
        />
        {CITIES.map((city) => (
          <FilterOption
            key={city}
            active={value.location === city}
            label={translateLocation(city, locale)}
            onClick={() => onChange({ location: city })}
          />
        ))}
      </FilterSection>

      <FilterSection title={t("categoryFilter")}>
        <FilterOption
          active={!value.category}
          label={t("allCategories")}
          onClick={() => onChange({ category: "" })}
        />
        {visibleCategories.map((category) => (
          <FilterOption
            key={category}
            active={value.category === category}
            label={translateCategory(category, locale)}
            count={counts?.get(category)}
            onClick={() => onChange({ category })}
          />
        ))}
        {JOB_CATEGORIES.length > 7 && (
          <button
            type="button"
            onClick={() => setShowAllCategories((current) => !current)}
            className="mt-1 inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-brand hover:underline"
          >
            {showAllCategories
              ? t("collapse")
              : t("showMoreCategories", { count: JOB_CATEGORIES.length - 7 })}
          </button>
        )}
      </FilterSection>

      <FilterSection title={t("salaryFilter")}>
        {salaryOptions.map((option) => (
          <FilterOption
            key={option.value || "all"}
            active={value.minSalary === option.value}
            label={option.label}
            onClick={() => onChange({ minSalary: option.value })}
          />
        ))}
      </FilterSection>

      <FilterSection title={t("jobTypeFilter")}>
        <FilterOption
          active={!value.jobType}
          label={t("allJobTypes")}
          onClick={() => onChange({ jobType: "" })}
        />
        {(Object.keys(JOB_TYPE_LABELS) as JobType[]).map((type) => (
          <FilterOption
            key={type}
            active={value.jobType === type}
            label={getJobTypeLabel(type, locale)}
            onClick={() => onChange({ jobType: type })}
          />
        ))}
      </FilterSection>
    </div>
  );
}

function JobListSkeleton() {
  return (
    <div className="space-y-2.5" aria-hidden>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-line bg-white p-4 sm:p-5"
        >
          <div className="flex gap-3 sm:gap-4">
            <div className="h-14 w-14 shrink-0 rounded-xl bg-sky sm:h-16 sm:w-16" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-sky" />
              <div className="h-3 w-1/2 rounded bg-sky" />
              <div className="h-3 w-2/3 rounded bg-sky" />
              <div className="flex gap-2 pt-1">
                <div className="h-5 w-20 rounded bg-sky" />
                <div className="h-5 w-16 rounded bg-sky" />
              </div>
            </div>
            <div className="hidden w-40 space-y-2 sm:block">
              <div className="ml-auto h-4 w-24 rounded bg-sky" />
              <div className="ml-auto h-8 w-28 rounded bg-sky" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations("jobsPage");
  const { locale } = useLanguage();
  const numLocale = locale === "en" ? "en-US" : "vi-VN";

  const keyword = searchParams.get("keyword")?.trim() ?? "";
  const location = searchParams.get("location") ?? "";
  const category = searchParams.get("category") ?? "";
  const jobType = searchParams.get("jobType") ?? "";
  const skill = searchParams.get("skill") ?? "";
  const minSalary = searchParams.get("minSalary") ?? "";
  const sort = searchParams.get("sort") || "createdAt,desc";
  const page = Math.max(0, Number(searchParams.get("page")) || 0);

  const keywordRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<Filters>(EMPTY_FILTERS);

  const sortOptions = [
    { value: "createdAt,desc", label: t("sortNewest") },
    { value: "salaryMax,desc", label: t("sortHighestSalary") },
    { value: "deadline,asc", label: t("sortDeadline") },
  ];

  const salaryOptions = useMemo(
    () => [
      { value: "", label: t("salaryAll") },
      { value: "10000000", label: t("salaryFrom10") },
      { value: "20000000", label: t("salaryFrom20") },
      { value: "30000000", label: t("salaryFrom30") },
      { value: "50000000", label: t("salaryFrom50") },
    ],
    [t],
  );

  const buildUrl = (
    overrides: Record<string, string | number | null | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([key, value]) => {
      if (
        value === null ||
        value === undefined ||
        value === "" ||
        (key === "page" && Number(value) === 0) ||
        (key === "sort" && value === "createdAt,desc")
      )
        params.delete(key);
      else params.set(key, String(value));
    });
    return `/jobs${params.toString() ? `?${params.toString()}` : ""}`;
  };

  const navigate = (overrides: Record<string, string | number | null>) => {
    router.push(buildUrl(overrides), { scroll: false });
    window.setTimeout(() => {
      document
        .getElementById("job-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const submitSearch = () => {
    navigate({
      keyword: keywordRef.current?.value.trim() ?? "",
      location: locationRef.current?.value.trim() ?? "",
      page: 0,
    });
  };

  const resetAll = () => {
    if (keywordRef.current) keywordRef.current.value = "";
    if (locationRef.current) locationRef.current.value = "";
    router.push("/jobs", { scroll: false });
    window.setTimeout(() => {
      document
        .getElementById("job-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "public-jobs",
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
      params.append("size", String(PAGE_SIZE));
      if (sort) params.append("sort", sort);
      const res = await api.get<PageResponse<Job>>(
        `/public/jobs?${params.toString()}`,
      );
      return res.data;
    },
  });

  const categoriesQuery = useQuery<CategoryStat[]>({
    queryKey: ["public-category-counts"],
    queryFn: async () => {
      const res = await api.get<CategoryStat[]>("/public/categories");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of categoriesQuery.data ?? []) {
      map.set(item.name, item.jobCount);
    }
    return map;
  }, [categoriesQuery.data]);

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
        label: t("chipKeyword", { value: keyword }),
        clear: { keyword: null, page: 0 },
      });
    if (location)
      chips.push({
        key: "location",
        label: t("chipLocation", { value: translateLocation(location, locale) }),
        clear: { location: null, page: 0 },
      });
    if (category)
      chips.push({
        key: "category",
        label: t("chipCategory", { value: translateCategory(category, locale) }),
        clear: { category: null, page: 0 },
      });
    if (jobType)
      chips.push({
        key: "jobType",
        label: t("chipJobType", {
          value: getJobTypeLabel(jobType as JobType, locale),
        }),
        clear: { jobType: null, page: 0 },
      });
    if (minSalary)
      chips.push({
        key: "minSalary",
        label: t("chipSalary", {
          value:
            salaryOptions.find((option) => option.value === minSalary)?.label ??
            minSalary,
        }),
        clear: { minSalary: null, page: 0 },
      });
    if (skill)
      chips.push({
        key: "skill",
        label: t("chipSkill", { value: skill }),
        clear: { skill: null, page: 0 },
      });

    return chips;
  }, [keyword, location, category, jobType, minSalary, skill, t, locale, salaryOptions]);

  const sidebarFilterCount = [location, category, minSalary, jobType].filter(
    Boolean,
  ).length;

  const scopeText = (() => {
    const defaultScope = t("scopeDefault");
    let scope = defaultScope;
    const translatedCat = category ? translateCategory(category, locale) : "";
    const translatedLoc = location ? translateLocation(location, locale) : "";

    if (keyword && category) {
      scope = t("scopeKeywordCategory", { keyword, category: translatedCat });
    } else if (keyword) {
      scope = t("scopeKeyword", { keyword });
    } else if (category) {
      scope = t("scopeCategory", { category: translatedCat });
    }
    if (location) {
      scope =
        scope === defaultScope
          ? t("scopeLocationOnly", { location: translatedLoc })
          : t("scopeWithLocation", { scope, location: translatedLoc });
    }
    return scope;
  })();

  const openMobileFilters = () => {
    setDraftFilters({ location, category, minSalary, jobType });
    setFiltersOpen(true);
  };

  const applyDraftFilters = () => {
    navigate({ ...draftFilters, page: 0 });
    setFiltersOpen(false);
  };

  useEffect(() => {
    if (!filtersOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filtersOpen]);

  const togglePopularCategory = (value: string) => {
    navigate({ category: category === value ? null : value, page: 0 });
  };

  return (
    <div className="bg-canvas">
      <section className="border-b border-line bg-white">
        <div className="cl-container py-7 sm:py-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                {t("eyebrow")}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[32px]">
                {t("title")}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
                {t("subtitle")}
              </p>
            </div>
            <Link
              href="/saved-jobs"
              className="hidden items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
              {t("savedJobs")}
            </Link>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="mt-5 grid gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_12px_35px_rgba(15,23,42,0.06)] md:grid-cols-[minmax(0,1fr)_250px_auto]"
          >
            <label className="flex h-12 min-w-0 items-center gap-2.5 rounded-xl px-3">
              <Search className="h-5 w-5 shrink-0 text-brand" />
              <input
                key={keyword}
                ref={keywordRef}
                type="search"
                defaultValue={keyword}
                placeholder={t("keywordPlaceholder")}
                aria-label={t("keywordPlaceholder")}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </label>

            <label className="flex h-12 min-w-0 items-center gap-2.5 border-t border-line px-3 md:border-l md:border-t-0">
              <MapPin className="h-5 w-5 shrink-0 text-ink-soft" />
              <input
                key={location}
                ref={locationRef}
                type="text"
                defaultValue={location}
                placeholder={t("locationPlaceholder")}
                aria-label={t("locationPlaceholder")}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </label>

            <button
              type="submit"
              className="h-12 rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
            >
              {t("searchBtn")}
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted">{t("popular")}</span>
            {POPULAR_CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => togglePopularCategory(item)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  category === item
                    ? "border-brand bg-sky text-brand"
                    : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
                }`}
              >
                {translateCategory(item, locale)}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                navigate({
                  jobType: jobType === "REMOTE" ? null : "REMOTE",
                  page: 0,
                })
              }
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                jobType === "REMOTE"
                  ? "border-brand bg-sky text-brand"
                  : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
              }`}
            >
              {t("remote")}
            </button>
          </div>
        </div>
      </section>

      <div className="cl-container py-6">
        <div className="grid gap-5 lg:grid-cols-[264px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-[74px] max-h-[calc(100vh-90px)] space-y-3 overflow-y-auto pb-2 pr-1">
              <div className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                    <SlidersHorizontal className="h-4 w-4 text-brand" />
                    {t("filters")}
                    {sidebarFilterCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">
                        {sidebarFilterCount}
                      </span>
                    )}
                  </h2>
                  {activeFilters.length > 0 && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className="text-[11px] font-semibold text-brand hover:underline"
                    >
                      {t("clearAll")}
                    </button>
                  )}
                </div>
                <div className="px-4 pb-3">
                  <FiltersBody
                    value={{ location, category, minSalary, jobType }}
                    onChange={(patch) => navigate({ ...patch, page: 0 })}
                    counts={categoryCounts}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Building2 className="h-4 w-4 text-brand" />
                  {t("hiringTitle")}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {t("hiringDesc")}
                </p>
                <Link
                  href="/recruiter/jobs/create"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  {t("postJobLink")} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <Link
                href="/saved-jobs"
                className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
              >
                <Heart className="h-4 w-4" />
                {t("savedJobs")}
                <ArrowRight className="ml-auto h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>

          <div id="job-results" className="min-w-0 scroll-mt-[74px]">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-ink sm:text-xl">
                  {isLoading ? (
                    t("searching")
                  ) : (
                    <>
                      {t("jobsCount", {
                        count: totalElements.toLocaleString(numLocale),
                      })}{" "}
                      <span className="font-normal text-ink-soft">
                        {scopeText}
                      </span>
                    </>
                  )}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {t("updatedHint")}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white p-2.5">
              <button
                type="button"
                onClick={openMobileFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t("filters")}
                {activeFilters.length > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">
                    {activeFilters.length}
                  </span>
                )}
              </button>

              <p className="hidden text-xs text-muted lg:block">
                {activeFilters.length > 0
                  ? t("activeFiltersCount", { count: activeFilters.length })
                  : t("filterHint")}
              </p>

              <label className="ml-auto flex items-center gap-2 text-xs text-muted">
                <span className="hidden sm:inline">{t("sortBy")}</span>
                <span className="relative">
                  <select
                    value={sort}
                    onChange={(event) =>
                      navigate({ sort: event.target.value, page: 0 })
                    }
                    aria-label={t("sortBy")}
                    className="appearance-none rounded-lg border border-line bg-white py-2 pl-3 pr-8 text-xs font-semibold text-ink-soft outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" />
                </span>
              </label>
            </div>

            {activeFilters.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activeFilters.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => navigate(chip.clear)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-sky px-2.5 py-1 text-xs font-medium text-brand transition hover:border-brand/40 hover:bg-white"
                  >
                    {chip.label}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 px-1 py-1 text-xs font-semibold text-ink-soft transition hover:text-danger"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t("clearAll")}
                </button>
              </div>
            )}

            <div className="mt-3">
              {isLoading ? (
                <JobListSkeleton />
              ) : isError ? (
                <ErrorState
                  message={getApiErrorMessage(error, t("loadError"))}
                  onRetry={() => refetch()}
                />
              ) : data?.content && data.content.length > 0 ? (
                <>
                  <div className="space-y-2.5">
                    {data.content.map((job) => (
                      <JobResultItem key={job.id} job={job} />
                    ))}
                  </div>
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    pageSize={PAGE_SIZE}
                    itemLabel={t("itemLabel")}
                    className="mt-5"
                    onChange={(nextPage) => navigate({ page: nextPage })}
                  />
                </>
              ) : (
                <EmptyState
                  icon={Briefcase}
                  title={t("emptyTitle")}
                  description={
                    keyword || location || category || jobType || minSalary
                      ? t("emptyFilteredDesc")
                      : t("emptyDefaultDesc")
                  }
                  action={
                    <button
                      type="button"
                      onClick={resetAll}
                      className="cl-btn cl-btn-outline"
                    >
                      {t("viewAllJobsBtn")}
                    </button>
                  }
                />
              )}
            </div>

            <section
              id="job-alert"
              className="mt-6 rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
                    <BellRing className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      {t("alertTitle")}
                    </h2>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {t("alertDesc")}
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
            </section>

            <section className="mt-6 border-t border-line pt-5 text-xs leading-6 text-muted">
              <h2 className="text-sm font-bold text-ink">
                {t("seoTitle")}
              </h2>
              <p className="mt-1.5">
                {t("seoDesc")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {JOB_CATEGORIES.slice(0, 6).map((item) => (
                  <Link
                    key={item}
                    href={`/jobs?category=${encodeURIComponent(item)}`}
                    className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-brand/40 hover:text-brand"
                  >
                    {t("jobsInCategory", {
                      category: translateCategory(item, locale),
                    })}
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div
          className="fixed inset-0 z-[1200] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filter-title"
        >
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[1px]"
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
              <h2
                id="mobile-filter-title"
                className="text-sm font-bold text-ink"
              >
                {t("mobileFilterTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={t("close")}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <FiltersBody
                value={draftFilters}
                onChange={(patch) =>
                  setDraftFilters((current) => ({ ...current, ...patch }))
                }
                counts={categoryCounts}
              />
            </div>

            <div className="flex shrink-0 gap-2 border-t border-line p-3">
              <button
                type="button"
                onClick={() => setDraftFilters({ ...EMPTY_FILTERS })}
                className="rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:bg-canvas"
              >
                {t("clearAll")}
              </button>
              <button
                type="button"
                onClick={applyDraftFilters}
                className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                {t("applyFilters")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-canvas">
          <div className="border-b border-line bg-white">
            <div className="cl-container py-8">
              <div className="h-8 w-72 max-w-full animate-pulse rounded bg-sky" />
              <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-sky" />
              <div className="mt-5 h-16 animate-pulse rounded-2xl border border-line bg-canvas" />
            </div>
          </div>
          <div className="cl-container py-6">
            <JobListSkeleton />
          </div>
        </div>
      }
    >
      <JobsContent />
    </Suspense>
  );
}