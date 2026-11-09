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
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { jobPath } from "@/lib/urls";
import { toast } from "sonner";
import {
  ShieldCheck,
  MapPin,
  Calendar,
  ExternalLink,
  Building2,
  Search,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Briefcase,
  Eye,
} from "lucide-react";

type FilterStatus = JobStatus | "";

const STATUS_TABS: { value: FilterStatus; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "DRAFT", label: "Chờ duyệt" },
  { value: "ACTIVE", label: "Đang tuyển" },
  { value: "CLOSED", label: "Đã đóng" },
  { value: "EXPIRED", label: "Hết hạn" },
];

const PAGE_SIZE = 10;

type PendingAction = { job: Job; action: "approve" | "reject" };

export function ModerationView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<FilterStatus>("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["admin-moderation-jobs", keyword, status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (status) params.append("status", status);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<Job>>(`/admin/jobs?${params.toString()}`);
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ jobId, nextStatus }: { jobId: string; nextStatus: JobStatus }) => {
      const res = await api.patch<Job>(`/admin/jobs/${jobId}/status?status=${nextStatus}`);
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(`Đã chuyển "${updated.title}" sang "${JOB_STATUS_LABELS[updated.status]}".`);
      setPendingAction(null);
      setRejectReason("");
      queryClient.invalidateQueries({ queryKey: ["admin-moderation-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["public-stats"] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể cập nhật trạng thái tin."));
    },
  });

  const jobs = jobsQuery.data?.content ?? [];
  const totalElements = jobsQuery.data?.totalElements ?? 0;
  const totalPages = jobsQuery.data?.totalPages ?? 0;

  const submitSearch = () => { setKeyword(keywordInput.trim()); setPage(0); };

  const confirmAction = () => {
    if (!pendingAction) return;
    updateStatusMutation.mutate({
      jobId: pendingAction.job.id,
      nextStatus: pendingAction.action === "approve" ? "ACTIVE" : "CLOSED",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">Kiểm duyệt nội dung</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {jobsQuery.isLoading ? "Đang tải..." : (
              <><span className="font-semibold text-ink">{totalElements}</span> tin khớp bộ lọc</>
            )}
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitSearch()}
              placeholder="Tìm theo tiêu đề, công ty..."
              aria-label="Tìm tin tuyển dụng"
              className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
            />
          </div>
          <button
            type="button"
            onClick={submitSearch}
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
          >
            Tìm
          </button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => { setStatus(tab.value); setPage(0); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              status === tab.value
                ? "bg-brand text-white shadow-sm"
                : "text-ink-soft hover:bg-canvas hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {jobsQuery.isLoading ? (
        <LoadingState message="Đang tải danh sách tin..." />
      ) : jobsQuery.isError ? (
        <ErrorState
          title="Không tải được danh sách tin"
          message={getApiErrorMessage(jobsQuery.error, "Vui lòng thử lại sau.")}
          onRetry={() => jobsQuery.refetch()}
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Không có tin nào"
          description="Thử chọn bộ lọc khác hoặc dùng từ khóa tìm kiếm."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-brand/20"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                {/* Info */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={jobPath(job)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-ink transition hover:text-brand"
                    >
                      <span className="line-clamp-1">{job.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" />
                    </Link>
                    <JobStatusBadge status={job.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-ink-soft">
                      <Building2 className="h-3.5 w-3.5" />
                      {job.company?.name || "Không rõ công ty"}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location || "Toàn quốc"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" />
                      {JOB_TYPE_SHORT_LABELS[job.jobType] ?? job.jobType}
                    </span>
                    <span className="font-semibold text-success">{formatSalary(job)}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(job.createdAt)}
                    </span>
                    {typeof job.applicationCount === "number" && (
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {job.applicationCount} ứng viên
                      </span>
                    )}
                  </div>

                  {job.description && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-ink-soft">
                      {job.description}
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
                  <Link
                    href={jobPath(job)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Xem tin
                  </Link>

                  {job.status !== "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => setPendingAction({ job, action: "approve" })}
                      disabled={updateStatusMutation.isPending}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Duyệt tin
                    </button>
                  )}

                  {job.status !== "CLOSED" && (
                    <button
                      type="button"
                      onClick={() => { setPendingAction({ job, action: "reject" }); setRejectReason(""); }}
                      disabled={updateStatusMutation.isPending}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-danger disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Từ chối
                    </button>
                  )}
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

      {/* Confirm modal */}
      <Modal
        open={!!pendingAction}
        onClose={() => !updateStatusMutation.isPending && setPendingAction(null)}
        title={pendingAction?.action === "approve" ? "Duyệt tin tuyển dụng?" : "Từ chối tin tuyển dụng?"}
        description={pendingAction?.job.title}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              disabled={updateStatusMutation.isPending}
              className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-canvas disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={confirmAction}
              disabled={updateStatusMutation.isPending || (pendingAction?.action === "reject" && !rejectReason.trim())}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${
                pendingAction?.action === "approve"
                  ? "bg-brand hover:bg-brand-strong"
                  : "bg-danger hover:bg-red-700"
              }`}
            >
              {updateStatusMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {pendingAction?.action === "approve" ? "Duyệt tin" : "Từ chối"}
            </button>
          </>
        }
      >
        {pendingAction && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {pendingAction.action === "approve"
                  ? <>Tin <strong>&quot;{pendingAction.job.title}&quot;</strong> sẽ được đăng công khai.</>
                  : <>Tin <strong>&quot;{pendingAction.job.title}&quot;</strong> sẽ bị đóng và ẩn khỏi tìm kiếm.</>
                }
              </p>
            </div>
            {pendingAction.action === "reject" && (
              <div>
                <label className="cl-label">
                  Lý do từ chối <span className="text-danger">*</span>
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Nhập lý do từ chối..."
                  rows={3}
                  className="cl-input resize-none"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
