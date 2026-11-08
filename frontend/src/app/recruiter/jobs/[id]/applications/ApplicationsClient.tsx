"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import {
  Application,
  ApplicationPageResponse,
  ApplicationStatus,
} from "@/types/application";
import { getApiErrorMessage } from "@/lib/api-error";
import { jobPathFromTitle } from "@/lib/urls";
import {
  APPLICATION_STATUS_LABELS,
  formatDate,
  formatDateTime,
  initials,
} from "@/lib/format";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
} from "@/components/ui/status-badge";
import { ApplicationTimeline } from "@/components/applications/ApplicationTimeline";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Users,
  ArrowLeft,
  FileText,
  ExternalLink,
  Mail,
  Phone,
  Calendar,
  Inbox,
  Search,
  Eye,
  Building2,
  Briefcase,
  Loader2,
  PencilLine,
} from "lucide-react";

const PAGE_SIZE = 10;

const STATUS_OPTIONS: ApplicationStatus[] = [
  "APPLIED",
  "REVIEWING",
  "SHORTLISTED",
  "ACCEPTED",
  "REJECTED",
];

function RecruiterJobApplicationsContent() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [detail, setDetail] = useState<Application | null>(null);

  const applicationsQuery = useQuery<ApplicationPageResponse>({
    queryKey: [
      "recruiter-job-applications",
      jobId,
      user?.id,
      status,
      keyword,
      page,
    ],
    queryFn: async () => {
      const search = new URLSearchParams();
      if (status) search.append("status", status);
      if (keyword) search.append("keyword", keyword);
      search.append("page", String(page));
      search.append("size", String(PAGE_SIZE));
      const res = await api.get<ApplicationPageResponse>(
        `/recruiter/jobs/${jobId}/applications?${search.toString()}`,
      );
      return res.data;
    },
    enabled: !!user && !!jobId,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      appId,
      nextStatus,
    }: {
      appId: string;
      nextStatus: ApplicationStatus;
    }) => {
      const res = await api.patch<Application>(
        `/recruiter/applications/${appId}/status`,
        {
          status: nextStatus,
        },
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        `Đã chuyển hồ sơ của ${updated.candidateName} sang "${APPLICATION_STATUS_LABELS[updated.status]}".`,
      );
      setDetail((current) =>
        current && current.id === updated.id
          ? { ...current, status: updated.status }
          : current,
      );
      queryClient.invalidateQueries({
        queryKey: ["recruiter-job-applications", jobId],
      });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái hồ sơ."),
      );
    },
  });

  const applications = useMemo(
    () => applicationsQuery.data?.content ?? [],
    [applicationsQuery.data?.content],
  );
  const totalElements =
    applicationsQuery.data?.totalElements ??
    applicationsQuery.data?.page?.totalElements ??
    0;
  const totalPages =
    applicationsQuery.data?.totalPages ??
    applicationsQuery.data?.page?.totalPages ??
    0;

  const summary = useMemo(() => {
    const counts: Record<string, number> = {};
    applications.forEach((app) => {
      counts[app.status] = (counts[app.status] ?? 0) + 1;
    });
    return counts;
  }, [applications]);

  const jobInfo = applications[0];
  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  return (
    <div className="cl-container py-6">
      <div className="mb-6">
        <Link
          href="/recruiter/jobs"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách tin
        </Link>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
              <Users className="h-6 w-6 text-brand" />
              Hồ sơ ứng viên
            </h1>
            {jobInfo ? (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted sm:text-sm">
                <span className="flex items-center gap-1 font-semibold text-ink-soft">
                  <Briefcase className="h-3.5 w-3.5" />
                  {jobInfo.jobTitle}
                </span>
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {jobInfo.companyName}
                </span>
                {jobInfo.jobStatus && (
                  <JobStatusBadge status={jobInfo.jobStatus} />
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted sm:text-sm">
                Duyệt hồ sơ, xem CV và cập nhật kết quả ứng tuyển.
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/recruiter/jobs/${jobId}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
            >
              <PencilLine className="h-4 w-4" />
              Sửa tin
            </Link>
            <Link
              href={jobPathFromTitle(jobId, jobInfo?.jobTitle)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
            >
              <ExternalLink className="h-4 w-4" />
              Xem tin
            </Link>
          </div>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => {
              setStatus("");
              setPage(0);
            }}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              status === ""
                ? "bg-brand text-white"
                : "text-ink-soft hover:bg-sky"
            }`}
          >
            Tất cả
          </button>
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setStatus(option);
                setPage(0);
              }}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                status === option
                  ? "bg-brand text-white"
                  : "text-ink-soft hover:bg-sky"
              }`}
            >
              {APPLICATION_STATUS_LABELS[option]}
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
              placeholder="Tìm theo tên, email, SĐT..."
              aria-label="Tìm ứng viên"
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

      {applicationsQuery.isLoading ? (
        <LoadingState message="Đang tải hồ sơ ứng viên..." />
      ) : applicationsQuery.isError ? (
        <ErrorState
          title="Không thể tải hồ sơ ứng viên"
          message={getApiErrorMessage(
            applicationsQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => applicationsQuery.refetch()}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={
            status || keyword
              ? "Không có hồ sơ phù hợp"
              : "Chưa có ứng viên nào nộp hồ sơ"
          }
          description={
            status || keyword
              ? "Hãy thử bỏ bộ lọc hoặc dùng từ khóa khác."
              : "Các hồ sơ ứng tuyển vào vị trí này sẽ xuất hiện tại đây ngay khi có ứng viên nộp CV."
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
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Tổng quan */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {STATUS_OPTIONS.map((option) => (
              <div
                key={option}
                className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-3 text-center "
              >
                <p className="text-lg font-bold text-ink">
                  {summary[option] ?? 0}
                </p>
                <p className="text-[11px] font-medium text-muted">
                  {APPLICATION_STATUS_LABELS[option]}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted">
            * Số liệu theo trang hiện tại. Tổng cộng{" "}
            <span className="font-semibold text-ink-soft">{totalElements}</span>{" "}
            hồ sơ.
          </p>

          <div className="space-y-3">
            {applications.map((app) => (
              <article
                key={app.id}
                className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition hover:border-line"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky text-sm font-bold text-brand">
                      {initials(app.candidateName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-ink">
                          {app.candidateName}
                        </h3>
                        <ApplicationStatusBadge status={app.status} />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        {app.candidateEmail && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-muted" />
                            {app.candidateEmail}
                          </span>
                        )}
                        {app.candidatePhone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-muted" />
                            {app.candidatePhone}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-muted" />
                          Nộp {formatDate(app.appliedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        <FileText className="h-4 w-4" />
                        Xem CV
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => setDetail(app)}
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
                    >
                      <Eye className="h-4 w-4" />
                      Chi tiết
                    </button>

                    <select
                      value={app.status}
                      onChange={(event) =>
                        updateStatusMutation.mutate({
                          appId: app.id,
                          nextStatus: event.target.value as ApplicationStatus,
                        })
                      }
                      disabled={updateStatusMutation.isPending}
                      aria-label={`Trạng thái hồ sơ của ${app.candidateName}`}
                      className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft focus:ring-2 focus:ring-brand/20 focus:outline-none disabled:opacity-60"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {APPLICATION_STATUS_LABELS[option]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {app.coverLetter && (
                  <p className="mt-3 line-clamp-2 rounded-2xl border border-line bg-canvas px-3 py-2 text-xs text-ink-soft">
                    <span className="font-semibold text-ink-soft">
                      Thư giới thiệu:{" "}
                    </span>
                    {app.coverLetter}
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
            itemLabel="hồ sơ"
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}

      {/* Modal chi tiết ứng viên */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Chi tiết hồ sơ ứng viên"
        description={
          detail ? `${detail.jobTitle} — ${detail.companyName}` : undefined
        }
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky"
            >
              Đóng
            </button>
            {detail && (
              <select
                value={detail.status}
                onChange={(event) =>
                  updateStatusMutation.mutate({
                    appId: detail.id,
                    nextStatus: event.target.value as ApplicationStatus,
                  })
                }
                disabled={updateStatusMutation.isPending}
                className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink-soft focus:ring-2 focus:ring-brand/20 focus:outline-none disabled:opacity-60"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {APPLICATION_STATUS_LABELS[option]}
                  </option>
                ))}
              </select>
            )}
          </>
        }
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky text-base font-bold text-brand">
                {initials(detail.candidateName)}
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-ink">
                  {detail.candidateName}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationStatusBadge status={detail.status} />
                  {detail.jobStatus && (
                    <JobStatusBadge status={detail.jobStatus} />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoRow
                icon={Mail}
                label="Email"
                value={detail.candidateEmail || "Chưa cập nhật"}
              />
              <InfoRow
                icon={Phone}
                label="Số điện thoại"
                value={detail.candidatePhone || "Chưa cập nhật"}
              />
              <InfoRow
                icon={Calendar}
                label="Thời điểm nộp"
                value={formatDateTime(detail.appliedAt)}
              />
              <InfoRow
                icon={Briefcase}
                label="Vị trí"
                value={detail.jobTitle}
              />
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Tiến trình xét duyệt
              </p>
              <ApplicationTimeline
                status={detail.status}
                appliedAt={detail.appliedAt}
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                CV ứng viên
              </p>
              {detail.resumeUrl ? (
                <a
                  href={detail.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <FileText className="h-4 w-4" />
                  Mở CV trong tab mới
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <p className="text-xs italic text-muted">
                  Ứng viên không đính kèm CV.
                </p>
              )}
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Thư giới thiệu
              </p>
              {detail.coverLetter ? (
                <p className="whitespace-pre-wrap rounded-2xl border border-line bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                  {detail.coverLetter}
                </p>
              ) : (
                <p className="text-xs italic text-muted">
                  Không có thư giới thiệu.
                </p>
              )}
            </div>

            {updateStatusMutation.isPending && (
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang cập nhật
                trạng thái...
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-canvas p-2.5">
      <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="mt-0.5 truncate text-xs font-medium text-ink">{value}</p>
    </div>
  );
}

export default function RecruiterJobApplicationsPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <Suspense
        fallback={<LoadingState message="Đang tải hồ sơ ứng viên..." />}
      >
        <RecruiterJobApplicationsContent />
      </Suspense>
    </RoleGuard>
  );
}
