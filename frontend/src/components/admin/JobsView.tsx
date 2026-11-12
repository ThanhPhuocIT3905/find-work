"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Job, JobStatus, JobType, PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  formatDate,
  formatSalary,
  initials,
  JOB_STATUS_LABELS,
  JOB_TYPE_LABELS,
  JOB_TYPE_SHORT_LABELS,
} from "@/lib/format";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { companyPath, jobPath } from "@/lib/urls";
import { LoadingState } from "@/components/ui/loading-state";
import { toast } from "sonner";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FolderKanban,
  Link2,
  Loader2,
  MapPin,
  Search,
  Users,
  XCircle,
} from "lucide-react";

const STATUS_OPTIONS: JobStatus[] = ["DRAFT", "ACTIVE", "CLOSED", "EXPIRED"];
const PAGE_SIZE = 10;

const STATUS_TABS: { value: JobStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "ACTIVE", label: "Đang tuyển" },
  { value: "DRAFT", label: "Bản nháp / Chờ duyệt" },
  { value: "CLOSED", label: "Đã đóng" },
  { value: "EXPIRED", label: "Hết hạn" },
];

const JOB_TYPE_OPTIONS: { value: JobType | ""; label: string }[] = [
  { value: "", label: "Tất cả hình thức" },
  { value: "FULL_TIME", label: "Toàn thời gian" },
  { value: "PART_TIME", label: "Bán thời gian" },
  { value: "REMOTE", label: "Làm việc từ xa" },
  { value: "HYBRID", label: "Linh hoạt (Hybrid)" },
  { value: "INTERNSHIP", label: "Thực tập" },
];

function parseInitialStatus(raw: string | null): JobStatus | "" {
  if (
    raw === "DRAFT" ||
    raw === "ACTIVE" ||
    raw === "CLOSED" ||
    raw === "EXPIRED"
  ) {
    return raw;
  }
  return "";
}

