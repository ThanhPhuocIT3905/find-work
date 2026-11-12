"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import {
  SeekerProfile,
  SeekerProfileRequest,
  FileUploadResponse,
} from "@/types/candidate";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";
import type { User as AccountUser } from "@/types/auth";
import { toast } from "sonner";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  User,
  Briefcase,
  Phone,
  FileText,
  Upload,
  CheckCircle2,
  X,
  ExternalLink,
  Loader2,
  Sparkles,
  Lightbulb,
  Mail,
  ArrowRight,
  Camera,
} from "lucide-react";

type FieldErrors = Partial<
  Record<"fullName" | "phone" | "title" | "bio" | "resumeUrl", string>
>;

const PHONE_PATTERN = /^[0-9+\s().-]{9,20}$/;
const URL_PATTERN = /^https?:\/\/.+/i;

function splitSkills(input: string): string[] {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function CandidateProfileForm({
  initialProfile,
}: {
  initialProfile: SeekerProfile;
}) {
  const t = useTranslations("candidateProfile");
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(
    initialProfile.fullName || user?.fullName || "",
  );
  const [phone, setPhone] = useState(initialProfile.phone || "");
  const [title, setTitle] = useState(initialProfile.title || "");
  const [bio, setBio] = useState(initialProfile.bio || "");
  const [resumeUrl, setResumeUrl] = useState(initialProfile.resumeUrl || "");
  const [skills, setSkills] = useState<string[]>(initialProfile.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const mergedSkills = useMemo(() => {
    const extra = splitSkills(skillInput).filter(
      (item) =>
        !skills.some((skill) => skill.toLowerCase() === item.toLowerCase()),
    );
    return [...skills, ...extra];
  }, [skills, skillInput]);

  const completion = useMemo(() => {
    const checks = [
      { label: t("checkFullName"), done: fullName.trim().length >= 2 },
      { label: t("checkPhone"), done: PHONE_PATTERN.test(phone.trim()) },
      { label: t("checkTitle"), done: title.trim().length > 0 },
      { label: t("checkBio"), done: bio.trim().length >= 30 },
      { label: t("checkCv"), done: !!resumeUrl },
      { label: t("checkSkills"), done: mergedSkills.length > 0 },
    ];
    const done = checks.filter((item) => item.done).length;
    return {
      checks,
      done,
      total: checks.length,
      percent: Math.round((done / checks.length) * 100),
    };
  }, [fullName, phone, title, bio, resumeUrl, mergedSkills.length, t]);

  const buildPayload = (overrideResumeUrl?: string): SeekerProfileRequest => ({
    fullName: fullName.trim(),
    phone: phone.trim(),
    title: title.trim(),
    bio: bio.trim(),
    resumeUrl: (overrideResumeUrl ?? resumeUrl).trim(),
    skills: mergedSkills,
  });

  const validate = (payload: SeekerProfileRequest): FieldErrors => {
    const next: FieldErrors = {};
    if (!payload.fullName) next.fullName = t("errFullNameRequired");
    else if (payload.fullName.length < 2)
      next.fullName = t("errFullNameMin");
    else if (payload.fullName.length > 100)
      next.fullName = t("errFullNameMax");

    if (payload.phone && !PHONE_PATTERN.test(payload.phone)) {
      next.phone = t("errPhoneInvalid");
    }
    if (payload.title.length > 120) next.title = t("errTitleMax");
    if (payload.bio.length > 2000) next.bio = t("errBioMax");
    if (payload.resumeUrl && !URL_PATTERN.test(payload.resumeUrl)) {
      next.resumeUrl = t("errResumeUrlInvalid");
    }
    return next;
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: SeekerProfileRequest) => {
      const res = await api.put<SeekerProfile>("/candidate/profile", payload);
      return res.data;
    },
    onSuccess: (data, variables) => {
      setSkills(data.skills ?? variables.skills);
      setSkillInput("");
      if (user) {
        updateUser({
          ...user,
          fullName: variables.fullName || user.fullName,
          phone: variables.phone || user.phone,
        });
      }
      queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(t("saveSuccessToast"));
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          t("saveErrorToast"),
        ),
      );
    },
  });

  const handleAddSkill = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    const values = splitSkills(skillInput);
    if (values.length === 0) return;
    setSkills((current) => {
      const next = [...current];
      values.forEach((value) => {
        if (
          !next.some((skill) => skill.toLowerCase() === value.toLowerCase())
        ) {
          next.push(value);
        }
      });
      return next;
    });
    setSkillInput("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((current) => current.filter((skill) => skill !== skillToRemove));
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error(t("pdfOnlyToast"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("fileTooLarge10Toast"));
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<FileUploadResponse>(
        "/storage/upload?folder=resumes",
        formData,
      );

      setResumeUrl(res.data.fileUrl);
      setErrors((current) => ({ ...current, resumeUrl: undefined }));

      // Tự động lưu hồ sơ để CV mới có hiệu lực ngay
      const payload = buildPayload(res.data.fileUrl);
      updateProfileMutation.mutate(payload);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          t("uploadErrorToast"),
        ),
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const saveAvatar = async (nextAvatarUrl: string) => {
    if (!user) return;
    const res = await api.put<AccountUser>("/auth/me", {
      fullName: (user.fullName || initialProfile.fullName || "").trim(),
      phone: user.phone ?? initialProfile.phone ?? "",
      avatarUrl: nextAvatarUrl,
    });
    setAvatarUrl(res.data.avatarUrl ?? nextAvatarUrl);
    updateUser(res.data);
  };

  const handleAvatarFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error(t("avatarTypeToast"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("avatarSizeToast"));
      return;
    }

    setIsAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const upload = await api.post<FileUploadResponse>(
        "/storage/upload?folder=avatars",
        formData,
      );
      await saveAvatar(upload.data.fileUrl);
      toast.success(t("avatarUpdatedToast"));
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("avatarUploadErrorToast")),
      );
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setIsAvatarUploading(true);
    try {
      await saveAvatar("");
      toast.success(t("avatarRemovedToast"));
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("avatarRemoveErrorToast")),
      );
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = buildPayload();
    const nextErrors = validate(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(t("checkFieldsToast"));
      return;
    }
    updateProfileMutation.mutate(payload);
  };

  return (
    <div className="cl-container py-6">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
          <User className="h-3.5 w-3.5" />
          {t("badge")}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          {t("subtitle")}
        </p>
      </div>

      {completion.percent < 100 && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
              2
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {t("stepTitle")}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                {t("stepDesc", { percent: completion.percent })}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 pl-12 sm:pl-0">
            <Link
              href="/cv/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t("createAiCv")}
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
            >
              {t("findJobs")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form chính */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          {/* Thông tin chung */}
          <section className="space-y-5 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <Briefcase className="h-5 w-5 text-muted" />
              {t("generalInfo")}
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  {t("fullNameLabel")} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  maxLength={100}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    if (errors.fullName)
                      setErrors((c) => ({ ...c, fullName: undefined }));
                  }}
                  placeholder={t("fullNamePlaceholder")}
                  aria-invalid={!!errors.fullName}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.fullName
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  {t("phoneLabel")}
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    maxLength={20}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (errors.phone)
                        setErrors((c) => ({ ...c, phone: undefined }));
                    }}
                    placeholder={t("phonePlaceholder")}
                    aria-invalid={!!errors.phone}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.phone
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="title"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  {t("titleLabel")}
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  maxLength={120}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (errors.title)
                      setErrors((c) => ({ ...c, title: undefined }));
                  }}
                  placeholder={t("titlePlaceholder")}
                  aria-invalid={!!errors.title}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.title
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="bio"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  {t("bioLabel")}
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  value={bio}
                  maxLength={2000}
                  onChange={(event) => {
                    setBio(event.target.value);
                    if (errors.bio)
                      setErrors((c) => ({ ...c, bio: undefined }));
                  }}
                  placeholder={t("bioPlaceholder")}
                  aria-invalid={!!errors.bio}
                  className={`w-full resize-none rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.bio ? "border-rose-400 bg-rose-50/40" : "border-line"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.bio ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.bio}
                    </p>
                  ) : (
                    <span className="text-[11px] text-muted">
                      {t("bioHint")}
                    </span>
                  )}
                  <span className="text-[11px] text-muted">
                    {bio.length}/2000
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Kỹ năng */}
          <section className="space-y-4 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <Sparkles className="h-5 w-5 text-amber-500" />
              {t("skillsSection")}
            </h2>

            <div>
              <label
                htmlFor="skill-input"
                className="mb-1 block text-sm font-medium text-ink-soft"
              >
                {t("skillsInputLabelPre")}
                <kbd className="rounded border bg-sky px-1.5 py-0.5 text-xs">
                  Enter
                </kbd>
                {t("skillsInputLabelPost")}
              </label>
              <input
                id="skill-input"
                type="text"
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={handleAddSkill}
                onBlur={() => {
                  if (!skillInput.trim()) return;
                  const values = splitSkills(skillInput);
                  setSkills((current) => {
                    const next = [...current];
                    values.forEach((value) => {
                      if (
                        !next.some(
                          (skill) =>
                            skill.toLowerCase() === value.toLowerCase(),
                        )
                      ) {
                        next.push(value);
                      }
                    });
                    return next;
                  });
                  setSkillInput("");
                }}
                placeholder={t("skillsPlaceholder")}
                className="w-full rounded-lg border border-line px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {mergedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sky px-3 py-1 text-xs font-medium text-brand"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="rounded-full p-0.5 transition hover:bg-line hover:text-rose-600"
                    aria-label={t("removeSkillAria", { skill })}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {mergedSkills.length === 0 && (
                <p className="text-xs italic text-muted">
                  {t("noSkills")}
                </p>
              )}
            </div>
          </section>

          {/* CV */}
          <section className="space-y-4 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <FileText className="h-5 w-5 text-emerald-600" />
              {t("cvSection")}
            </h2>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,application/pdf"
              className="hidden"
            />

            <div className="rounded-lg border-2 border-dashed border-line p-5 text-center transition-colors hover:border-brand">
              {isUploading ? (
                <div className="flex flex-col items-center justify-center gap-2 py-4">
                  <Loader2 className="h-8 w-8 animate-spin text-brand" />
                  <p className="text-sm font-medium text-ink-soft">
                    {t("uploadingCv")}
                  </p>
                </div>
              ) : resumeUrl ? (
                <div className="flex flex-col items-stretch justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-emerald-900">
                        {t("cvReady")}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {t("cvSavedDesc")}
                        <Link
                          href="/cv"
                          className="font-semibold underline underline-offset-2"
                        >
                          {t("myCvsLink")}
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      {t("viewCv")} <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-sky"
                    >
                      {t("uploadAnotherCv")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4">
                  <Upload className="mx-auto mb-2 h-10 w-10 text-muted" />
                  <p className="text-sm font-medium text-ink-soft">
                    {t("uploadCvTitle")}
                  </p>
                  <p className="mb-4 mt-1 text-xs text-muted">
                    {t("uploadCvHint")}
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-sky px-4 py-2 text-sm font-medium text-brand transition hover:bg-sky"
                  >
                    {t("chooseFile")}
                  </button>
                </div>
              )}
            </div>
            {errors.resumeUrl && (
              <p className="text-xs font-medium text-rose-600">
                {errors.resumeUrl}
              </p>
            )}
          </section>

          <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
            <Link
              href="/candidate/applications"
              className="rounded-lg border border-line px-5 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-sky"
            >
              {t("appliedJobs")}
            </Link>
            <button
              type="submit"
              disabled={updateProfileMutation.isPending || isUploading}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
            >
              {updateProfileMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {t("saveChanges")}
            </button>
          </div>
        </form>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Tiến độ hoàn thiện */}
          <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 ">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={fullName || user?.fullName || t("avatarAlt")}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(fullName || user?.fullName)
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isAvatarUploading}
                  className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand text-white shadow-sm transition hover:bg-brand-strong disabled:opacity-70"
                  aria-label={t("changeAvatarAria")}
                  title={t("changeAvatarAria")}
                >
                  {isAvatarUploading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  {fullName || user?.fullName || t("defaultCandidateName")}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-muted">
                  <Mail className="h-3 w-3" />
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={isAvatarUploading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
              >
                <Upload className="h-3 w-3" />
                {avatarUrl ? t("changeAvatar") : t("uploadAvatar")}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isAvatarUploading}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-muted transition hover:text-rose-600 disabled:opacity-60"
                >
                  <X className="h-3 w-3" /> {t("removeAvatar")}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[10px] text-muted">
              {t("avatarHint")}
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-soft">
                  {t("completionLabel")}
                </span>
                <span className="font-bold text-brand">
                  {completion.percent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sky">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {completion.checks.map((check) => (
                <li
                  key={check.label}
                  className="flex items-center gap-2 text-xs"
                >
                  {check.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border-2 border-line" />
                  )}
                  <span
                    className={
                      check.done ? "text-muted line-through" : "text-ink-soft"
                    }
                  >
                    {check.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ChangePasswordCard />

          {/* Mẹo */}
          <div className="rounded-2xl border border-line bg-canvas p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Lightbulb className="h-4 w-4" />
              {t("tipsTitle")}
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-soft">
              <li>{t("tip1")}</li>
              <li>{t("tip2")}</li>
              <li>{t("tip3")}</li>
            </ul>
            <Link
              href="/jobs"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {t("findMatchingJobs")} <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CandidateProfileContent() {
  const t = useTranslations("candidateProfile");
  const { user } = useAuth();
  const profileQuery = useQuery<SeekerProfile>({
    queryKey: ["candidate-profile", user?.id],
    queryFn: async () => {
      const res = await api.get<SeekerProfile>("/candidate/profile");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  if (profileQuery.isLoading) {
    return <LoadingState message={t("loadingProfile")} />;
  }

  if (profileQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title={t("loadErrorTitle")}
          message={getApiErrorMessage(
            profileQuery.error,
            t("loadErrorMsg"),
          )}
          onRetry={() => profileQuery.refetch()}
        />
      </div>
    );
  }

  const profile = profileQuery.data;

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title={t("notFoundTitle")}
          message={t("notFoundMsg")}
          onRetry={() => profileQuery.refetch()}
        />
      </div>
    );
  }

  return <CandidateProfileForm key={profile.id} initialProfile={profile} />;
}

export default function CandidateProfilePage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CandidateProfileContent />
    </RoleGuard>
  );
}
