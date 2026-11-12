"use client";

import { Suspense, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Job, PageResponse } from "@/types/job";
import { Application } from "@/types/application";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CvSummary } from "@/types/cv";
import type { CoverLetterResponse } from "@/types/cover-letter";
import {
  formatSalary,
  formatDate,
  isJobOpen,
  getJobTypeLabel,
  daysUntil,
  initials,
} from "@/lib/format";
import { translateCategory, translateLocation } from "@/lib/job-categories";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { JobCard } from "@/components/jobs/JobCard";
import { JobContent } from "@/components/jobs/JobContent";
import {
  Building2,
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  Send,
  Upload,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Users,
  Loader2,
  Globe,
  Share2,
  Bookmark,
  CalendarDays,
  Sparkles,
  Wand2,
  ArrowRight,
  Info,
} from "lucide-react";
import Link from "next/link";
import { useSavedJobs } from "@/lib/saved-jobs";
import { coverLetterApi } from "@/lib/cover-letters";
import { companyPath, idFromParam } from "@/lib/urls";

/** Chỉ cho phép chuyển hướng tới URL http(s) lấy từ nguồn nhập tin. */
function safeExternalUrl(value?: string | null) {
  if (!value) return null;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function JobDetailContent() {
  const t = useTranslations("jobDetail");
  const { locale } = useLanguage();
  const params = useParams<{ id: string }>();
  // URL có thể là /jobs/<slug>-<uuid>; API vẫn cần uuid.
  const jobId = idFromParam(params.id);
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [cvSource, setCvSource] = useState<"template" | "upload" | "profile">(
    "template",
  );
  const [coverLetter, setCoverLetter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [cvExporting, setCvExporting] = useState(false);

  const { isSaved, toggle: toggleSaved } = useSavedJobs();
  const saved = isSaved(jobId);

  const isCandidate = user?.role === "ROLE_CANDIDATE";

  const jobQuery = useQuery({
    queryKey: ["job-detail", jobId],
    queryFn: async () => {
      const res = await api.get<Job>(`/public/jobs/${jobId}`);
      return res.data;
    },
    retry: false,
  });

  const job = jobQuery.data;

  // CV hiện tại trong hồ sơ ứng viên
  const profileQuery = useQuery({
    queryKey: ["candidate-profile", user?.id],
    queryFn: async () => {
      const res = await api.get<{ resumeUrl?: string }>("/candidate/profile");
      return res.data;
    },
    enabled: isCandidate,
    retry: false,
  });

  // CV do ứng viên tạo trên FindWork
  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    enabled: isCandidate,
    retry: false,
  });

  // Thư xin việc đã lưu (để chọn khi nộp đơn)
  const coverLettersQuery = useQuery<CoverLetterResponse[]>({
    queryKey: ["cover-letters", "apply-select"],
    queryFn: async () => {
      const res = await coverLetterApi.list({ page: 0, size: 50 });
      return res.data.content;
    },
    enabled: isCandidate,
    retry: false,
  });

  const [selectedCoverLetterId, setSelectedCoverLetterId] = useState("");

  // Kiểm tra đã ứng tuyển chưa
  const applicationQuery = useQuery({
    queryKey: ["my-application", jobId, user?.id],
    queryFn: async (): Promise<Application | null> => {
      try {
        const res = await api.get<Application>(
          `/candidate/applications/job/${jobId}`,
        );
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: isCandidate,
    retry: false,
  });

  const existingApplication = applicationQuery.data;

  // Việc làm tương tự
  const similarQuery = useQuery({
    queryKey: ["similar-jobs", jobId, job?.skills?.[0], job?.title],
    queryFn: async () => {
      const keyword =
        job?.skills?.[0] || job?.title?.split(" ").slice(0, 2).join(" ") || "";
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      params.append("size", "3");
      const res = await api.get<PageResponse<Job>>(
        `/public/jobs?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!job,
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      const payload: {
        jobId: string;
        cvId?: string;
        resumeUrl?: string;
        coverLetter: string;
      } = {
        jobId,
        coverLetter: coverLetter.trim(),
      };

      if (cvSource === "template" && selectedCvId) {
        payload.cvId = selectedCvId;
        if (resumeUrl.trim()) {
          payload.resumeUrl = resumeUrl.trim();
        }
      } else if (cvSource === "upload" && resumeUrl.trim()) {
        payload.resumeUrl = resumeUrl.trim();
      } else if (profileQuery.data?.resumeUrl) {
        payload.resumeUrl = profileQuery.data.resumeUrl.trim();
      } else if (selectedCvId) {
        payload.cvId = selectedCvId;
      }

      const res = await api.post<Application>(
        "/candidate/applications",
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success(t("applySuccessToast"));
      setIsApplyModalOpen(false);
      setCoverLetter("");
      queryClient.invalidateQueries({ queryKey: ["my-application", jobId] });
      queryClient.invalidateQueries({ queryKey: ["candidate-applications"] });
      queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      queryClient.invalidateQueries({ queryKey: ["job-detail", jobId] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t("applyErrorToast")));
    },
  });

  const openApplyModal = () => {
    if (!user) {
      toast.error(t("loginRequiredToast"));
      router.push(`/login?redirect=${encodeURIComponent(`/jobs/${params.id}`)}`);
      return;
    }
    if (!isCandidate) {
      toast.error(t("candidateOnlyToast"));
      return;
    }
    setUploadedFileName("");
    if (cvsQuery.data && cvsQuery.data.length > 0) {
      const defaultCvId = selectedCvId || cvsQuery.data[0].id;
      setSelectedCvId(defaultCvId);
      setCvSource("template");
      setResumeUrl("");
    } else if (profileQuery.data?.resumeUrl) {
      setCvSource("profile");
      setResumeUrl(profileQuery.data.resumeUrl);
    } else {
      setCvSource("upload");
      setResumeUrl("");
    }
    setSelectedCoverLetterId("");
    setCoverLetter("");
    setIsApplyModalOpen(true);
  };

  const handleUploadCv = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("fileTooLargeToast"));
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<{ fileUrl: string; fileName?: string }>(
        "/storage/upload?folder=resumes",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      setResumeUrl(res.data.fileUrl);
      setUploadedFileName(file.name);
      setCvSource("upload");
      toast.success(t("uploadSuccessToast"));
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("uploadErrorToast")));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleUseCv = async () => {
    const cv = cvsQuery.data?.find((item) => item.id === selectedCvId);
    if (!cv) {
      toast.error(t("selectCvFirstToast"));
      return;
    }

    setCvExporting(true);
    try {
      const res = await api.post<{ fileUrl: string }>(
        `/cv/${cv.id}/sync-profile`,
      );
      setResumeUrl(res.data.fileUrl);
      setCvSource("template");
      queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(
        t("cvSelectedAndSyncedToast", { name: cv.name }),
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("cvAttachErrorToast")));
    } finally {
      setCvExporting(false);
    }
  };

  const handleApply = (event: React.FormEvent) => {
    event.preventDefault();
    const hasTemplateCv = cvSource === "template" && !!selectedCvId;
    const hasUploadedCv = cvSource === "upload" && !!resumeUrl.trim();
    const hasProfileCv =
      cvSource === "profile" && !!profileQuery.data?.resumeUrl;

    if (!hasTemplateCv && !hasUploadedCv && !hasProfileCv) {
      toast.error(t("cvMissingToast"));
      return;
    }
    applyMutation.mutate();
  };

  const handleToggleSaved = () => {
    if (!job) return;
    const nowSaved = toggleSaved(job);
    toast.success(nowSaved ? t("savedToast") : t("unsavedToast"));
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = {
      title: job?.title ? `${job.title} — ${companyName}` : t("jobs"),
      text: job?.title ? `${job.title}` : undefined,
      url,
    };

    try {
      if (typeof navigator.share === "function") {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success(t("shareCopiedToast"));
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        toast.success(t("shareCopiedToast"));
      } catch {
        toast.error(t("shareErrorToast"));
      }
    }
  };

  if (jobQuery.isLoading || authLoading) {
    return <LoadingState message={t("loading")} />;
  }

  if (jobQuery.isError || !job) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          title={t("notFoundTitle")}
          message={getApiErrorMessage(jobQuery.error, t("notFoundDesc"))}
          onRetry={() => jobQuery.refetch()}
        />
        <div className="mt-4 text-center">
          <Link
            href="/jobs"
            className="text-sm font-semibold text-brand hover:underline"
          >
            {t("backToJobs")}
          </Link>
        </div>
      </div>
    );
  }

  const companyName = job.company?.name || t("defaultCompany");
  const open = isJobOpen(job);
  const remainingDays = daysUntil(job.deadline);
  const applied = !!existingApplication;
  const similarJobs = (similarQuery.data?.content ?? []).filter(
    (item) => item.id !== job.id,
  );
  const isExternal = job.canApplyInternally === false;
  const sourceApplyUrl = isExternal ? safeExternalUrl(job.sourceUrl) : null;

  return (
    <div className="cl-container space-y-6 pb-28 pt-6 lg:pb-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-brand">
          {t("home")}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/jobs" className="hover:text-brand">
          {t("jobs")}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="line-clamp-1 max-w-[280px] font-medium text-ink-soft">
          {job.title}
        </span>
      </nav>

      {/* Cảnh báo trạng thái */}
      {!open && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {t("closedTitle")}
            </p>
            <p className="text-xs text-amber-700">
              {job.status === "CLOSED"
                ? t("closedReason")
                : job.status === "EXPIRED" ||
                    remainingDays === null ||
                    remainingDays < 0
                  ? t("expiredReason")
                  : t("pausedReason")}{" "}
              {t("closedDesc")}
            </p>
          </div>
        </div>
      )}

      {isExternal && open && (
        <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky px-4 py-3 text-xs text-brand-strong">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{t("externalBadge")}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              {sourceApplyUrl
                ? t("externalApplyHint")
                : t("externalApplyMissing")}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="cl-card flex flex-col justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center">
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5 text-xl font-bold text-brand sm:h-20 sm:w-20">
            {job.company?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={job.company.logoUrl}
                alt={companyName}
                className="h-full w-full object-contain"
              />
            ) : (
              <Building2 className="h-8 w-8 text-brand" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {job.title}
              </h1>
              {!open && <JobStatusBadge status={job.status} />}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {job.company?.id ? (
                <Link
                  href={companyPath(job.company)}
                  className="text-sm font-medium text-ink-soft transition hover:text-brand hover:underline"
                >
                  {companyName}
                </Link>
              ) : (
                <p className="text-sm font-medium text-ink-soft">{companyName}</p>
              )}
              {job.category && (
                <Link
                  href={`/jobs?category=${encodeURIComponent(job.category)}`}
                  className="inline-flex items-center rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-semibold text-brand-strong transition hover:bg-sky"
                >
                  {translateCategory(job.category, locale)}
                </Link>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                <DollarSign className="h-4 w-4" />
                {formatSalary(job, locale)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-muted" />
                {job.location ? translateLocation(job.location, locale) : t("nationwide")}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="h-4 w-4 text-muted" />
                {getJobTypeLabel(job.jobType, locale)}
              </span>
              {job.experience && (
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted" />
                  {job.experience}
                </span>
              )}
              {job.level && (
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-muted" />
                  {job.level}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-muted" />
                {job.deadline
                  ? t("deadlineLabel", { date: formatDate(job.deadline) })
                  : t("continuousHiring")}
              </span>
              {typeof job.applicationCount === "number" &&
                job.applicationCount > 0 && (
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted" />
                    {t("applicantsCount", { count: job.applicationCount })}
                  </span>
                )}
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4 text-muted" />
                {t("postedDate", { date: formatDate(job.createdAt) })}
              </span>
            </div>
          </div>
        </div>

        <div className="hidden shrink-0 md:block md:w-52">
          {isExternal && open ? (
            sourceApplyUrl ? (
              <a
                href={sourceApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3 py-3.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                {t("externalApplyBtn")}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-200 px-3 py-3.5 text-sm font-semibold text-slate-500"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                {t("externalApplyUnavailableBtn")}
              </button>
            )
          ) : applied ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {t("appliedBadge")}
              </div>
              <Link
                href="/candidate/applications"
                className="text-center text-xs font-semibold text-brand hover:underline"
              >
                {t("trackApplication")}
              </Link>
            </div>
          ) : (
            <button
              onClick={openApplyModal}
              disabled={!open}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="h-4 w-4" />
              {open ? t("applyNowBtn") : t("expiredBtn")}
            </button>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleToggleSaved}
              aria-pressed={saved}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                saved
                  ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                  : "border-line bg-white text-ink-soft hover:border-brand/40 hover:bg-sky hover:text-brand"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`}
              />
              {saved ? t("savedBtn") : t("saveBtn")}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-2 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              <Share2 className="h-3.5 w-3.5" />
              {t("shareBtn")}
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">
            {t("postedDay", { date: formatDate(job.createdAt) })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Nội dung chi tiết */}
        <div className="space-y-5 lg:col-span-2">
          <section className="cl-card p-6 sm:p-7">
            <SectionHeading icon={FileText} title={t("jobDescTitle")} />
            <JobContent text={job.description} className="mt-4" />
          </section>

          {job.requirements && (
            <section className="cl-card p-6 sm:p-7">
              <SectionHeading icon={CheckCircle2} title={t("requirementsTitle")} />
              <JobContent text={job.requirements} className="mt-4" />
            </section>
          )}

          {job.benefits && (
            <section className="cl-card p-6 sm:p-7">
              <SectionHeading icon={Sparkles} title={t("benefitsTitle")} />
              <JobContent text={job.benefits} className="mt-4" />
            </section>
          )}

          {(job.experience ||
            job.level ||
            job.education ||
            job.quantity ||
            job.workMode) && (
            <section className="cl-card p-6 sm:p-7">
              <SectionHeading icon={Briefcase} title={t("generalInfoTitle")} />
              <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {job.experience && (
                  <InfoTile label={t("experienceLabel")} value={job.experience} />
                )}
                {job.level && <InfoTile label={t("levelLabel")} value={job.level} />}
                {job.education && (
                  <InfoTile label={t("educationLabel")} value={job.education} />
                )}
                {job.quantity && (
                  <InfoTile
                    label={t("quantityLabel")}
                    value={t("quantityValue", { count: job.quantity })}
                  />
                )}
                {job.workMode && (
                  <InfoTile label={t("workModeLabel")} value={job.workMode} />
                )}
              </dl>
            </section>
          )}

          {job.skills && job.skills.length > 0 && (
            <section className="cl-card p-6 sm:p-7">
              <SectionHeading icon={Wand2} title={t("skillsTitle")} />
              <div className="mt-4 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Link
                    key={skill}
                    href={`/jobs?skill=${encodeURIComponent(skill)}`}
                    className="rounded-full border border-brand/15 bg-sky px-3 py-1 text-xs font-semibold text-brand-strong transition hover:border-brand/40 hover:bg-brand-soft"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Việc làm tương tự */}
          {similarJobs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-ink">{t("similarJobsTitle")}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {similarJobs.map((item) => (
                  <JobCard key={item.id} job={item} variant="box" />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar công ty */}
        <aside className="space-y-5 self-start lg:sticky lg:top-24">
          <div className="cl-card space-y-4 p-5">
            <h3 className="text-sm font-bold text-ink">{t("companyInfoTitle")}</h3>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1 text-sm font-bold text-brand">
                {job.company?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={job.company.logoUrl}
                    alt={companyName}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  initials(companyName)
                )}
              </div>
              <div className="min-w-0">
                {job.company?.id ? (
                  <Link
                    href={companyPath(job.company)}
                    className="block truncate text-sm font-bold text-ink transition hover:text-brand"
                  >
                    {companyName}
                  </Link>
                ) : (
                  <p className="block truncate text-sm font-bold text-ink">
                    {companyName}
                  </p>
                )}
                {job.company?.location && (
                  <p className="flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{translateLocation(job.company.location, locale)}</span>
                  </p>
                )}
              </div>
            </div>

            <p className="line-clamp-4 text-xs leading-relaxed text-ink-soft">
              {job.company?.description || t("noCompanyDesc")}
            </p>

            {job.company?.id && (
              <Link                    href={companyPath(job.company)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-brand/25 bg-sky px-3 py-2 text-xs font-semibold text-brand-strong transition hover:border-brand/50 hover:bg-brand-soft"
              >
                <Building2 className="h-3.5 w-3.5" />
                {t("viewCompanyPage")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}

            {job.company?.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                {t("companyWebsite")}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="cl-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky text-brand">
                <FileText className="h-4 w-4" />
              </span>
              {t("tipsTitle")}
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-soft">
              <li>{t("tip1")}</li>
              <li>{t("tip2")}</li>
              <li>{t("tip3")}</li>
            </ul>
            {isCandidate && (
              <Link
                href="/candidate/profile"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                {t("updateProfileLink")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </aside>
      </div>

      {/* Thanh hành động cố định trên mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[1140px] items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSaved}
            aria-pressed={saved}
            aria-label={saved ? t("unsaveAria") : t("saveAria")}
            className={`flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl border text-[10px] font-semibold transition ${
              saved
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-line bg-white text-ink-soft"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            {saved ? t("savedBtn") : t("saveShort")}
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={t("shareAria")}
            className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-white text-[10px] font-semibold text-ink-soft transition hover:bg-sky"
          >
            <Share2 className="h-4 w-4" />
            {t("shareBtn")}
          </button>
          {isExternal && open ? (
            sourceApplyUrl ? (
              <a
                href={sourceApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                {t("externalApplyShort")}
              </a>
            ) : (
              <div className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-200 px-3 text-xs font-semibold text-slate-500">
                <ExternalLink className="h-4 w-4 shrink-0" />
                {t("externalApplyUnavailableBtn")}
              </div>
            )
          ) : applied ? (
            <Link
              href="/candidate/applications"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t("appliedBadge")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={openApplyModal}
              disabled={!open}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="h-4 w-4" />
              {open ? t("applyNowBtn") : t("expiredShort")}
            </button>
          )}
        </div>
      </div>

      {/* Modal ứng tuyển */}
      <Modal
        open={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title={t("applyModalTitle")}
        description={`${job.title} — ${companyName}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky"
            >
              {t("cancelBtn")}
            </button>
            <button
              type="submit"
              form="apply-form"
              disabled={applyMutation.isPending || uploading}
              className="flex items-center gap-2 rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
            >
              {applyMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {applyMutation.isPending ? t("submittingBtn") : t("submitBtn")}
            </button>
          </>
        }
      >
        <form
          id="apply-form"
          onSubmit={handleApply}
          className="space-y-4 text-sm"
        >
          {/* Trạng thái CV đang được chọn để gửi đi */}
          {(() => {
            const selectedTemplateCv = cvsQuery.data?.find(
              (item) => item.id === selectedCvId,
            );
            if (cvSource === "template" && selectedTemplateCv) {
              return (
                <div className="flex items-start justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold text-emerald-900">
                        {t("submitWithTemplateCv")}{" "}
                        <span className="underline">
                          {selectedTemplateCv.name}
                          {selectedTemplateCv.targetPosition
                            ? ` — ${selectedTemplateCv.targetPosition}`
                            : ""}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-emerald-700">
                        {t("submitWithTemplateCvHint")}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/cv/${selectedTemplateCv.id}`}
                    className="shrink-0 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    {t("editCvBtn")}
                  </Link>
                </div>
              );
            }
            if (cvSource === "upload" && resumeUrl) {
              return (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {t("submitWithUploadedCv")}{" "}
                      <strong>{uploadedFileName || "CV PDF"}</strong>
                    </span>
                  </div>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 font-semibold underline"
                  >
                    {t("viewFile")}
                  </a>
                </div>
              );
            }
            if (profileQuery.data?.resumeUrl) {
              return (
                <div className="flex items-start justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {t("usingProfileCv")}{" "}
                      <a
                        href={profileQuery.data.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold underline"
                      >
                        {t("viewCurrentCv")}
                      </a>
                    </span>
                  </div>
                </div>
              );
            }
            return null;
          })()}

          {/* Phần chọn CV */}
          <div className="rounded-xl border border-line bg-white p-4 space-y-3">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <FileText className="h-4 w-4 text-brand" />
              {t("chooseCvTitle")}
            </p>

            {isCandidate && (
              <>
                {cvsQuery.isLoading ? (
                  <p className="text-xs text-muted">{t("loadingCvs")}</p>
                ) : cvsQuery.data && cvsQuery.data.length > 0 ? (
                  <div
                    onClick={() => setCvSource("template")}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      cvSource === "template"
                        ? "border-brand bg-sky/40 ring-1 ring-brand/20"
                        : "border-line bg-white hover:border-brand/40"
                    }`}
                  >
                    <label className="mb-2 flex cursor-pointer items-center gap-2 text-xs font-bold text-ink">
                      <input
                        type="radio"
                        name="cvSource"
                        checked={cvSource === "template"}
                        onChange={() => setCvSource("template")}
                        className="h-3.5 w-3.5 accent-brand"
                      />
                      {t("useTemplateCvOption")}
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        value={selectedCvId}
                        onChange={(event) => {
                          setSelectedCvId(event.target.value);
                          setCvSource("template");
                          setResumeUrl("");
                        }}
                        aria-label="Chọn CV trên FindWork"
                        className="min-w-0 flex-1 rounded-xl border border-line bg-white p-2 text-xs text-ink shadow-[0_1px_2px_rgba(15,23,42,0.04)] focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
                      >
                        {cvsQuery.data.map((cv) => (
                          <option key={cv.id} value={cv.id}>
                            {cv.name}
                            {cv.targetPosition ? ` — ${cv.targetPosition}` : ""}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleUseCv}
                        disabled={cvExporting || !selectedCvId}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                      >
                        {cvExporting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <FileText className="h-3.5 w-3.5" />
                        )}
                        {cvExporting
                          ? t("syncing")
                          : t("syncCvToProfileBtn")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted">
                    {t("noCvPrefix")}{" "}
                    <Link
                      href="/cv/create"
                      className="font-semibold text-brand hover:underline"
                    >
                      {t("createCvNow")}
                    </Link>{" "}
                    {t("orUploadBelow")}
                  </p>
                )}

                {profileQuery.data?.resumeUrl && (
                  <div
                    onClick={() => {
                      setCvSource("profile");
                      setResumeUrl(profileQuery.data?.resumeUrl || "");
                    }}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      cvSource === "profile"
                        ? "border-brand bg-sky/40 ring-1 ring-brand/20"
                        : "border-line bg-white hover:border-brand/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ink">
                        <input
                          type="radio"
                          name="cvSource"
                          checked={cvSource === "profile"}
                          onChange={() => {
                            setCvSource("profile");
                            setResumeUrl(profileQuery.data?.resumeUrl || "");
                          }}
                          className="h-3.5 w-3.5 accent-brand"
                        />
                        {t("useProfileCvOption")}
                      </label>
                      <a
                        href={profileQuery.data.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        {t("viewPdf")}
                      </a>
                    </div>
                  </div>
                )}

                <Link
                  href="/tools/cover-letter"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                >
                  <Wand2 className="h-3 w-3" /> {t("aiCoverLetterLink")}
                </Link>
              </>
            )}

            {!isCandidate && (
              <p className="text-xs text-muted">
                {t("loginCandidateNotice")}
              </p>
            )}

            {/* Tải CV từ máy tính */}
            <div className="pt-3 border-t border-line">
              <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                {t("uploadFromPcLabel")}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleUploadCv}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {uploading ? t("uploading") : t("uploadBtn")}
                </button>
                <span className="text-[11px] text-muted">
                  {t("uploadHint")}
                </span>
              </div>
            </div>
          </div>

          {/* Chọn thư xin việc đã lưu */}
          {coverLettersQuery.data && coverLettersQuery.data.length > 0 && (
            <div className="mb-3">
              <label
                htmlFor="select-cover-letter"
                className="mb-1 block font-medium text-ink-soft"
              >
                {t("selectSavedLetterLabel")}
              </label>
              <select
                id="select-cover-letter"
                value={selectedCoverLetterId}
                onChange={(e) => {
                  const id = e.target.value;
                  const letter =
                    coverLettersQuery.data?.find((l) => l.id === id);
                  setSelectedCoverLetterId(id);
                  if (letter) setCoverLetter(letter.content);
                }}
                className="cl-input text-xs"
              >
                <option value="">{t("selectSavedLetterDefault")}</option>
                {coverLettersQuery.data.map((letter) => (
                  <option key={letter.id} value={letter.id}>
                    {letter.title} ({letter.position} — {letter.companyName})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-muted">
                {t("selectSavedLetterHint")}
              </p>
            </div>
          )}

          {/* Thư giới thiệu */}
          <div>
            <label
              htmlFor="cover-letter"
              className="mb-1 block font-medium text-ink-soft"
            >
              {t("coverLetterLabel")}
            </label>
            <textarea
              id="cover-letter"
              rows={5}
              maxLength={5000}
              placeholder={t("coverLetterPlaceholder")}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full resize-none rounded-xl border border-line p-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
            />
            <p className="mt-1 text-right text-[11px] text-muted">
              {t("charCount", { count: coverLetter.length })}
            </p>
          </div>

          {/* Cảnh báo an toàn khi ứng tuyển trên hệ thống FindWork */}
          <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-800">
            <p className="mb-1.5 flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4" />
              {t("safetyTitle")}
            </p>
            <p className="leading-relaxed">
              {t("safetyDesc")}
            </p>
            <p className="mt-1.5 leading-relaxed">
              <span className="font-semibold">{t("learnMore")}</span>{" "}
              <Link
                href="/career-guide"
                className="underline text-brand hover:text-brand-strong"
              >
                {t("scamGuide")}
              </Link>
            </p>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}) {
  return (
    <h2 className="flex items-center gap-2 text-base font-bold text-ink">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-brand">
        <Icon className="h-4 w-4" />
      </span>
      {title}
    </h2>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-canvas px-3.5 py-2.5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense
      fallback={<LoadingState message="Đang nạp dữ liệu việc làm..." />}
    >
      <JobDetailContent />
    </Suspense>
  );
}
