"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Application, ApplicationStatus } from "@/types/application";
import {
  APPLICATION_STATUS_LABELS,
  formatDateTime,
  initials,
} from "@/lib/format";
import { ApplicationStatusBadge, JobStatusBadge } from "@/components/ui/status-badge";
import { ApplicationTimeline } from "@/components/applications/ApplicationTimeline";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { toast } from "sonner";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  FileText,
  Mail,
  Phone,
  Save,
  Star,
  User,
} from "lucide-react";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "APPLIED",
  "REVIEWING",
  "SHORTLISTED",
  "ACCEPTED",
  "REJECTED",
];

export default function RecruiterApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const applicationId = params.id;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [note, setNote] = useState<string | null>(null);

  const applicationQuery = useQuery<Application>({
    queryKey: ["recruiter-application", applicationId, user?.id],
    queryFn: async () => {
      const res = await api.get<Application>(
        `/recruiter/applications/${applicationId}`,
      );
      return res.data;
    },
    enabled: Boolean(user && applicationId),
    retry: false,
  });

  const application = applicationQuery.data;
  const noteValue = note ?? application?.recruiterNote ?? "";

  const updateStatusMutation = useMutation({
    mutationFn: async (nextStatus: ApplicationStatus) => {
      const res = await api.patch<Application>(
        `/recruiter/applications/${applicationId}/status`,
        { status: nextStatus },
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        `Đã cập nhật trạng thái: ${APPLICATION_STATUS_LABELS[updated.status]}.`,
      );
      queryClient.setQueryData(
        ["recruiter-application", applicationId, user?.id],
        updated,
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

  const saveNoteMutation = useMutation({
    mutationFn: async (payload: { note: string; favorite?: boolean }) => {
      const res = await api.patch<Application>(
        `/recruiter/applications/${applicationId}/note`,
        payload,
      );
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success("Đã lưu ghi chú nội bộ.");
      setNote(null);
      queryClient.setQueryData(
        ["recruiter-application", applicationId, user?.id],
        updated,
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể lưu ghi chú."));
    },
  });

  if (applicationQuery.isLoading) {
    return <LoadingState message="Đang tải hồ sơ ứng viên..." />;
  }

  if (applicationQuery.isError || !application) {
    return (
      <div className="space-y-4">
        <Link
          href="/recruiter/applications"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách ứng viên
        </Link>
        <ErrorState
          title="Không thể tải hồ sơ"
          message={getApiErrorMessage(
            applicationQuery.error,
            "Hồ sơ không tồn tại hoặc bạn không có quyền xem.",
          )}
          onRetry={() => applicationQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <Link
            href="/recruiter/applications"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại danh sách ứng viên
          </Link>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Chi tiết hồ sơ ứng viên
          </h2>
          <p className="mt-1 text-sm text-muted">
            {application.jobTitle} • {application.companyName}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              saveNoteMutation.mutate({
                note: noteValue,
                favorite: !application.favorite,
              })
            }
            disabled={saveNoteMutation.isPending}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
              application.favorite
                ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                : "border-line bg-white text-ink-soft hover:bg-sky hover:text-brand"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${application.favorite ? "fill-amber-500 text-amber-500" : ""}`}
            />
            {application.favorite ? "Đã lưu yêu thích" : "Lưu yêu thích"}
          </button>
          <Link
            href={`/recruiter/interviews?applicationId=${application.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
          >
            <CalendarPlus className="h-3.5 w-3.5" /> Lên lịch phỏng vấn
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* Candidate card */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sky text-lg font-bold text-brand">
                {initials(application.candidateName)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-ink">
                    {application.candidateName}
                  </h3>
                  <ApplicationStatusBadge status={application.status} />
                  {application.jobStatus && (
                    <JobStatusBadge status={application.jobStatus} />
                  )}
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <InfoRow icon={Mail} label="Email" value={application.candidateEmail} />
                  <InfoRow
                    icon={Phone}
                    label="Điện thoại"
                    value={application.candidatePhone || "Chưa cập nhật"}
                  />
                  <InfoRow
                    icon={CalendarDays}
                    label="Thời điểm nộp"
                    value={formatDateTime(application.appliedAt)}
                  />
                  <InfoRow
                    icon={Briefcase}
                    label="Vị trí ứng tuyển"
                    value={application.jobTitle}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* CV + cover letter */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <FileText className="h-4 w-4 text-brand" />
              Hồ sơ đính kèm
            </h3>
            <div className="mt-3 space-y-4">
              <div>
                <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">
                  CV ứng viên
                </p>
                {application.resumeUrl ? (
                  <a
                    href={application.resumeUrl}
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
                <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">
                  Thư xin việc
                </p>
                {application.coverLetter ? (
                  <p className="whitespace-pre-wrap rounded-xl border border-line bg-canvas p-4 text-xs leading-relaxed text-ink-soft">
                    {application.coverLetter}
                  </p>
                ) : (
                  <p className="text-xs italic text-muted">
                    Ứng viên không gửi thư xin việc.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
              <User className="h-4 w-4 text-brand" />
              Tiến trình xét duyệt
            </h3>
            <ApplicationTimeline
              status={application.status}
              appliedAt={application.appliedAt}
            />
          </section>
        </div>

        <div className="space-y-5">
          {/* Status */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="text-sm font-bold text-ink">Cập nhật trạng thái</h3>
            <p className="mt-0.5 text-[11px] text-muted">
              Chuyển hồ sơ sang vòng tuyển dụng phù hợp.
            </p>
            <select
              value={application.status}
              onChange={(event) =>
                updateStatusMutation.mutate(
                  event.target.value as ApplicationStatus,
                )
              }
              disabled={updateStatusMutation.isPending}
              className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink-soft focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none disabled:opacity-60"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {APPLICATION_STATUS_LABELS[option]}
                </option>
              ))}
            </select>
          </section>

          {/* Job info */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Building2 className="h-4 w-4 text-brand" />
              Tin tuyển dụng
            </h3>
            <p className="mt-2 text-sm font-semibold text-ink">
              {application.jobTitle}
            </p>
            <p className="text-xs text-muted">{application.companyName}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/recruiter/jobs/${application.jobId}/applications`}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
              >
                <Briefcase className="h-3.5 w-3.5" /> Xem tin
              </Link>
              <Link
                href={`/recruiter/jobs/${application.jobId}/edit`}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
              >
                Chỉnh sửa tin
              </Link>
            </div>
          </section>

          {/* Internal note */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="text-sm font-bold text-ink">Ghi chú nội bộ</h3>
            <p className="mt-0.5 text-[11px] text-muted">
              Chỉ nhà tuyển dụng của công ty nhìn thấy ghi chú này.
            </p>
            <textarea
              rows={5}
              value={noteValue}
              onChange={(event) => {
                setNote(event.target.value);
              }}
              placeholder="Ví dụ: Ứng viên có 3 năm kinh nghiệm React, cần kiểm tra thêm tiếng Anh..."
              className="mt-3 w-full resize-y rounded-xl border border-line px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => saveNoteMutation.mutate({ note: noteValue })}
              disabled={saveNoteMutation.isPending}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saveNoteMutation.isPending ? "Đang lưu..." : "Lưu ghi chú"}
            </button>
          </section>
        </div>
      </div>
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
    <div className="rounded-xl border border-line bg-canvas p-2.5">
      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="mt-0.5 truncate text-xs font-semibold text-ink">{value}</p>
    </div>
  );
}
