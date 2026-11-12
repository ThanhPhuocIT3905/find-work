"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import {
  Application,
  ApplicationPageResponse,
  ApplicationStatus,
} from "@/types/application";
import {
  INTERVIEW_MODE_LABELS,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_RESULT_STYLES,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_STATUS_STYLES,
  type Interview,
} from "@/types/recruiter";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  APPLICATION_STATUS_LABELS,
  formatDate,
  formatDateTime,
  isJobExpired,
} from "@/lib/format";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
} from "@/components/ui/status-badge";
import { ApplicationTimeline } from "@/components/applications/ApplicationTimeline";
import { jobPathFromTitle } from "@/lib/urls";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Briefcase,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Clock,
  ExternalLink,
  FileText,
  Inbox,
  Search,
  Trash2,
  Eye,
  AlertTriangle,
  Mail,
  MapPin,
  User as UserIcon,
  Video,
  Loader2,
} from "lucide-react";

function buildGoogleCalendarUrl(iv: Interview): string {
  const start = new Date(iv.scheduledAt);
  if (Number.isNaN(start.getTime())) return "https://calendar.google.com";
  const end = new Date(start.getTime() + (iv.durationMinutes || 60) * 60000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const title = `Phỏng vấn: ${iv.jobTitle}${iv.companyName ? ` - ${iv.companyName}` : ""}`;
  const location =
    iv.mode === "ONLINE" ? iv.meetingLink || "Trực tuyến" : iv.location || "";
  const details = [
    iv.interviewerName ? `Người phỏng vấn: ${iv.interviewerName}` : "",
    iv.notes ? `Ghi chú: ${iv.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const STATUS_TABS: { value: ApplicationStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "APPLIED", label: APPLICATION_STATUS_LABELS.APPLIED },
  { value: "REVIEWING", label: APPLICATION_STATUS_LABELS.REVIEWING },
  { value: "SHORTLISTED", label: APPLICATION_STATUS_LABELS.SHORTLISTED },
  { value: "ACCEPTED", label: APPLICATION_STATUS_LABELS.ACCEPTED },
  { value: "REJECTED", label: APPLICATION_STATUS_LABELS.REJECTED },
];

const PAGE_SIZE = 10;

function CandidateApplicationsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [page, setPage] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [detail, setDetail] = useState<Application | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<Application | null>(
    null,
  );

  const applicationsQuery = useQuery<ApplicationPageResponse>({
    queryKey: ["candidate-applications", user?.id, status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<ApplicationPageResponse>(
        `/candidate/applications?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const interviewsQuery = useQuery<Interview[]>({
    queryKey: ["candidate-interviews", user?.id],
    queryFn: async () => {
      const res = await api.get<Interview[]>("/candidate/interviews");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const interviewsByApplicationId = useMemo(() => {
    const map = new Map<string, Interview[]>();
    for (const iv of interviewsQuery.data ?? []) {
      const list = map.get(iv.applicationId) ?? [];
      list.push(iv);
      map.set(iv.applicationId, list);
    }
    return map;
  }, [interviewsQuery.data]);

  const withdrawMutation = useMutation({
    mutationFn: async (applicationId: string) => {
      await api.delete(`/candidate/applications/${applicationId}`);
    },
    onSuccess: () => {
      toast.success("Đã rút hồ sơ ứng tuyển.");
      setWithdrawTarget(null);
      setDetail(null);
      queryClient.invalidateQueries({ queryKey: ["candidate-applications"] });
      queryClient.invalidateQueries({ queryKey: ["my-application"] });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể rút hồ sơ. Vui lòng thử lại."),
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

  const visibleApplications = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) return applications;
    return applications.filter(
      (app) =>
        app.jobTitle?.toLowerCase().includes(normalized) ||
        app.companyName?.toLowerCase().includes(normalized),
    );
  }, [applications, keyword]);

  const handleChangeStatus = (next: ApplicationStatus | "") => {
    setStatus(next);
    setPage(0);
  };

  return (
    <div className="cl-container py-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
            <Briefcase className="h-6 w-6 text-brand" />
            Lịch sử ứng tuyển
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Theo dõi tiến trình xét duyệt hồ sơ từ các nhà tuyển dụng.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm theo vị trí hoặc công ty..."
            aria-label="Tìm trong trang hiện tại"
            className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>
      </div>

      {/* Lịch phỏng vấn của ứng viên */}
      {(interviewsQuery.data?.length ?? 0) > 0 && (
        <section className="mb-6 rounded-2xl border border-brand/25 bg-gradient-to-br from-sky/70 via-white to-white p-4 sm:p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
                <CalendarCheck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink sm:text-base">
                  Lịch phỏng vấn của bạn ({interviewsQuery.data?.length})
                </h2>
                <p className="text-xs text-ink-soft">
                  Thông tin thời gian, địa điểm / link phòng họp từ nhà tuyển dụng.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {(interviewsQuery.data ?? []).map((iv) => (
              <div
                key={iv.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={jobPathFromTitle(iv.jobId, iv.jobTitle)}
                      className="text-sm font-bold text-ink hover:text-brand"
                    >
                      {iv.jobTitle}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_STATUS_STYLES[iv.status]}`}
                      >
                        {INTERVIEW_STATUS_LABELS[iv.status]}
                      </span>
                      {iv.status === "COMPLETED" && iv.result && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_RESULT_STYLES[iv.result]}`}
                        >
                          {INTERVIEW_RESULT_LABELS[iv.result]}
                        </span>
                      )}
                    </div>
                  </div>
                  {iv.companyName && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-ink-soft">
                      <Building2 className="h-3.5 w-3.5 text-muted" />
                      {iv.companyName}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1 font-semibold text-brand">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} phút)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {iv.mode === "ONLINE" ? (
                        <Video className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {INTERVIEW_MODE_LABELS[iv.mode]}
                      {iv.mode === "ONSITE" && iv.location
                        ? ` • ${iv.location}`
                        : ""}
                    </span>
                    {iv.interviewerName && (
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3.5 w-3.5 text-muted" />
                        Người PV: {iv.interviewerName}
                      </span>
                    )}
                  </div>

                  {iv.notes && (
                    <p className="mt-2 rounded-lg bg-canvas px-2.5 py-1.5 text-xs text-ink-soft">
                      <span className="font-semibold text-ink">Ghi chú từ HR: </span>
                      {iv.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2.5">
                  {iv.mode === "ONLINE" && iv.meetingLink && (
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Tham gia phòng họp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {iv.status === "SCHEDULED" && (
                    <a
                      href={buildGoogleCalendarUrl(iv)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Thêm vào Google Calendar
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tabs trạng thái */}
      <div className="mb-5 flex gap-1.5 overflow-x-auto border-b border-line pb-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => handleChangeStatus(tab.value)}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              status === tab.value
                ? "bg-brand text-white "
                : "text-ink-soft hover:bg-sky"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {applicationsQuery.isLoading ? (
        <LoadingState message="Đang tải lịch sử ứng tuyển..." />
      ) : applicationsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(
            applicationsQuery.error,
            "Không thể tải lịch sử ứng tuyển của bạn.",
          )}
          onRetry={() => applicationsQuery.refetch()}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={
            status
              ? "Không có hồ sơ ở trạng thái này"
              : "Bạn chưa nộp hồ sơ vào công việc nào"
          }
          description={
            status
              ? "Hãy chọn trạng thái khác hoặc xem tất cả hồ sơ đã nộp."
              : "Khám phá hàng ngàn cơ hội việc làm hấp dẫn đang mở tuyển trên FindWork."
          }
          action={
            status ? (
              <button
                type="button"
                onClick={() => handleChangeStatus("")}
                className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
              >
                Xem tất cả hồ sơ
              </button>
            ) : (
              <Link
                href="/jobs"
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                Tìm việc ngay
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-muted">
            Hiển thị{" "}
            <span className="font-bold text-ink">
              {visibleApplications.length}
            </span>{" "}
            / <span className="font-bold text-ink">{totalElements}</span> hồ sơ
            {keyword.trim() && " khớp từ khóa trên trang này"}
          </div>

          {visibleApplications.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Không tìm thấy hồ sơ phù hợp"
              description="Từ khóa chỉ tìm trong các hồ sơ của trang hiện tại. Hãy thử từ khóa khác."
            />
          ) : (
            <div className="space-y-3">
              {visibleApplications.map((app) => {
                const expired = isJobExpired({
                  deadline: app.jobDeadline,
                  status: app.jobStatus ?? "ACTIVE",
                });
                return (
                  <article
                    key={app.id}
                    className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition hover:border-line"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas text-muted">
                          {app.companyLogoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={app.companyLogoUrl}
                              alt={app.companyName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Building2 className="h-6 w-6 text-muted" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={jobPathFromTitle(app.jobId, app.jobTitle)}
                              className="line-clamp-1 text-base font-bold text-ink transition hover:text-brand"
                            >
                              {app.jobTitle}
                            </Link>
                            {app.jobStatus && app.jobStatus !== "ACTIVE" && (
                              <JobStatusBadge status={app.jobStatus} />
                            )}
                            {expired && app.jobStatus === "ACTIVE" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                <AlertTriangle className="h-3 w-3" /> Hết hạn
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-ink-soft">
                            <Building2 className="h-3.5 w-3.5 text-muted" />
                            {app.companyName}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-muted" />
                              Nộp ngày {formatDate(app.appliedAt)}
                            </span>
                            {app.jobDeadline && (
                              <span className="flex items-center gap-1">
                                Hạn nộp: {formatDate(app.jobDeadline)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
                        <ApplicationStatusBadge status={app.status} />
                        <button
                          type="button"
                          onClick={() => setDetail(app)}
                          className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-sky"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => setWithdrawTarget(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Rút đơn
                        </button>
                      </div>
                    </div>

                    {(interviewsByApplicationId.get(app.id) ?? []).map((iv) => (
                      <div
                        key={iv.id}
                        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand/25 bg-sky/45 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1 font-bold text-brand">
                            <CalendarCheck className="h-3.5 w-3.5" />
                            Lịch phỏng vấn: {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} phút)
                          </span>
                          <span className="text-ink-soft">
                            {INTERVIEW_MODE_LABELS[iv.mode]}
                            {iv.mode === "ONSITE" && iv.location
                              ? ` • ${iv.location}`
                              : ""}
                          </span>
                          {iv.interviewerName && (
                            <span className="text-ink-soft">
                              • Người PV: <strong>{iv.interviewerName}</strong>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_STATUS_STYLES[iv.status]}`}
                          >
                            {INTERVIEW_STATUS_LABELS[iv.status]}
                          </span>
                          {iv.mode === "ONLINE" && iv.meetingLink && (
                            <a
                              href={iv.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-strong"
                            >
                              <Video className="h-3 w-3" /> Vào phòng họp
                            </a>
                          )}
                        </div>
                      </div>
                    ))}

                    {app.coverLetter && (
                      <p className="mt-3 line-clamp-2 rounded-2xl border border-line bg-canvas px-3 py-2 text-xs text-ink-soft">
                        <span className="font-semibold text-ink-soft">
                          Thư giới thiệu:{" "}
                        </span>
                        {app.coverLetter}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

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

      {/* Modal chi tiết */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Chi tiết hồ sơ ứng tuyển"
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
              <button
                type="button"
                onClick={() => setWithdrawTarget(detail)}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Rút hồ sơ
              </button>
            )}
          </>
        }
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <ApplicationStatusBadge status={detail.status} />
              {detail.jobStatus && detail.jobStatus !== "ACTIVE" && (
                <JobStatusBadge status={detail.jobStatus} />
              )}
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

            {(interviewsByApplicationId.get(detail.id)?.length ?? 0) > 0 && (
              <div className="rounded-2xl border border-brand/25 bg-sky/40 p-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand">
                  <CalendarCheck className="h-4 w-4" />
                  Thông tin lịch phỏng vấn
                </p>
                <div className="space-y-2.5">
                  {(interviewsByApplicationId.get(detail.id) ?? []).map((iv) => (
                    <div
                      key={iv.id}
                      className="rounded-xl border border-line bg-white p-3 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-ink">
                          🕒 {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} phút)
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_STATUS_STYLES[iv.status]}`}
                        >
                          {INTERVIEW_STATUS_LABELS[iv.status]}
                        </span>
                      </div>
                      <p className="text-ink-soft">
                        <strong>Hình thức:</strong> {INTERVIEW_MODE_LABELS[iv.mode]}
                        {iv.mode === "ONSITE" && iv.location
                          ? ` — Địa điểm: ${iv.location}`
                          : ""}
                      </p>
                      {iv.mode === "ONLINE" && iv.meetingLink && (
                        <p className="text-ink-soft">
                          <strong>Link tham gia:</strong>{" "}
                          <a
                            href={iv.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-brand underline"
                          >
                            {iv.meetingLink}
                          </a>
                        </p>
                      )}
                      {iv.interviewerName && (
                        <p className="text-ink-soft">
                          <strong>Người phỏng vấn:</strong> {iv.interviewerName}
                        </p>
                      )}
                      {iv.notes && (
                        <p className="text-ink-soft">
                          <strong>Ghi chú từ HR:</strong> {iv.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoRow
                icon={Briefcase}
                label="Vị trí ứng tuyển"
                value={detail.jobTitle}
              />
              <InfoRow
                icon={Building2}
                label="Công ty"
                value={detail.companyName}
              />
              <InfoRow
                icon={Calendar}
                label="Ngày nộp"
                value={formatDateTime(detail.appliedAt)}
              />
              <InfoRow
                icon={Mail}
                label="Liên hệ của bạn"
                value={detail.candidateEmail || "Chưa cập nhật"}
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                CV đã nộp
              </p>
              {detail.resumeUrl ? (
                <a
                  href={detail.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <FileText className="h-4 w-4" />
                  Xem CV đã nộp
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <p className="text-xs italic text-muted">
                  Không có CV đính kèm.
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

            <Link
              href={jobPathFromTitle(detail.jobId, detail.jobTitle)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Xem lại tin tuyển dụng <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        )}
      </Modal>

      {/* Modal xác nhận rút hồ sơ */}
      <Modal
        open={!!withdrawTarget}
        onClose={() => setWithdrawTarget(null)}
        title="Rút hồ sơ ứng tuyển?"
        description={
          withdrawTarget
            ? `${withdrawTarget.jobTitle} — ${withdrawTarget.companyName}`
            : undefined
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setWithdrawTarget(null)}
              disabled={withdrawMutation.isPending}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() =>
                withdrawTarget && withdrawMutation.mutate(withdrawTarget.id)
              }
              disabled={withdrawMutation.isPending}
              className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
            >
              {withdrawMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Xác nhận rút
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Sau khi rút, hồ sơ sẽ bị xóa khỏi danh sách ứng viên của nhà tuyển
            dụng và <strong>không thể khôi phục</strong>. Bạn có thể nộp lại nếu
            tin vẫn còn mở.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Briefcase;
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

export default function CandidateApplicationsPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CandidateApplicationsContent />
    </RoleGuard>
  );
}
