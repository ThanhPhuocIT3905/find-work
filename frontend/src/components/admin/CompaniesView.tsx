"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Company, PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, initials } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Building2,
  MapPin,
  Globe,
  Calendar,
  ExternalLink,
  Search,
} from "lucide-react";

const PAGE_SIZE = 10;

export function CompaniesView() {
  const { user } = useAuth();

  const [page, setPage] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  const companiesQuery = useQuery<PageResponse<Company>>({
    queryKey: ["admin-companies", keyword, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<Company>>(
        `/admin/companies?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const companies = companiesQuery.data?.content ?? [];
  const totalElements = companiesQuery.data?.totalElements ?? 0;
  const totalPages = companiesQuery.data?.totalPages ?? 0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Building2 className="h-5 w-5 text-brand" />
            Quản lý công ty
          </h2>
          <p className="mt-1 text-sm text-muted">
            {companiesQuery.isLoading ? (
              "Đang tải danh sách doanh nghiệp..."
            ) : (
              <>
                Tổng cộng{" "}
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                doanh nghiệp khớp bộ lọc.
              </>
            )}
          </p>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Tìm theo tên công ty..."
              aria-label="Tìm công ty"
              className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
            />
          </div>
          <button
            type="button"
            onClick={submitSearch}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
          >
            Tìm
          </button>
        </div>
      </div>

      {companiesQuery.isLoading ? (
        <LoadingState message="Đang tải danh sách công ty..." />
      ) : companiesQuery.isError ? (
        <ErrorState
          title="Không tải được danh sách công ty"
          message={getApiErrorMessage(
            companiesQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => companiesQuery.refetch()}
        />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Chưa có công ty nào"
          description="Hồ sơ doanh nghiệp sẽ xuất hiện tại đây sau khi nhà tuyển dụng tạo."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {companies.map((company) => (
              <article
                key={company.id}
                className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition hover:border-brand/40"
              >
                <div className="flex items-start gap-4">
                  {company.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sky text-sm font-bold text-brand">
                      {initials(company.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-ink">
                      {company.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-muted" />
                        {company.location || "Chưa cập nhật"}
                      </span>
                      {company.createdAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-muted" />
                          {formatDate(company.createdAt)}
                        </span>
                      )}
                    </div>
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex max-w-full items-center gap-1 truncate text-xs font-medium text-brand hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{company.website}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>

                {company.description && (
                  <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-ink-soft">
                    {company.description}
                  </p>
                )}
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            itemLabel="công ty"
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
