"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Application, ApplicationPageResponse, ApplicationStatus } from "@/types/application";
import type { Job, PageResponse } from "@/types/job";
import type { RecruiterDashboardResponse } from "@/types/recruiter";
import {
  APPLICATION_STATUS_LABELS,
  formatDateTime,
  initials,
  timeAgo,
} from "@/lib/format";
import { ApplicationStatusBadge } from "@/components/ui/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowRight,
  CalendarDays,
  Columns3,
  Eye,
  FileText,
  Inbox,
  Mail,
  Phone,
  Search,
  Table2,
} from "lucide-react";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "APPLIED",
  "REVIEWING",
  "SHORTLISTED",
  "ACCEPTED",
  "REJECTED",
];

const KANBAN_COLUMNS: { status: ApplicationStatus; tone: string }[] = [
  { status: "APPLIED", tone: "border-blue-200 bg-blue-50/40" },
  { status: "REVIEWING", tone: "border-amber-200 bg-amber-50/40" },
  { status: "SHORTLISTED", tone: "border-purple-200 bg-purple-50/40" },
  { status: "ACCEPTED", tone: "border-emerald-200 bg-emerald-50/40" },
  { status: "REJECTED", tone: "border-rose-200 bg-rose-50/40" },
];

type ViewMode = "table" | "kanban";

