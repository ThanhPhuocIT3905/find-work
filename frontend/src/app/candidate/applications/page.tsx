"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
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
  getInterviewModeLabel,
  getInterviewResultLabel,
  getInterviewStatusLabel,
  INTERVIEW_RESULT_STYLES,
  INTERVIEW_STATUS_STYLES,
  type Interview,
} from "@/types/recruiter";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  getApplicationStatusLabel,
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

function buildGoogleCalendarUrl(
  iv: Interview,
  t: ReturnType<typeof useTranslations<"applications">>,
): string {
  const start = new Date(iv.scheduledAt);
  if (Number.isNaN(start.getTime())) return "https://calendar.google.com";
  const end = new Date(start.getTime() + (iv.durationMinutes || 60) * 60000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const title = `${t("interviewTitlePrefix", { jobTitle: iv.jobTitle })}${iv.companyName ? ` - ${iv.companyName}` : ""}`;
  const location =
    iv.mode === "ONLINE" ? iv.meetingLink || t("online") : iv.location || "";
  const details = [
    iv.interviewerName ? t("interviewerLabel", { name: iv.interviewerName }) : "",
    iv.notes ? t("notesLabel", { notes: iv.notes }) : "",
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

const STATUS_VALUES: (ApplicationStatus | "")[] = [
  "",
  "APPLIED",
  "REVIEWING",
  "SHORTLISTED",
  "ACCEPTED",
  "REJECTED",
];

const PAGE_SIZE = 10;

function CandidateApplicationsContent() {
  const t = useTranslations("applications");
  const { locale } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const statusTabs = useMemo(
    () =>
      STATUS_VALUES.map((value) => ({
        value,
        label: value ? getApplicationStatusLabel(value, locale) : t("all"),
      })),
    [locale, t],
  );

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
      toast.success(t("withdrawSuccess"));
      setWithdrawTarget(null);
      setDetail(null);
      queryClient.invalidateQueries({ queryKey: ["candidate-applications"] });
      queryClient.invalidateQueries({ queryKey: ["my-application"] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t("withdrawError")));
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
            {t("title")}
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            {t("subtitle")}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchAria")}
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
                  {t("interviewScheduleTitle", { count: interviewsQuery.data?.length ?? 0 })}
                </h2>
                <p className="text-xs text-ink-soft">
                  {t("interviewScheduleSubtitle")}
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
                        {getInterviewStatusLabel(iv.status, locale)}
                      </span>
                      {iv.status === "COMPLETED" && iv.result && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_RESULT_STYLES[iv.result]}`}
                        >
                          {getInterviewResultLabel(iv.result, locale)}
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
                      {formatDateTime(iv.scheduledAt)} ({t("durationMinutes", { minutes: iv.durationMinutes })})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {iv.mode === "ONLINE" ? (
                        <Video className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {getInterviewModeLabel(iv.mode, locale)}
                      {iv.mode === "ONSITE" && iv.location
                        ? ` • ${iv.location}`
                        : ""}
                    </span>
                    {iv.interviewerName && (
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3.5 w-3.5 text-muted" />
                        {t("interviewerShort", { name: iv.interviewerName })}
                      </span>
                    )}
                  </div>

                  {iv.notes && (
                    <p className="mt-2 rounded-lg bg-canvas px-2.5 py-1.5 text-xs text-ink-soft">
                      <span className="font-semibold text-ink">{t("hrNotes")}</span>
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
                      {t("joinMeeting")}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {iv.status === "SCHEDULED" && (
                    <a
                      href={buildGoogleCalendarUrl(iv, t)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      {t("addToGoogleCalendar")}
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
        {statusTabs.map((tab) => (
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
        <LoadingState message={t("loading")} />
      ) : applicationsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(
            applicationsQuery.error,
            t("loadError"),
          )}
          onRetry={() => applicationsQuery.refetch()}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={status ? t("emptyStatusTitle") : t("emptyAllTitle")}
          description={status ? t("emptyStatusDesc") : t("emptyAllDesc")}
          action={
            status ? (
              <button
                type="button"
                onClick={() => handleChangeStatus("")}
                className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
              >
                {t("viewAllBtn")}
              </button>
            ) : (
              <Link
                href="/jobs"
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                {t("findJobsBtn")}
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-muted">
            {t("showingPrefix")}{" "}
            <span className="font-bold text-ink">
              {visibleApplications.length}
            </span>{" "}
            / <span className="font-bold text-ink">{totalElements}</span> {t("showingSuffix")}
            {keyword.trim() && t("keywordMatch")}
          </div>

          {visibleApplications.length === 0 ? (
            <EmptyState
              icon={Search}
              title={t("noMatchTitle")}
              description={t("noMatchDesc")}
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
                                <AlertTriangle className="h-3 w-3" /> {t("expired")}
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
                              {t("appliedDate", { date: formatDate(app.appliedAt) })}
                            </span>
                            {app.jobDeadline && (
                              <span className="flex items-center gap-1">
                                {t("deadline", { date: formatDate(app.jobDeadline) })}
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
                          {t("detailsBtn")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setWithdrawTarget(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t("withdrawBtn")}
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
                            {t("interviewTitlePrefix", { jobTitle: formatDateTime(iv.scheduledAt) })} ({t("durationMinutes", { minutes: iv.durationMinutes })})
                          </span>
                          <span className="text-ink-soft">
                            {getInterviewModeLabel(iv.mode, locale)}
                            {iv.mode === "ONSITE" && iv.location
                              ? ` • ${iv.location}`
                              : ""}
                          </span>
                          {iv.interviewerName && (
                            <span className="text-ink-soft">
                              • {t("interviewerShort", { name: iv.interviewerName })}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_STATUS_STYLES[iv.status]}`}
                          >
                            {getInterviewStatusLabel(iv.status, locale)}
                          </span>
                          {iv.mode === "ONLINE" && iv.meetingLink && (
                            <a
                              href={iv.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-strong"
                            >
                              <Video className="h-3 w-3" /> {t("joinMeeting")}
                            </a>
                          )}
                        </div>
                      </div>
                    ))}

                    {app.coverLetter && (
                      <p className="mt-3 line-clamp-2 rounded-2xl border border-line bg-canvas px-3 py-2 text-xs text-ink-soft">
                        <span className="font-semibold text-ink-soft">
                          {t("coverLetterLabel")}{" "}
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
            itemLabel={t("itemLabel")}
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
        title={t("modalTitle")}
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
              {t("closeBtn")}
            </button>
            {detail && (
              <button
                type="button"
                onClick={() => setWithdrawTarget(detail)}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                {t("withdrawFullBtn")}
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
                {t("timelineTitle")}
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
                  {t("interviewInfoModal")}
                </p>
                <div className="space-y-2.5">
                  {(interviewsByApplicationId.get(detail.id) ?? []).map((iv) => (
                    <div
                      key={iv.id}
                      className="rounded-xl border border-line bg-white p-3 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-ink">
                          🕒 {formatDateTime(iv.scheduledAt)} ({t("durationMinutes", { minutes: iv.durationMinutes })})
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${INTERVIEW_STATUS_STYLES[iv.status]}`}
                        >
                          {getInterviewStatusLabel(iv.status, locale)}
                        </span>
                      </div>
                      <p className="text-ink-soft">
                        <strong>{t("interviewMode")}</strong> {getInterviewModeLabel(iv.mode, locale)}
                        {iv.mode === "ONSITE" && iv.location
                          ? ` — ${t("interviewLocation", { location: iv.location })}`
                          : ""}
                      </p>
                      {iv.mode === "ONLINE" && iv.meetingLink && (
                        <p className="text-ink-soft">
                          <strong>Link:</strong>{" "}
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
                          <strong>{t("interviewerLabel", { name: "" })}</strong>{iv.interviewerName}
                        </p>
                      )}
                      {iv.notes && (
                        <p className="text-ink-soft">
                          <strong>{t("hrNotes")}</strong>{iv.notes}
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
                label={t("jobPosition")}
                value={detail.jobTitle}
              />
              <InfoRow
                icon={Building2}
                label={t("company")}
                value={detail.companyName}
              />
              <InfoRow
                icon={Calendar}
                label={t("submittedAt")}
                value={formatDateTime(detail.appliedAt)}
              />
              <InfoRow
                icon={Mail}
                label={t("yourContact")}
                value={detail.candidateEmail || t("notUpdated")}
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                {t("submittedCv")}
              </p>
              {detail.resumeUrl ? (
                <a
                  href={detail.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <FileText className="h-4 w-4" />
                  {t("viewCvBtn")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <p className="text-xs italic text-muted">
                  {t("noCvAttached")}
                </p>
              )}
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                {t("coverLetterTitle")}
              </p>
              {detail.coverLetter ? (
                <p className="whitespace-pre-wrap rounded-2xl border border-line bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                  {detail.coverLetter}
                </p>
              ) : (
                <p className="text-xs italic text-muted">
                  {t("noCoverLetter")}
                </p>
              )}
            </div>

            <Link
              href={jobPathFromTitle(detail.jobId, detail.jobTitle)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {t("viewJobAgain")} <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        )}
      </Modal>

      {/* Modal xác nhận rút hồ sơ */}
      <Modal
        open={!!withdrawTarget}
        onClose={() => setWithdrawTarget(null)}
        title={t("withdrawModalTitle")}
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
              {t("cancelBtn")}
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
              {t("confirmWithdrawBtn")}
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t("withdrawWarning")}</p>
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
