"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Job, JobStatus, PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  formatDate,
  formatSalary,
  JOB_STATUS_LABELS,
  JOB_TYPE_SHORT_LABELS,
} from "@/lib/format";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { jobPath } from "@/lib/urls";
import { LoadingState } from "@/components/ui/loading-state";
import { toast } from "sonner";
import {
  Briefcase,
  MapPin,
  Calendar,
  ExternalLink,
  Building2,
  Search,
  Users,
} from "lucide-react";

const STATUS_OPTIONS: JobStatus[] = ["DRAFT", "ACTIVE", "CLOSED", "EXPIRED"];
const PAGE_SIZE = 10;

const STATUS_TABS: { value: JobStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "ACTIVE", label: "Đang tuyển" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "CLOSED", label: "Đã đóng" },
  { value: "EXPIRED", label: "Hết hạn" },
];

export function JobsView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<JobStatus | "">("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["admin-jobs", keyword, status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (status) params.append("status", status);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<Job>>(
        `/admin/jobs?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      jobId,
      nextStatus,
    }: {
      jobId: string;
      nextStatus: JobStatus;
    }) => {
      const res = await api.patch<Job>(
        `/admin/jobs/${jobId}/status?status=${nextStatus}`,
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        `Đã chuyển "${updated.title}" sang trạng thái "${JOB_STATUS_LABELS[updated.status]}".`,
      );
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["public-stats"] });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể cập nhật trạng thái tin tuyển dụng.",
        ),
      );
    },
  });

  const jobs = jobsQuery.data?.content ?? [];
  const totalElements = jobsQuery.data?.totalElements ?? 0;
  const totalPages = jobsQuery.data?.totalPages ?? 0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Briefcase className="h-5 w-5 text-brand" />
            Quản lý tin tuyển dụng
          </h2>
          <p className="mt-1 text-sm text-muted">
            {jobsQuery.isLoading ? (
              "Đang tải danh sách tin tuyển dụng..."
            ) : (
              <>
                Tổng cộng{" "}
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                tin khớp bộ lọc. Thay đổi trạng thái để ẩn hoặc đóng các tin vi
                phạm.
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
              placeholder="Tìm theo tiêu đề, công ty..."
              aria-label="Tìm tin tuyển dụng"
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

      <div className="flex flex-wrap gap-1.5 border-b border-line pb-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(0);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              status === tab.value
                ? "bg-brand text-white "
                : "text-ink-soft hover:bg-sky"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {jobsQuery.isLoading ? (
        <LoadingState message="Đang tải danh sách tin tuyển dụng..." />
      ) : jobsQuery.isError ? (
        <ErrorState
          title="Không tải được danh sách tin tuyển dụng"
          message={getApiErrorMessage(jobsQuery.error, "Vui lòng thử lại sau.")}
          onRetry={() => jobsQuery.refetch()}
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Không có tin tuyển dụng phù hợp"
          description="Thử xóa bộ lọc hoặc dùng từ khóa tìm kiếm khác."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition hover:border-brand/40"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={jobPath(job)}
                      className="inline-flex items-center gap-1.5 text-base font-bold text-ink transition hover:text-brand sm:text-lg"
                    >
                      <span className="line-clamp-1">{job.title}</span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-muted" />
                    </Link>
                    <JobStatusBadge status={job.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-ink-soft">
                      <Building2 className="h-3.5 w-3.5 text-muted" />
                      {job.company?.name || "Không rõ công ty"}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-muted" />
                      {job.location || "Toàn quốc"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-muted" />
                      {JOB_TYPE_SHORT_LABELS[job.jobType] ?? job.jobType}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {formatSalary(job)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-muted" />
                      {formatDate(job.createdAt)}
                    </span>
                    {typeof job.applicationCount === "number" && (
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-muted" />
                        {job.applicationCount} ứng viên
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-medium text-muted">
                    Trạng thái:
                  </span>
                  <select
                    value={job.status}
                    onChange={(event) =>
                      updateStatusMutation.mutate({
                        jobId: job.id,
                        nextStatus: event.target.value as JobStatus,
                      })
                    }
                    disabled={updateStatusMutation.isPending}
                    aria-label={`Trạng thái tin ${job.title}`}
                    className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft focus:ring-2 focus:ring-brand/50 focus:outline-none disabled:opacity-50"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {JOB_STATUS_LABELS[option]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </article>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            itemLabel="tin"
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