export default function RecruiterApplicationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [view, setView] = useState<ViewMode>("table");
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [jobId, setJobId] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  const pageSize = view === "kanban" ? 50 : 10;

  const applicationsQuery = useQuery<ApplicationPageResponse>({
    queryKey: ["recruiter-applications", user?.id, status, jobId, keyword, page, view],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (jobId) params.append("jobId", jobId);
      if (keyword) params.append("keyword", keyword);
      params.append("page", String(view === "kanban" ? 0 : page));
      params.append("size", String(pageSize));
      const res = await api.get<ApplicationPageResponse>(
        `/recruiter/applications?${params.toString()}`,
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", "application-filter", user?.id],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/recruiter/jobs?size=50");
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const dashboardQuery = useQuery<RecruiterDashboardResponse>({
    queryKey: ["recruiter-dashboard", user?.id, 30],
    queryFn: async () => {
      const res = await api.get<RecruiterDashboardResponse>(
        "/recruiter/dashboard?days=30",
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      applicationId,
      nextStatus,
    }: {
      applicationId: string;
      nextStatus: ApplicationStatus;
    }) => {
      const res = await api.patch<Application>(
        `/recruiter/applications/${applicationId}/status`,
        { status: nextStatus },
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        `Đã chuyển hồ sơ của ${updated.candidateName} sang "${APPLICATION_STATUS_LABELS[updated.status]}".`,
      );
      queryClient.invalidateQueries({ queryKey: ["recruiter-applications"] });
      queryClient.invalidateQueries({ queryKey: ["recruiter-dashboard"] });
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
  const jobs = jobsQuery.data?.content ?? [];
  const stats = dashboardQuery.data?.stats;

  const kanban = useMemo(() => {
    return KANBAN_COLUMNS.map((column) => ({
      ...column,
      items: applications.filter((app) => app.status === column.status),
    }));
  }, [applications]);

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const resetFilters = () => {
    setStatus("");
    setJobId("");
    setKeyword("");
    setKeywordInput("");
    setPage(0);
  };

  const hasFilter = Boolean(status || jobId || keyword);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Quản lý ứng viên
          </h2>
          <p className="mt-1 text-sm text-muted">
            Duyệt hồ sơ, xem CV, thư xin việc và cập nhật trạng thái tuyển dụng.
          </p>
        </div>
        <div className="flex rounded-lg border border-line bg-white p-0.5">
          <button
            type="button"
            onClick={() => {
              setView("table");
              setPage(0);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[11px] font-semibold transition",
              view === "table"
                ? "bg-brand text-white"
                : "text-muted hover:text-ink-soft",
            )}
          >
            <Table2 className="h-3.5 w-3.5" /> Bảng
          </button>
          <button
            type="button"
            onClick={() => {
              setView("kanban");
              setPage(0);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[11px] font-semibold transition",
              view === "kanban"
                ? "bg-brand text-white"
                : "text-muted hover:text-ink-soft",
            )}
          >
            <Columns3 className="h-3.5 w-3.5" /> Kanban
          </button>
        </div>
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Mới ứng tuyển", value: stats?.newApplications, tone: "text-blue-600" },
          { label: "Đang xem xét", value: stats?.reviewing, tone: "text-amber-600" },
          { label: "Vào vòng trong", value: stats?.shortlisted, tone: "text-purple-600" },
          { label: "Trúng tuyển", value: stats?.hired, tone: "text-emerald-600" },
          { label: "Chưa phù hợp", value: stats?.rejected, tone: "text-rose-600" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-line bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <p className={cn("text-xl font-bold", item.tone)}>
              {item.value ?? 0}
            </p>
            <p className="mt-0.5 text-[10.5px] font-semibold text-muted">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex gap-1.5 overflow-x-auto pb-1 xl:flex-wrap xl:overflow-visible xl:pb-0">
            <button
              type="button"
              onClick={() => {
                setStatus("");
                setPage(0);
              }}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                status === "" ? "bg-brand text-white" : "text-ink-soft hover:bg-sky",
              )}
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
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  status === option
                    ? "bg-brand text-white"
                    : "text-ink-soft hover:bg-sky",
                )}
              >
                {APPLICATION_STATUS_LABELS[option]}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={jobId}
              onChange={(event) => {
                setJobId(event.target.value);
                setPage(0);
              }}
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft focus:border-brand focus:outline-none sm:w-52"
              aria-label="Lọc theo tin tuyển dụng"
            >
              <option value="">Tất cả tin tuyển dụng</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && submitSearch()}
                placeholder="Tên, email, vị trí..."
                aria-label="Tìm hồ sơ ứng viên"
                className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none sm:w-56"
              />
            </div>
            <button
              type="button"
              onClick={submitSearch}
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
            >
              Tìm
            </button>
            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-muted transition hover:bg-sky"
              >
                Xóa lọc
              </button>
            )}
          </div>
        </div>
      </div>

      {applicationsQuery.isLoading ? (
        <LoadingState message="Đang tải hồ sơ ứng viên..." />
      ) : applicationsQuery.isError ? (
        <ErrorState
          title="Không thể tải hồ sơ ứng viên"
          message={getApiErrorMessage(applicationsQuery.error, "Vui lòng thử lại sau.")}
          onRetry={() => applicationsQuery.refetch()}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={hasFilter ? "Không có hồ sơ phù hợp" : "Chưa có ứng viên nào"}
          description={
            hasFilter
              ? "Hãy thử bỏ bộ lọc hoặc dùng từ khóa khác."
              : "Hồ sơ ứng tuyển vào các tin của công ty sẽ xuất hiện tại đây."
          }
          action={
            hasFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-line"
              >
                Xóa bộ lọc
              </button>
            ) : (
              <Link
                href="/recruiter/jobs/create"
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                Đăng tin tuyển dụng
              </Link>
            )
          }
        />
      ) : view === "table" ? (
        <div className="space-y-3">
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-bold">Ứng viên</th>
                  <th className="px-4 py-3 font-bold">Vị trí</th>
                  <th className="px-4 py-3 font-bold">Ngày nộp</th>
                  <th className="px-4 py-3 font-bold">Trạng thái</th>
                  <th className="px-4 py-3 text-right font-bold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {applications.map((app) => (
                  <tr key={app.id} className="transition hover:bg-sky/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky text-[11px] font-bold text-brand">
                          {initials(app.candidateName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-ink">
                            {app.candidateName}
                          </p>
                          <p className="truncate text-[10.5px] text-muted">
                            {app.candidateEmail}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[220px] truncate font-semibold text-ink-soft">
                        {app.jobTitle}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      <p>{formatDateTime(app.appliedAt)}</p>
                      <p className="text-[10px]">{timeAgo(app.appliedAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={app.status}
                        onChange={(event) =>
                          updateStatusMutation.mutate({
                            applicationId: app.id,
                            nextStatus: event.target.value as ApplicationStatus,
                          })
                        }
                        disabled={updateStatusMutation.isPending}
                        className="rounded-lg border border-line bg-white px-2 py-1.5 text-[11px] font-semibold text-ink-soft focus:border-brand focus:outline-none disabled:opacity-60"
                        aria-label={`Trạng thái hồ sơ của ${app.candidateName}`}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {APPLICATION_STATUS_LABELS[option]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {app.resumeUrl && (
                          <a
                            href={app.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            <FileText className="h-3.5 w-3.5" /> CV
                          </a>
                        )}
                        <Link
                          href={`/recruiter/applications/${app.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
                        >
                          <Eye className="h-3.5 w-3.5" /> Chi tiết
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {applications.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                onStatusChange={(nextStatus) =>
                  updateStatusMutation.mutate({
                    applicationId: app.id,
                    nextStatus,
                  })
                }
                updating={updateStatusMutation.isPending}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={pageSize}
            itemLabel="hồ sơ"
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[11px] text-muted">
            Kanban hiển thị tối đa 50 hồ sơ gần nhất theo bộ lọc hiện tại. Dùng
            ô trạng thái trên mỗi thẻ để chuyển vòng tuyển dụng.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {kanban.map((column) => (
              <div
                key={column.status}
                className={cn("rounded-2xl border p-3", column.tone)}
              >
                <div className="mb-2 flex items-center justify-between gap-1">
                  <p className="text-[11px] font-bold text-ink">
                    {APPLICATION_STATUS_LABELS[column.status]}
                  </p>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink-soft ring-1 ring-line">
                    {column.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {column.items.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-white/80 bg-white/50 px-2 py-6 text-center text-[10px] text-muted">
                      Chưa có hồ sơ
                    </p>
                  ) : (
                    column.items.map((app) => (
                      <ApplicationCard
                        key={app.id}
                        app={app}
                        compact
                        onStatusChange={(nextStatus) =>
                          updateStatusMutation.mutate({
                            applicationId: app.id,
                            nextStatus,
                          })
                        }
                        updating={updateStatusMutation.isPending}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ApplicationCard({
  app,
  compact = false,
  updating,
  onStatusChange,
}: {
  app: Application;
  compact?: boolean;
  updating: boolean;
  onStatusChange: (status: ApplicationStatus) => void;
}) {
  return (
    <article className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky text-[10px] font-bold text-brand">
            {initials(app.candidateName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">
              {app.candidateName}
            </p>
            <p className="truncate text-[10px] text-muted">{app.jobTitle}</p>
          </div>
        </div>
        <ApplicationStatusBadge status={app.status} />
      </div>

      {!compact && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-muted">
          <span className="flex items-center gap-1">
            <Mail className="h-3 w-3" /> {app.candidateEmail}
          </span>
          {app.candidatePhone && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" /> {app.candidatePhone}
            </span>
          )}
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3 w-3" /> {timeAgo(app.appliedAt)}
          </span>
        </div>
      )}

      <div className="mt-2 flex items-center gap-1.5">
        <select
          value={app.status}
          onChange={(event) =>
            onStatusChange(event.target.value as ApplicationStatus)
          }
          disabled={updating}
          className="min-w-0 flex-1 rounded-lg border border-line bg-white px-2 py-1.5 text-[10.5px] font-semibold text-ink-soft focus:border-brand focus:outline-none disabled:opacity-60"
          aria-label={`Trạng thái hồ sơ của ${app.candidateName}`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {APPLICATION_STATUS_LABELS[option]}
            </option>
          ))}
        </select>
        {app.resumeUrl && (
          <a
            href={app.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-100"
            aria-label="Mở CV"
          >
            <FileText className="h-3.5 w-3.5" />
          </a>
        )}
        <Link
          href={`/recruiter/applications/${app.id}`}
          className="rounded-lg border border-line bg-white p-1.5 text-ink-soft transition hover:bg-sky hover:text-brand"
          aria-label="Xem chi tiết hồ sơ"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
