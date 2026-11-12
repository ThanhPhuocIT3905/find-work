"use client";

import { Suspense, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { Company, PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { companyPath } from "@/lib/urls";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { CardSkeletonGrid } from "@/components/ui/loading-state";
import {
  Briefcase,
  Building2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

const PAGE_SIZE = 12;

function CompaniesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const keyword = searchParams.get("keyword") || "";
  const page = Math.max(0, Number(searchParams.get("page")) || 0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError, error, refetch } = useQuery<
    PageResponse<Company>
  >({
    queryKey: ["public-companies", keyword, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      params.append("sort", "name,asc");
      const res = await api.get<PageResponse<Company>>(
        `/public/companies?${params.toString()}`,
      );
      return res.data;
    },
  });

  const companies = data?.content ?? [];
  const totalElements = data?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? 0;

  const submitSearch = () => {
    const params = new URLSearchParams();
    const value = searchInputRef.current?.value.trim() ?? "";
    if (value) params.append("keyword", value);
    router.push(
      `/companies${params.toString() ? `?${params.toString()}` : ""}`,
    );
  };

  const clearSearch = () => {
    if (searchInputRef.current) searchInputRef.current.value = "";
    router.push("/companies");
  };

  return (
    <div className="bg-canvas">
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-sky blur-3xl"
        />
        <div className="cl-container relative py-9">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
            <Building2 className="h-3.5 w-3.5" />
            Danh bạ doanh nghiệp
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Nhà tuyển dụng hàng đầu
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Khám phá doanh nghiệp, văn hóa làm việc và các vị trí đang mở. Tìm
            nơi làm việc phù hợp với định hướng nghề nghiệp của bạn.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="mt-6 flex max-w-2xl gap-2 rounded-2xl border border-line bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.05)]"
          >
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 px-2">
              <Search className="h-5 w-5 shrink-0 text-brand" />
              <input
                key={keyword}
                ref={searchInputRef}
                type="text"
                defaultValue={keyword}
                placeholder="Tìm theo tên công ty hoặc địa điểm..."
                aria-label="Tìm công ty"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </label>
            <button
              type="submit"
              className="h-11 shrink-0 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
            >
              Tìm công ty
            </button>
          </form>
        </div>
      </section>

      <section className="cl-container py-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p className="text-sm text-ink-soft">
            {isLoading ? (
              "Đang tải danh sách công ty..."
            ) : (
              <>
                <strong className="font-bold text-ink">
                  {totalElements.toLocaleString("vi-VN")}
                </strong>{" "}
                công ty
                {keyword && (
                  <>
                    {" "}
                    cho từ khóa{" "}
                    <span className="font-semibold text-brand">
                      “{keyword}”
                    </span>
                  </>
                )}
              </>
            )}
          </p>
          {keyword && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Xóa tìm kiếm
            </button>
          )}
        </div>

        <div className="mt-4">
          {isLoading ? (
            <CardSkeletonGrid count={6} />
          ) : isError ? (
            <ErrorState
              message={getApiErrorMessage(
                error,
                "Không thể tải danh sách công ty.",
              )}
              onRetry={() => refetch()}
            />
          ) : companies.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="Không tìm thấy công ty phù hợp"
              description="Chưa có doanh nghiệp nào khớp với từ khóa tìm kiếm. Hãy thử tên công ty hoặc địa điểm khác."
              action={
                <button
                  type="button"
                  onClick={clearSearch}
                  className="cl-btn cl-btn-outline"
                >
                  Xem tất cả công ty
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {companies.map((company) => (
                  <CompanyCard key={company.id} company={company} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalElements={totalElements}
                pageSize={PAGE_SIZE}
                itemLabel="công ty"
                onChange={(next) => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (next > 0) params.set("page", String(next));
                  else params.delete("page");
                  router.push(
                    `/companies${params.toString() ? `?${params.toString()}` : ""}`,
                  );
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function CompanyCard({ company }: { company: Company }) {
  return (
    <Link
      href={companyPath(company)}
      className="cl-card cl-card-hover group flex flex-col overflow-hidden"
    >
      <div className="relative flex h-24 items-center justify-center overflow-hidden bg-gradient-to-r from-brand/10 via-sky to-brand-soft">
        {company.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={company.bannerUrl}
            alt={company.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-3xl font-bold text-brand/20">
            {initials(company.name)}
          </span>
        )}
        {company.verified && (
          <span className="absolute right-3 top-2.5 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/95 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm">
            <ShieldCheck className="h-3 w-3" />
            Đã xác minh
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4">
        <div className="-mt-7 flex items-end gap-2.5">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-white p-1.5 shadow-sm">
            {company.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            ) : (
              <span className="text-base font-bold text-brand">
                {initials(company.name)}
              </span>
            )}
          </span>
          <div className="min-w-0 pb-0.5">
            <h2 className="line-clamp-2 text-sm font-bold leading-5 text-ink transition group-hover:text-brand">
              {company.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">
                {company.location || "Toàn quốc"}
              </span>
            </p>
          </div>
        </div>

        {(company.industry || company.companySize) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {company.industry && (
              <span className="inline-flex max-w-full items-center gap-1 truncate rounded-md bg-sky px-2 py-0.5 text-[11px] font-medium text-brand-strong">
                <Building2 className="h-3 w-3 shrink-0" />
                <span className="truncate">{company.industry}</span>
              </span>
            )}
            {company.companySize && (
              <span className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                <Users className="h-3 w-3 shrink-0 text-muted" />
                {company.companySize}
              </span>
            )}
          </div>
        )}

        <p className="mt-2.5 line-clamp-3 flex-1 text-xs leading-5 text-muted">
          {company.topJobTitles && company.topJobTitles.length > 0 ? (
            <>
              <span className="font-semibold text-ink-soft">Đang tuyển: </span>
              {company.topJobTitles.join(", ")}
            </>
          ) : (
            company.description || "Doanh nghiệp chưa cập nhật mô tả chi tiết."
          )}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-brand">
            <Briefcase className="h-3.5 w-3.5" />
            {company.activeJobCount ?? 0} việc làm
          </span>
          <span className="font-semibold text-ink-soft transition group-hover:text-brand">
            Xem công ty →
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <div className="cl-container py-8">
          <CardSkeletonGrid count={6} />
        </div>
      }
    >
      <CompaniesContent />
    </Suspense>
  );
}
