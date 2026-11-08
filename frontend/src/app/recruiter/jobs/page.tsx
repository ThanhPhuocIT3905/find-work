"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Job, JobStatus, PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatSalary, JOB_TYPE_SHORT_LABELS } from "@/lib/format";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { jobPath } from "@/lib/urls";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Briefcase,
  Plus,
  Users,
  MapPin,
  Calendar,
  Loader2,
  Building2,
  ExternalLink,
  PencilLine,
  Search,
  Trash2,
  RotateCcw,
  Lock,
  AlertTriangle,
} from "lucide-react";

const PAGE_SIZE = 10;

const STATUS_TABS: { value: JobStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "ACTIVE", label: "Đang tuyển" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "CLOSED", label: "Đã đóng" },
  { value: "EXPIRED", label: "Hết hạn" },
];

type JobAction = "close" | "reopen" | "delete";

interface ActionMeta {
  title: string;
  description: string;
  confirm: string;
  danger: boolean;
}

const ACTION_META: Record<JobAction, ActionMeta> = {
  close: {
    title: "Đóng tin tuyển dụng?",
    description:
      "Ứng viên sẽ không thể nộp hồ sơ mới. Bạn có thể mở lại bất cứ lúc nào.",
    confirm: "Đóng tin",
    danger: false,
  },
  reopen: {
    title: "Mở lại tin tuyển dụng?",
    description: "Tin sẽ hiển thị công khai và nhận hồ sơ ứng tuyển trở lại.",
    confirm: "Mở lại",
    danger: false,
  },
  delete: {
    title: "Xóa vĩnh viễn tin tuyển dụng?",
    description:
      "Hành động này không thể hoàn tác. Chỉ xóa được khi tin chưa có hồ sơ ứng tuyển nào.",
    confirm: "Xóa tin",
    danger: true,
  },
};

const DRAFT_PUBLISH_META: ActionMeta = {
  title: "Đăng tin tuyển dụng?",
  description: "Tin sẽ hiển thị công khai và bắt đầu nhận hồ sơ ứng tuyển.",
  confirm: "Đăng tin",
  danger: false,
};

function getActionMeta(target: { job: Job; action: JobAction }): ActionMeta {
  if (target.action === "reopen" && target.job.status === "DRAFT") {
    return DRAFT_PUBLISH_META;
  }
  return ACTION_META[target.action];
}

function RecruiterJobsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<JobStatus | "">("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [actionTarget, setActionTarget] = useState<{
    job: Job;
    action: JobAction;
  } | null>(null);

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", user?.id, status, keyword, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (keyword) params.append("keyword", keyword);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<Job>>(
        `/recruiter/jobs?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const statusMutation = useMutation({
    mutationFn: async ({
      jobId,
      nextStatus,
    }: {
      jobId: string;
      nextStatus: JobStatus;
    }) => {
      const res = await api.patch<Job>(
        `/recruiter/jobs/${jobId}/status?status=${nextStatus}`,
      );
      return res.data;
    },
    onSuccess: (job) => {
      const publishedDraft =
        actionTarget?.action === "reopen" &&
        actionTarget.job.status === "DRAFT";
      toast.success(
        publishedDraft
          ? "Đã đăng tin tuyển dụng."
          : job.status === "ACTIVE"
            ? "Đã mở lại tin tuyển dụng."
            : "Đã đóng tin tuyển dụng.",
      );
      setActionTarget(null);
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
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

  const deleteMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await api.delete(`/recruiter/jobs/${jobId}`);
    },
    onSuccess: () => {
      toast.success("Đã xóa tin tuyển dụng.");
      setActionTarget(null);
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["public-stats"] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xóa tin tuyển dụng."));
    },
  });

  const jobs = jobsQuery.data?.content ?? [];
  const totalElements =
    jobsQuery.data?.totalElements ?? jobsQuery.data?.page?.totalElements ?? 0;
  const totalPages =
    jobsQuery.data?.totalPages ?? jobsQuery.data?.page?.totalPages ?? 0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const handleConfirmAction = () => {
    if (!actionTarget) return;
    const { job, action } = actionTarget;
    if (action === "delete") {
      deleteMutation.mutate(job.id);
      return;
    }
    statusMutation.mutate({
      jobId: job.id,
      nextStatus: action === "close" ? "CLOSED" : "ACTIVE",
    });
  };

  const isMutating = statusMutation.isPending || deleteMutation.isPending;
  const actionMeta = actionTarget ? getActionMeta(actionTarget) : null;

  // Phân biệt lỗi chưa có công ty với lỗi hệ thống
  const errorStatus = (jobsQuery.error as AxiosError)?.response?.status;
  const missingCompany =
    jobsQuery.isError &&
    (errorStatus === 404 ||
      getApiErrorMessage(jobsQuery.error, "")
        .toLowerCase()
        .includes("doanh nghiệp"));

  if (jobsQuery.isLoading) {
    return <LoadingState message="Đang tải danh sách tin tuyển dụng..." />;
  }

  if (missingCompany) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-8 text-center">
          <Building2 className="mx-auto mb-3 h-12 w-12 text-amber-600" />
          <h1 className="text-xl font-bold text-amber-900">
            Bạn chưa tạo hồ sơ doanh nghiệp
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-amber-700">
            Trước khi có thể đăng và quản lý tin tuyển dụng, bạn cần hoàn tất hồ
            sơ thông tin công ty của mình.
          </p>
          <Link
            href="/recruiter/company"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Tạo hồ sơ công ty ngay
          </Link>
        </div>
      </div>
    );
  }

  if (jobsQuery.isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorState
          title="Không thể tải danh sách tin tuyển dụng"
          message={getApiErrorMessage(jobsQuery.error, "Vui lòng thử lại sau.")}
          onRetry={() => jobsQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="cl-container py-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
            <Briefcase className="h-6 w-6 text-brand" />
            Quản lý tin tuyển dụng
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Theo dõi, chỉnh sửa và quản lý các vị trí công việc đang mở tuyển.
          </p>
        </div>
        <Link
          href="/recruiter/jobs/create"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          <Plus className="h-5 w-5" />
          Đăng tin mới
        </Link>
      </div>

      {/* Bộ lọc */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 border-b border-line pb-2 sm:border-none sm:pb-0">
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

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Tìm theo tiêu đề..."
              aria-label="Tìm tin tuyển dụng"
              className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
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

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            status || keyword
              ? "Không có tin phù hợp bộ lọc"
              : "Chưa có tin tuyển dụng nào"
          }
          description={
            status || keyword
              ? "Hãy thử bỏ bộ lọc hoặc dùng từ khóa khác."
              : "Bắt đầu đăng tin đầu tiên để tiếp cận các ứng viên chất lượng."
          }
          action={
            status || keyword ? (
              <button
                type="button"
                onClick={() => {
                  setStatus("");
                  setKeyword("");
                  setKeywordInput("");
                  setPage(0);
                }}
                className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-line"
              >
                Xóa bộ lọc
              </button>
            ) : (
              <Link
                href="/recruiter/jobs/create"
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                <Plus className="h-4 w-4" />
                Tạo tin tuyển dụng đầu tiên
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            Tổng cộng{" "}
            <span className="font-bold text-ink">{totalElements}</span> tin
            tuyển dụng
          </p>

          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition hover:border-line"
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
                    {job.category && (
                      <span className="inline-flex items-center rounded-lg bg-sky px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                        {job.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-ink-soft">
                      <MapPin className="h-3.5 w-3.5 text-muted" />
                      {job.location || "Toàn quốc"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-muted" />
                      {JOB_TYPE_SHORT_LABELS[job.jobType] ?? job.jobType}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      {formatSalary(job)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-muted" />
                      Đăng {formatDate(job.createdAt)}
                    </span>
                    {job.deadline && (
                      <span className="flex items-center gap-1 font-medium text-amber-600">
                        Hạn nộp {formatDate(job.deadline)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/recruiter/jobs/${job.id}/applications`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky px-3.5 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
                  >
                    <Users className="h-4 w-4" />
                    Ứng viên
                    {typeof job.applicationCount === "number" && (
                      <span className="rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">
                        {job.applicationCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    href={`/recruiter/jobs/${job.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
                  >
                    <PencilLine className="h-4 w-4" />
                    Sửa
                  </Link>

                  {job.status === "ACTIVE" ? (
                    <button
                      type="button"
                      onClick={() => setActionTarget({ job, action: "close" })}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-amber-50 hover:text-amber-700"
                    >
                      <Lock className="h-4 w-4" />
                      Đóng tin
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActionTarget({ job, action: "reopen" })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <RotateCcw className="h-4 w-4" />
                      {job.status === "DRAFT" ? "Đăng tin" : "Mở lại"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActionTarget({ job, action: "delete" })}
                    disabled={(job.applicationCount ?? 0) > 0}
                    title={
                      (job.applicationCount ?? 0) > 0
                        ? "Không thể xóa tin đã có hồ sơ ứng tuyển. Hãy đóng tin thay vì xóa."
                        : "Xóa tin"
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-rose-50"
                    aria-label={`Xóa tin ${job.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}

      <Modal
        open={!!actionTarget}
        onClose={() => !isMutating && setActionTarget(null)}
        title={actionMeta?.title}
        description={actionTarget?.job.title}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setActionTarget(null)}
              disabled={isMutating}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleConfirmAction}
              disabled={isMutating}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-70 ${
                actionTarget?.action === "delete"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : actionTarget?.action === "reopen"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              {isMutating && <Loader2 className="h-4 w-4 animate-spin" />}
              {actionMeta?.confirm ?? "Xác nhận"}
            </button>
          </>
        }
      >
        {actionTarget && (
          <div
            className={`flex items-start gap-3 rounded-lg border p-3 text-xs ${
              actionTarget.action === "delete"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{actionMeta?.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function RecruiterJobsPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <RecruiterJobsContent />
    </RoleGuard>
  );
}
