"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Application, ApplicationPageResponse } from "@/types/application";
import type {
  Interview,
  InterviewMode,
  InterviewRequest,
  InterviewResult,
  InterviewStatus,
} from "@/types/recruiter";
import {
  INTERVIEW_MODE_LABELS,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_RESULT_STYLES,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_STATUS_STYLES,
} from "@/types/recruiter";
import { formatDateTime, initials } from "@/lib/format";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  PencilLine,
  Phone,
  RotateCcw,
  Trash2,
  User,
  Video,
  XCircle,
} from "lucide-react";

const PAGE_SIZE = 10;
const STATUS_TABS: { value: InterviewStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "SCHEDULED", label: "Đã lên lịch" },
  { value: "COMPLETED", label: "Đã phỏng vấn" },
  { value: "CANCELLED", label: "Đã hủy" },
];

const MODE_OPTIONS: InterviewMode[] = ["ONSITE", "ONLINE", "PHONE"];
const RESULT_OPTIONS: InterviewResult[] = ["PENDING", "PASS", "FAIL"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toLocalInput(iso?: string) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultSchedule() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return toLocalInput(date.toISOString());
}

interface InterviewFormState {
  applicationId: string;
  scheduledAt: string;
  durationMinutes: string;
  mode: InterviewMode;
  location: string;
  meetingLink: string;
  interviewerName: string;
  notes: string;
}

const EMPTY_FORM: InterviewFormState = {
  applicationId: "",
  scheduledAt: "",
  durationMinutes: "60",
  mode: "ONSITE",
  location: "",
  meetingLink: "",
  interviewerName: "",
  notes: "",
};

function InterviewFormModal({
  interview,
  defaultApplicationId,
  applications,
  onClose,
  onSaved,
}: {
  interview: Interview | null;
  defaultApplicationId?: string;
  applications: Application[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<InterviewFormState>(() =>
    interview
      ? {
          applicationId: interview.applicationId,
          scheduledAt: toLocalInput(interview.scheduledAt),
          durationMinutes: String(interview.durationMinutes ?? 60),
          mode: interview.mode,
          location: interview.location ?? "",
          meetingLink: interview.meetingLink ?? "",
          interviewerName: interview.interviewerName ?? "",
          notes: interview.notes ?? "",
        }
      : {
          ...EMPTY_FORM,
          applicationId: defaultApplicationId ?? "",
          scheduledAt: defaultSchedule(),
        },
  );
  const [error, setError] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: async (payload: InterviewRequest) => {
      if (interview) {
        const res = await api.put<Interview>(
          `/recruiter/interviews/${interview.id}`,
          payload,
        );
        return res.data;
      }
      const res = await api.post<Interview>("/recruiter/interviews", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success(
        interview
          ? "Đã cập nhật lịch phỏng vấn và gửi thông báo tới ứng viên."
          : "Đã tạo lịch phỏng vấn và gửi thư mời tới ứng viên.",
      );
      onSaved();
      onClose();
    },
    onError: (mutationError) => {
      setError(
        getApiErrorMessage(mutationError, "Không thể lưu lịch phỏng vấn."),
      );
    },
  });

  const update = <K extends keyof InterviewFormState>(
    key: K,
    value: InterviewFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!form.applicationId) {
      setError("Vui lòng chọn hồ sơ ứng viên.");
      return;
    }
    if (!form.scheduledAt) {
      setError("Vui lòng chọn thời gian phỏng vấn.");
      return;
    }
    if (form.mode === "ONSITE" && !form.location.trim()) {
      setError("Phỏng vấn trực tiếp cần có địa điểm.");
      return;
    }
    if (form.mode === "ONLINE" && !form.meetingLink.trim()) {
      setError("Phỏng vấn trực tuyến cần có link họp.");
      return;
    }

    const duration = Number(form.durationMinutes || "60");
    if (!Number.isFinite(duration) || duration < 15 || duration > 480) {
      setError("Thời lượng phỏng vấn phải từ 15 đến 480 phút.");
      return;
    }

    const scheduled = new Date(form.scheduledAt);
    if (Number.isNaN(scheduled.getTime())) {
      setError("Thời gian phỏng vấn không hợp lệ.");
      return;
    }

    saveMutation.mutate({
      applicationId: form.applicationId,
      scheduledAt: scheduled.toISOString(),
      durationMinutes: duration,
      mode: form.mode,
      location: form.location.trim() || undefined,
      meetingLink: form.meetingLink.trim() || undefined,
      interviewerName: form.interviewerName.trim() || undefined,
      notes: form.notes.trim() || undefined,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={interview ? "Chỉnh sửa lịch phỏng vấn" : "Tạo lịch phỏng vấn"}
      description="Chọn ứng viên, thời gian và hình thức phỏng vấn."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-soft">
            Hồ sơ ứng viên <span className="text-rose-500">*</span>
          </label>
          <select
            value={form.applicationId}
            onChange={(event) => update("applicationId", event.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          >
            <option value="">Chọn ứng viên</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.candidateName} — {app.jobTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Thời gian <span className="text-rose-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(event) => update("scheduledAt", event.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Thời lượng (phút)
            </label>
            <input
              type="number"
              min={15}
              max={480}
              value={form.durationMinutes}
              onChange={(event) =>
                update("durationMinutes", event.target.value)
              }
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-soft">
            Hình thức <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {MODE_OPTIONS.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => update("mode", mode)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-semibold transition",
                  form.mode === mode
                    ? "border-brand bg-brand-soft text-brand-strong"
                    : "border-line bg-white text-ink-soft hover:bg-sky",
                )}
              >
                {INTERVIEW_MODE_LABELS[mode]}
              </button>
            ))}
          </div>
        </div>

        {form.mode !== "ONLINE" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Địa điểm {form.mode === "ONSITE" && <span className="text-rose-500">*</span>}
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Ví dụ: Tầng 5, Tòa nhà ABC, Hà Nội"
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
        )}

        {form.mode !== "ONSITE" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Link họp {form.mode === "ONLINE" && <span className="text-rose-500">*</span>}
            </label>
            <input
              type="url"
              value={form.meetingLink}
              onChange={(event) => update("meetingLink", event.target.value)}
              placeholder="https://meet.google.com/..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-soft">
            Người phỏng vấn
          </label>
          <input
            type="text"
            value={form.interviewerName}
            onChange={(event) => update("interviewerName", event.target.value)}
            placeholder="Tên người phỏng vấn / hội đồng"
            className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-soft">
            Ghi chú
          </label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Nội dung cần chuẩn bị, câu hỏi dự kiến..."
            className="w-full resize-y rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {saveMutation.isPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            {interview ? "Lưu thay đổi" : "Tạo lịch"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function InterviewResultBadge({
  status,
  result,
}: {
  status: InterviewStatus;
  result: InterviewResult;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
          INTERVIEW_STATUS_STYLES[status],
        )}
      >
        {INTERVIEW_STATUS_LABELS[status]}
      </span>
      {status === "COMPLETED" && (
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold",
            INTERVIEW_RESULT_STYLES[result],
          )}
        >
          {INTERVIEW_RESULT_LABELS[result]}
        </span>
      )}
    </div>
  );
}

function InterviewsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const applicationIdParam = searchParams.get("applicationId") ?? undefined;

  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<InterviewStatus | "">("");
  const [modalOpen, setModalOpen] = useState(Boolean(applicationIdParam));
  const [editing, setEditing] = useState<Interview | null>(null);

  const interviewsQuery = useQuery<{
    content: Interview[];
    totalElements?: number;
    totalPages?: number;
  }>({
    queryKey: ["recruiter-interviews", user?.id, status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get(
        `/recruiter/interviews?${params.toString()}`,
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const applicationsQuery = useQuery<ApplicationPageResponse>({
    queryKey: ["recruiter-applications", "interview-options", user?.id],
    queryFn: async () => {
      const res = await api.get<ApplicationPageResponse>(
        "/recruiter/applications?size=50",
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const prefillApplicationQuery = useQuery<Application>({
    queryKey: ["recruiter-application", applicationIdParam, user?.id],
    queryFn: async () => {
      const res = await api.get<Application>(
        `/recruiter/applications/${applicationIdParam}`,
      );
      return res.data;
    },
    enabled: Boolean(user && applicationIdParam),
    retry: false,
  });

  const applications = useMemo(() => {
    const base = applicationsQuery.data?.content ?? [];
    const extra = prefillApplicationQuery.data;
    if (extra && !base.some((app) => app.id === extra.id)) {
      return [extra, ...base];
    }
    return base;
  }, [applicationsQuery.data?.content, prefillApplicationQuery.data]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["recruiter-interviews"] });
    queryClient.invalidateQueries({ queryKey: ["recruiter-dashboard"] });
  };

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      nextStatus,
      result,
    }: {
      id: string;
      nextStatus: InterviewStatus;
      result?: InterviewResult;
    }) => {
      const res = await api.patch<Interview>(
        `/recruiter/interviews/${id}/status`,
        { status: nextStatus, result },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("Đã cập nhật trạng thái lịch phỏng vấn.");
      invalidate();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật lịch phỏng vấn."),
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/recruiter/interviews/${id}`);
    },
    onSuccess: () => {
      toast.success("Đã xóa lịch phỏng vấn.");
      invalidate();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xóa lịch phỏng vấn."));
    },
  });

  const interviews = interviewsQuery.data?.content ?? [];
  const totalElements = interviewsQuery.data?.totalElements ?? 0;
  const totalPages = interviewsQuery.data?.totalPages ?? 0;

  const handleDelete = (interview: Interview) => {
    if (
      window.confirm(
        `Xóa lịch phỏng vấn của ${interview.candidateName}? Thao tác này không thể hoàn tác.`,
      )
    ) {
      deleteMutation.mutate(interview.id);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (interview: Interview) => {
    setEditing(interview);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Lịch phỏng vấn
          </h2>
          <p className="mt-1 text-sm text-muted">
            Lên lịch, theo dõi và ghi nhận kết quả phỏng vấn ứng viên.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.22)] transition hover:bg-brand-strong"
        >
          <CalendarPlus className="h-4 w-4" /> Tạo lịch phỏng vấn
        </button>
      </div>

      {applicationIdParam && !prefillApplicationQuery.isLoading && (
        <div className="rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-xs text-brand-strong">
          Đang lên lịch cho hồ sơ được chọn từ trang ứng viên. Chọn thời gian và
          hình thức rồi bấm <strong>Tạo lịch</strong>.
        </div>
      )}

      <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(0);
              }}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                status === tab.value
                  ? "bg-brand text-white"
                  : "text-ink-soft hover:bg-sky",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {interviewsQuery.isLoading ? (
        <LoadingState message="Đang tải lịch phỏng vấn..." />
      ) : interviewsQuery.isError ? (
        <ErrorState
          title="Không thể tải lịch phỏng vấn"
          message={getApiErrorMessage(
            interviewsQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => interviewsQuery.refetch()}
        />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={
            status ? "Không có lịch phỏng vấn phù hợp" : "Chưa có lịch phỏng vấn"
          }
          description={
            status
              ? "Hãy thử chọn trạng thái khác."
              : "Tạo lịch phỏng vấn để không bỏ lỡ ứng viên tiềm năng."
          }
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              Tạo lịch phỏng vấn
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="space-y-3">
            {interviews.map((interview) => (
              <article
                key={interview.id}
                className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky text-sm font-bold text-brand">
                      {initials(interview.candidateName)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-ink">
                          {interview.candidateName}
                        </h3>
                        <InterviewResultBadge
                          status={interview.status}
                          result={interview.result}
                        />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {interview.jobTitle}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span className="flex items-center gap-1 font-semibold text-brand">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(interview.scheduledAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          {interview.mode === "ONLINE" ? (
                            <Video className="h-3 w-3" />
                          ) : (
                            <MapPin className="h-3 w-3" />
                          )}
                          {INTERVIEW_MODE_LABELS[interview.mode]}
                          {interview.mode === "ONSITE" && interview.location
                            ? ` • ${interview.location}`
                            : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {interview.durationMinutes} phút
                        </span>
                        {interview.interviewerName && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {interview.interviewerName}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-muted">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {interview.candidateEmail}
                        </span>
                        {interview.candidatePhone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {interview.candidatePhone}
                          </span>
                        )}
                        {interview.meetingLink && (
                          <a
                            href={interview.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 font-semibold text-brand hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Link họp
                          </a>
                        )}
                        <Link
                          href={`/recruiter/applications/${interview.applicationId}`}
                          className="flex items-center gap-1 font-semibold text-brand hover:underline"
                        >
                          <FileText className="h-3 w-3" />
                          Xem hồ sơ
                        </Link>
                      </div>
                      {interview.notes && (
                        <p className="mt-2 whitespace-pre-wrap rounded-lg bg-canvas px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
                          {interview.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {interview.status === "SCHEDULED" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            statusMutation.mutate({
                              id: interview.id,
                              nextStatus: "COMPLETED",
                              result: "PENDING",
                            })
                          }
                          disabled={statusMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Đã phỏng vấn
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            statusMutation.mutate({
                              id: interview.id,
                              nextStatus: "CANCELLED",
                            })
                          }
                          disabled={statusMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Hủy
                        </button>
                      </>
                    )}

                    {interview.status === "COMPLETED" && (
                      <select
                        value={interview.result}
                        onChange={(event) =>
                          statusMutation.mutate({
                            id: interview.id,
                            nextStatus: "COMPLETED",
                            result: event.target.value as InterviewResult,
                          })
                        }
                        disabled={statusMutation.isPending}
                        className="rounded-lg border border-line bg-white px-2 py-1.5 text-[10.5px] font-semibold text-ink-soft focus:border-brand focus:outline-none disabled:opacity-60"
                        aria-label="Kết quả phỏng vấn"
                      >
                        {RESULT_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {INTERVIEW_RESULT_LABELS[option]}
                          </option>
                        ))}
                      </select>
                    )}

                    {interview.status === "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({
                            id: interview.id,
                            nextStatus: "SCHEDULED",
                          })
                        }
                        disabled={statusMutation.isPending}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:bg-sky disabled:opacity-60"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Mở lại
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEdit(interview)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
                    >
                      <PencilLine className="h-3.5 w-3.5" /> Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(interview)}
                      disabled={deleteMutation.isPending}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Xóa
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            itemLabel="lịch"
            onChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}

      {modalOpen && (
        <InterviewFormModal
          interview={editing}
          defaultApplicationId={applicationIdParam}
          applications={applications}
          onClose={() => setModalOpen(false)}
          onSaved={invalidate}
        />
      )}
    </div>
  );
}

export default function RecruiterInterviewsPage() {
  return (
    <Suspense fallback={<LoadingState message="Đang tải lịch phỏng vấn..." />}>
      <InterviewsContent />
    </Suspense>
  );
}
