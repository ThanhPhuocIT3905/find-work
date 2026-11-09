"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { PageResponse } from "@/types/job";
import type { CandidateSearchResult } from "@/types/recruiter";
import { formatDate, initials } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  ArrowRight,
  Briefcase,
  FileText,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  UserSearch,
} from "lucide-react";

const PAGE_SIZE = 12;

export default function RecruiterCandidatesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skill, setSkill] = useState("");

  const candidatesQuery = useQuery<PageResponse<CandidateSearchResult>>({
    queryKey: ["recruiter-candidates", user?.id, keyword, skill, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (skill) params.append("skill", skill);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<CandidateSearchResult>>(
        `/recruiter/candidates?${params.toString()}`,
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const candidates = candidatesQuery.data?.content ?? [];
  const totalElements =
    candidatesQuery.data?.totalElements ??
    candidatesQuery.data?.page?.totalElements ??
    0;
  const totalPages =
    candidatesQuery.data?.totalPages ??
    candidatesQuery.data?.page?.totalPages ??
    0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setSkill(skillInput.trim());
    setPage(0);
  };

  const resetFilters = () => {
    setKeyword("");
    setSkill("");
    setKeywordInput("");
    setSkillInput("");
    setPage(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Tìm kiếm ứng viên
          </h2>
          <p className="mt-1 text-sm text-muted">
            Chủ động tìm nhân tài theo kỹ năng, vị trí và từ khóa hồ sơ.
          </p>
        </div>
        <Link
          href="/recruiter/tools/talent-search"
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3.5 py-2 text-xs font-semibold text-brand-strong transition hover:bg-sky"
        >
          <Sparkles className="h-3.5 w-3.5" /> Tìm bằng AI
        </Link>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Tên ứng viên, vị trí, giới thiệu..."
              aria-label="Từ khóa tìm ứng viên"
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
          <div className="relative lg:w-56">
            <Briefcase className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Kỹ năng, ví dụ: React"
              aria-label="Lọc theo kỹ năng"
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={submitSearch}
              className="rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              Tìm kiếm
            </button>
            {(keyword || skill) && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-muted transition hover:bg-sky"
              >
                Xóa lọc
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-[10.5px] text-muted">
          Chỉ hiển thị ứng viên đã công khai hồ sơ trên FindWork. Hãy tôn trọng
          quyền riêng tư và chỉ liên hệ cho mục đích tuyển dụng.
        </p>
      </div>

      {candidatesQuery.isLoading ? (
        <LoadingState message="Đang tìm ứng viên phù hợp..." />
      ) : candidatesQuery.isError ? (
        <ErrorState
          title="Không thể tải danh sách ứng viên"
          message={getApiErrorMessage(
            candidatesQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => candidatesQuery.refetch()}
        />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={UserSearch}
          title={
            keyword || skill
              ? "Không tìm thấy ứng viên phù hợp"
              : "Chưa có ứng viên công khai hồ sơ"
          }
          description={
            keyword || skill
              ? "Hãy thử từ khóa hoặc kỹ năng khác."
              : "Ứng viên cập nhật hồ sơ và kỹ năng sẽ xuất hiện tại đây."
          }
          action={
            keyword || skill ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-line"
              >
                Xóa bộ lọc
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-muted">
            Tìm thấy{" "}
            <span className="font-semibold text-ink-soft">{totalElements}</span>{" "}
            ứng viên.
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {candidates.map((candidate) => (
              <article
                key={candidate.userId}
                className="flex flex-col rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-brand/30 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky text-sm font-bold text-brand">
                    {candidate.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={candidate.avatarUrl}
                        alt={candidate.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials(candidate.fullName)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-ink">
                      {candidate.fullName}
                    </h3>
                    <p className="truncate text-xs font-semibold text-brand">
                      {candidate.title || "Chưa cập nhật vị trí mong muốn"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                      <MapPin className="h-3 w-3" />
                      {candidate.updatedAt
                        ? `Cập nhật ${formatDate(candidate.updatedAt)}`
                        : "Hồ sơ FindWork"}
                    </p>
                  </div>
                  {candidate.hasCv && (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                      Có CV
                    </span>
                  )}
                </div>

                {candidate.bio && (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-soft">
                    {candidate.bio}
                  </p>
                )}

                {candidate.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {candidate.skills.slice(0, 6).map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-ink-soft ring-1 ring-line"
                      >
                        {item}
                      </span>
                    ))}
                    {candidate.skills.length > 6 && (
                      <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted ring-1 ring-line">
                        +{candidate.skills.length - 6}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 space-y-1 border-t border-line pt-3 text-[11px] text-muted">
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3 w-3 shrink-0" />
                    {candidate.email}
                  </p>
                  {candidate.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3 shrink-0" />
                      {candidate.phone}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 pt-3">
                  {candidate.resumeUrl ? (
                    <a
                      href={candidate.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-brand-strong"
                    >
                      <FileText className="h-3.5 w-3.5" /> Xem CV
                    </a>
                  ) : (
                    <span className="flex-1 rounded-xl bg-canvas px-3 py-2 text-center text-[11px] font-semibold text-muted">
                      Chưa có CV
                    </span>
                  )}
                  <a
                    href={`mailto:${candidate.email}?subject=Co%20hoi%20viec%20lam%20tai%20FindWork`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-[11px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
                  >
                    Liên hệ <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            itemLabel="ứng viên"
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}
    </div>
  );
}
