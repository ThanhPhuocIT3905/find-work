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
  ShieldCheck,
  ShieldAlert,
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
      {/* Header */}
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
          {keyword && (
            <button
              type="button"
              onClick={() => {
                setKeyword("");
                setKeywordInput("");
                setPage(0);
              }}
              className="rounded-lg bg-sky px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-line"
            >
              Xóa
            </button>
          )}
        </div>
      </div>

      {/* Content */}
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
          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-canvas text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Công ty</th>
                    <th className="hidden px-5 py-3 font-semibold md:table-cell">
                      Địa điểm
                    </th>
                    <th className="hidden px-5 py-3 font-semibold lg:table-cell">
                      Website
                    </th>
                    <th className="hidden px-5 py-3 font-semibold xl:table-cell">
                      Ngày đăng ký
                    </th>
                    <th className="px-5 py-3 font-semibold">Xác minh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {companies.map((company) => (
                    <tr
                      key={company.id}
                      className="transition-colors hover:bg-sky"
                    >
                      {/* Company name + logo */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {company.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={company.logoUrl}
                              alt={company.name}
                              className="h-10 w-10 shrink-0 rounded-lg border border-line object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-xs font-bold text-brand">
                              {initials(company.name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {company.name}
                            </p>
                            {company.description && (
                              <p className="line-clamp-1 text-xs text-muted">
                                {company.description}
                              </p>
                            )}
                            {/* Mobile: location */}
                            {company.location && (
                              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted md:hidden">
                                <MapPin className="h-3 w-3" />
                                {company.location}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="hidden px-5 py-4 md:table-cell">
                        <span className="flex items-center gap-1 text-xs text-muted">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {company.location || "Chưa cập nhật"}
                        </span>
                      </td>

                      {/* Website */}
                      <td className="hidden px-5 py-4 lg:table-cell">
                        {company.website ? (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-[200px] items-center gap-1 truncate text-xs font-medium text-brand hover:underline"
                          >
                            <Globe className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{company.website}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>

                      {/* Created at */}
                      <td className="hidden px-5 py-4 text-xs text-muted xl:table-cell">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {formatDate(company.createdAt)}
                        </span>
                      </td>

                      {/* Verification status */}
                      <td className="px-5 py-4">
                        {company.verified ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Đã xác minh
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-semibold text-muted">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Chưa xác minh
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