export function JobsView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const urlStatus = parseInitialStatus(searchParams.get("status"));
  const urlKeyword = searchParams.get("keyword")?.trim() ?? "";

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<JobStatus | "">(urlStatus);
  const [jobType, setJobType] = useState<JobType | "">("");
  const [keywordInput, setKeywordInput] = useState(urlKeyword);
  const [keyword, setKeyword] = useState(urlKeyword);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [sourceUrlInput, setSourceUrlInput] = useState("");

  // Đồng bộ khi điều hướng từ Dashboard sang /admin/jobs?status=DRAFT.
  // Cập nhật ngay trong render theo cách React khuyến nghị cho derived state.
  const urlKey = `${urlStatus}|${urlKeyword}`;
  const [syncedUrlKey, setSyncedUrlKey] = useState(urlKey);
  if (syncedUrlKey !== urlKey) {
    setSyncedUrlKey(urlKey);
    setStatus(urlStatus);
    setKeyword(urlKeyword);
    setKeywordInput(urlKeyword);
    setPage(0);
  }

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["admin-jobs", keyword, status, jobType, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (status) params.append("status", status);
      if (jobType) params.append("jobType", jobType);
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
      if (previewJob && previewJob.id === updated.id) {
        setPreviewJob(updated);
      }
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-moderation-jobs"] });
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

  const updateSourceUrlMutation = useMutation({
    mutationFn: async ({
      jobId,
      sourceUrl,
    }: {
      jobId: string;
      sourceUrl: string | null;
    }) => {
      const res = await api.patch<Job>(`/admin/jobs/${jobId}/source-url`, {
        sourceUrl,
      });
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        updated.sourceUrl
          ? "Đã lưu link tin gốc. Nút ứng tuyển sẽ mở đúng tin gốc."
          : "Đã xóa link tin gốc.",
      );
      setPreviewJob(updated);
      setSourceUrlInput(updated.sourceUrl ?? "");
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-moderation-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["public-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["job-detail", updated.id] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể lưu link tin gốc."));
    },
  });

  const openJobPreview = (job: Job) => {
    setPreviewJob(job);
    setSourceUrlInput(job.sourceUrl ?? "");
  };

  const jobs = jobsQuery.data?.content ?? [];
  const totalElements = jobsQuery.data?.totalElements ?? 0;
  const totalPages = jobsQuery.data?.totalPages ?? 0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const resetFilters = () => {
    setKeyword("");
    setKeywordInput("");
    setStatus("");
    setJobType("");
    setPage(0);
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">Quản lý tin tuyển dụng</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {jobsQuery.isLoading ? (
              "Đang tải danh sách tin tuyển dụng..."
            ) : (
              <>
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                tin tuyển dụng khớp bộ lọc
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && submitSearch()}
                placeholder="Tìm tiêu đề, công ty, địa điểm..."
                aria-label="Tìm tin tuyển dụng"
                className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>
            <button
              type="button"
              onClick={submitSearch}
              className="shrink-0 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              Tìm
            </button>
          </div>

          <Link
            href="/admin/jobs/import"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand/25 bg-sky px-3.5 py-2 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            <Link2 className="h-4 w-4" />
            Nhập tin từ URL
          </Link>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter tabs */}
          <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setStatus(tab.value);
                  setPage(0);
                }}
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

          {/* JobType select */}
          <select
            value={jobType}
            onChange={(event) => {
              setJobType(event.target.value as JobType | "");
              setPage(0);
            }}
            aria-label="Lọc theo hình thức làm việc"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink-soft focus:border-brand focus:outline-none"
          >
            {JOB_TYPE_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {(keyword || status || jobType) && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Content */}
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
          description="Thử xóa bộ lọc, đổi từ khóa tìm kiếm hoặc nhập tin mới từ URL."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-brand/25 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Left: Company Logo + Job Info */}
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {job.company?.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={job.company.logoUrl}
                      alt={job.company.name}
                      className="h-11 w-11 shrink-0 rounded-xl border border-line bg-white object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky text-xs font-bold text-brand">
                      {initials(job.company?.name || job.title)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1.5">
                    {/* Title + Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={jobPath(job)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex max-w-full items-center gap-1 text-sm font-bold text-ink transition hover:text-brand sm:text-[15px]"
                      >
                        <span className="line-clamp-1">{job.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:text-brand" />
                      </Link>
                      <JobStatusBadge status={job.status} />
                      {job.canApplyInternally === false && !job.sourceUrl && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                          <Link2 className="h-3 w-3" />
                          Thiếu link ứng tuyển
                        </span>
                      )}
                      {job.category && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                          <FolderKanban className="h-3 w-3 text-muted" />
                          {job.category}
                        </span>
                      )}
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted">
                      {job.company ? (
                        <Link
                          href={companyPath(job.company)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-ink-soft transition hover:text-brand"
                        >
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-muted" />
                          <span className="truncate max-w-[220px]">
                            {job.company.name}
                          </span>
                          {job.company.verified && (
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand" />
                          )}
                        </Link>
                      ) : (
                        <span className="flex items-center gap-1 font-medium text-ink-soft">
                          <Building2 className="h-3.5 w-3.5 text-muted" />
                          Không rõ công ty
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
                        {job.location || "Toàn quốc"}
                      </span>

                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 shrink-0 text-muted" />
                        {JOB_TYPE_SHORT_LABELS[job.jobType] ?? job.jobType}
                      </span>

                      <span className="font-semibold text-success">
                        {formatSalary(job)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-muted" />
                        Đăng {formatDate(job.createdAt)}
                      </span>

                      {job.deadline && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-muted" />
                          Hạn {formatDate(job.deadline)}
                        </span>
                      )}

                      {typeof job.applicationCount === "number" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 text-[11px] font-semibold text-brand">
                          <Users className="h-3 w-3" />
                          {job.applicationCount} ứng viên
                        </span>
                      )}
                    </div>

                    {/* Skills preview */}
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {job.skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-soft"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 5 && (
                          <span className="text-[11px] font-medium text-muted">
                            +{job.skills.length - 5} kỹ năng
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions + Status Select */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 lg:shrink-0 lg:justify-end lg:border-0 lg:pt-0">
                  <div className="flex items-center gap-2">
                    {job.canApplyInternally === false && (
                      <button
                        type="button"
                        onClick={() => openJobPreview(job)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          job.sourceUrl
                            ? "border-line bg-white text-ink-soft hover:bg-canvas hover:text-ink"
                            : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {job.sourceUrl ? "Sửa link" : "Bổ sung link"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openJobPreview(job)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-canvas hover:text-ink"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Chi tiết
                    </button>

                    {job.status === "DRAFT" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateStatusMutation.mutate({
                            jobId: job.id,
                            nextStatus: "ACTIVE",
                          })
                        }
                        disabled={updateStatusMutation.isPending}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Duyệt ngay
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-muted">
                      Trạng thái:
                    </span>
                    <select
                      value={job.status}
                      onChange={(event) => {
                        const next = event.target.value as JobStatus;
                        if (next !== job.status) {
                          updateStatusMutation.mutate({
                            jobId: job.id,
                            nextStatus: next,
                          });
                        }
                      }}
                      disabled={updateStatusMutation.isPending}
                      aria-label={`Trạng thái tin ${job.title}`}
                      className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft focus:ring-2 focus:ring-brand/50 focus:outline-none disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {JOB_STATUS_LABELS[option]}
                        </option>
                      ))}
                    </select>
                  </div>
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

      {/* Modal xem nhanh chi tiết tin tuyển dụng */}
      <Modal
        open={!!previewJob}
        onClose={() => setPreviewJob(null)}
        title={previewJob?.title || "Chi tiết tin tuyển dụng"}
        description={previewJob?.company?.name}
        size="lg"
        footer={
          previewJob ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={jobPath(previewJob)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-canvas hover:text-ink"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Mở trang công khai
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                {previewJob.status !== "ACTIVE" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStatusMutation.mutate({
                        jobId: previewJob.id,
                        nextStatus: "ACTIVE",
                      })
                    }
                    disabled={updateStatusMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {updateStatusMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Chuyển sang Đang tuyển
                  </button>
                )}

                {previewJob.status !== "CLOSED" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStatusMutation.mutate({
                        jobId: previewJob.id,
                        nextStatus: "CLOSED",
                      })
                    }
                    disabled={updateStatusMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-danger transition hover:bg-rose-100 disabled:opacity-60"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Đóng tin
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewJob(null)}
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : undefined
        }
      >
        {previewJob && (
          <div className="max-h-[68vh] space-y-4 overflow-y-auto pr-1 text-sm">
            {/* Link tin gốc: admin bổ sung cho các tin nhập từ URL cũ */}
            {previewJob.canApplyInternally === false && (
            <div
              className={`rounded-xl border p-3.5 ${
                previewJob.canApplyInternally === false && !previewJob.sourceUrl
                  ? "border-amber-200 bg-amber-50/70"
                  : "border-line bg-canvas"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">
                    <Link2 className="h-3.5 w-3.5" />
                    Link tin gốc
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Dùng cho nút “Ứng tuyển tại trang gốc”. Phải là URL của
                    chính tin tuyển dụng, không phải trang chủ công ty.
                  </p>
                </div>
                {previewJob.sourceUrl ? (
                  <a
                    href={previewJob.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                  >
                    Mở tin gốc <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    Chưa có link
                  </span>
                )}
              </div>

              <p className="mt-2 rounded-lg bg-white/70 px-2.5 py-1.5 text-[11px] text-amber-800">
                {previewJob.sourceUrl
                  ? "Công ty chưa có tài khoản HR. Ứng viên sẽ được chuyển tới link này để nộp hồ sơ."
                  : "Công ty chưa có tài khoản HR và tin chưa có link gốc, nên ứng viên chưa thể ứng tuyển."}
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={sourceUrlInput}
                  onChange={(event) => setSourceUrlInput(event.target.value)}
                  placeholder="https://career.company.vn/job/123"
                  maxLength={1000}
                  aria-label="Link tin gốc"
                  className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateSourceUrlMutation.mutate({
                      jobId: previewJob.id,
                      sourceUrl: sourceUrlInput.trim() || null,
                    })
                  }
                  disabled={updateSourceUrlMutation.isPending}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                >
                  {updateSourceUrlMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                  Lưu link
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                Để trống rồi bấm “Lưu link” nếu muốn xóa link hiện tại. Link
                phải bắt đầu bằng http:// hoặc https://.
              </p>
            </div>
            )}

            {/* Summary grid */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-canvas p-3.5 text-xs sm:grid-cols-3">
              <div>
                <p className="text-muted">Trạng thái</p>
                <div className="mt-1">
                  <JobStatusBadge status={previewJob.status} />
                </div>
              </div>
              <div>
                <p className="text-muted">Mức lương</p>
                <p className="mt-1 font-bold text-success">
                  {formatSalary(previewJob)}
                </p>
              </div>
              <div>
                <p className="text-muted">Hình thức</p>
                <p className="mt-1 font-semibold text-ink">
                  {JOB_TYPE_LABELS[previewJob.jobType] ?? previewJob.jobType}
                </p>
              </div>
              <div>
                <p className="text-muted">Địa điểm</p>
                <p className="mt-1 font-medium text-ink">
                  {previewJob.location || "Toàn quốc"}
                </p>
              </div>
              <div>
                <p className="text-muted">Ngành nghề</p>
                <p className="mt-1 font-medium text-ink">
                  {previewJob.category || "Chưa phân loại"}
                </p>
              </div>
              <div>
                <p className="text-muted">Số ứng viên đã nộp</p>
                <p className="mt-1 font-semibold text-brand">
                  {previewJob.applicationCount ?? 0} hồ sơ
                </p>
              </div>
            </div>

            {previewJob.skills && previewJob.skills.length > 0 && (
              <div>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  Kỹ năng yêu cầu
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {previewJob.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-line bg-sky px-2.5 py-1 text-xs font-semibold text-brand"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {previewJob.description && (
              <div>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  Mô tả công việc
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-line bg-white p-3.5 text-xs leading-relaxed text-ink-soft">
                  {previewJob.description}
                </div>
              </div>
            )}

            {previewJob.requirements && (
              <div>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  Yêu cầu ứng viên
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-line bg-white p-3.5 text-xs leading-relaxed text-ink-soft">
                  {previewJob.requirements}
                </div>
              </div>
            )}

            {previewJob.benefits && (
              <div>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  Quyền lợi
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-line bg-white p-3.5 text-xs leading-relaxed text-ink-soft">
                  {previewJob.benefits}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
