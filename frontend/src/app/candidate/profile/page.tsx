"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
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
      { label: "Họ và tên", done: fullName.trim().length >= 2 },
      { label: "Số điện thoại", done: PHONE_PATTERN.test(phone.trim()) },
      { label: "Chức danh mong muốn", done: title.trim().length > 0 },
      { label: "Giới thiệu bản thân", done: bio.trim().length >= 30 },
      { label: "CV đính kèm", done: !!resumeUrl },
      { label: "Kỹ năng (ít nhất 1)", done: mergedSkills.length > 0 },
    ];
    const done = checks.filter((item) => item.done).length;
    return {
      checks,
      done,
      total: checks.length,
      percent: Math.round((done / checks.length) * 100),
    };
  }, [fullName, phone, title, bio, resumeUrl, mergedSkills.length]);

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
    if (!payload.fullName) next.fullName = "Vui lòng nhập họ và tên.";
    else if (payload.fullName.length < 2)
      next.fullName = "Họ tên phải có ít nhất 2 ký tự.";
    else if (payload.fullName.length > 100)
      next.fullName = "Họ tên tối đa 100 ký tự.";

    if (payload.phone && !PHONE_PATTERN.test(payload.phone)) {
      next.phone = "Số điện thoại không hợp lệ (9-20 ký tự số).";
    }
    if (payload.title.length > 120) next.title = "Chức danh tối đa 120 ký tự.";
    if (payload.bio.length > 2000) next.bio = "Giới thiệu tối đa 2000 ký tự.";
    if (payload.resumeUrl && !URL_PATTERN.test(payload.resumeUrl)) {
      next.resumeUrl = "Đường dẫn CV phải bắt đầu bằng http:// hoặc https://.";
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
      toast.success("Đã lưu hồ sơ ứng viên thành công!");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể lưu hồ sơ. Vui lòng kiểm tra lại thông tin.",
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
      toast.error("Vui lòng chỉ tải lên tệp định dạng PDF.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Kích thước file không được vượt quá 10MB.");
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
          "Lỗi khi tải CV lên máy chủ. Vui lòng thử lại.",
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
      toast.error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.");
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
      toast.success("Đã cập nhật ảnh đại diện.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không tải được ảnh. Vui lòng thử lại."),
      );
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setIsAvatarUploading(true);
    try {
      await saveAvatar("");
      toast.success("Đã gỡ ảnh đại diện.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không gỡ được ảnh. Vui lòng thử lại."),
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
      toast.error("Vui lòng kiểm tra lại các trường được đánh dấu.");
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
          Tài khoản ứng viên
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Hồ sơ ứng viên &amp; CV
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          Hoàn thiện thông tin và đính kèm CV để nhà tuyển dụng dễ dàng liên hệ
          với bạn.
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
                Bước 2/2 · Hoàn thiện hồ sơ ứng viên
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                Hồ sơ đã hoàn thành {completion.percent}%. Bổ sung chức danh, kỹ
                năng và CV để tăng cơ hội được nhà tuyển dụng liên hệ.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 pl-12 sm:pl-0">
            <Link
              href="/cv/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Tạo CV AI
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
            >
              Tìm việc làm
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
              Thông tin chung
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Họ và tên <span className="text-rose-500">*</span>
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
                  placeholder="Ví dụ: Nguyễn Văn A"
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
                  Số điện thoại liên hệ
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
                    placeholder="0912 345 678"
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
                  Chức danh mong muốn / Vị trí hiện tại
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
                  placeholder="Ví dụ: Senior Java Backend Developer / Fullstack Engineer"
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
                  Giới thiệu bản thân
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
                  placeholder="Mô tả ngắn gọn kinh nghiệm làm việc, thế mạnh và định hướng nghề nghiệp của bạn..."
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
                      Nêu bật kinh nghiệm, thành tích và điểm mạnh nổi bật.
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
              Kỹ năng chuyên môn
            </h2>

            <div>
              <label
                htmlFor="skill-input"
                className="mb-1 block text-sm font-medium text-ink-soft"
              >
                Nhập kỹ năng và nhấn{" "}
                <kbd className="rounded border bg-sky px-1.5 py-0.5 text-xs">
                  Enter
                </kbd>{" "}
                hoặc dấu phẩy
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
                placeholder="Java, Spring Boot, React, Docker..."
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
                    aria-label={`Xóa kỹ năng ${skill}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {mergedSkills.length === 0 && (
                <p className="text-xs italic text-muted">
                  Chưa có kỹ năng nào được thêm.
                </p>
              )}
            </div>
          </section>

          {/* CV */}
          <section className="space-y-4 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <FileText className="h-5 w-5 text-emerald-600" />
              File CV / Resume (PDF)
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
                    Đang tải CV lên máy chủ...
                  </p>
                </div>
              ) : resumeUrl ? (
                <div className="flex flex-col items-stretch justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-emerald-900">
                        CV hiện tại đã sẵn sàng
                      </p>
                      <p className="text-xs text-emerald-700">
                        Tệp PDF đã lưu và cũng hiển thị trong{" "}
                        <Link
                          href="/cv"
                          className="font-semibold underline underline-offset-2"
                        >
                          CV của tôi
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
                      Xem CV <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-sky"
                    >
                      Tải CV khác
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4">
                  <Upload className="mx-auto mb-2 h-10 w-10 text-muted" />
                  <p className="text-sm font-medium text-ink-soft">
                    Tải lên tệp CV của bạn
                  </p>
                  <p className="mb-4 mt-1 text-xs text-muted">
                    Hỗ trợ định dạng PDF (dung lượng tối đa 10MB)
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-sky px-4 py-2 text-sm font-medium text-brand transition hover:bg-sky"
                  >
                    Chọn file từ máy tính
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
              Việc đã nộp
            </Link>
            <button
              type="submit"
              disabled={updateProfileMutation.isPending || isUploading}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
            >
              {updateProfileMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Lưu thay đổi hồ sơ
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
                      alt={fullName || user?.fullName || "Ảnh đại diện"}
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
                  aria-label="Đổi ảnh đại diện"
                  title="Đổi ảnh đại diện"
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
                  {fullName || user?.fullName || "Ứng viên"}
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
                {avatarUrl ? "Đổi ảnh đại diện" : "Tải ảnh đại diện"}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isAvatarUploading}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-muted transition hover:text-rose-600 disabled:opacity-60"
                >
                  <X className="h-3 w-3" /> Gỡ ảnh
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[10px] text-muted">
              JPG, PNG hoặc WEBP, tối đa 5MB.
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-soft">
                  Mức độ hoàn thiện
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
              Mẹo tăng tỷ lệ được gọi phỏng vấn
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-soft">
              <li>• Đặt chức danh rõ ràng, đúng vị trí bạn muốn ứng tuyển.</li>
              <li>• Liệt kê kỹ năng theo công nghệ cụ thể (Java, React...).</li>
              <li>• Cập nhật CV PDF mới nhất trước khi nộp hồ sơ.</li>
            </ul>
            <Link
              href="/jobs"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Tìm việc phù hợp <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CandidateProfileContent() {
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
    return <LoadingState message="Đang tải hồ sơ ứng viên..." />;
  }

  if (profileQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title="Không thể tải hồ sơ"
          message={getApiErrorMessage(
            profileQuery.error,
            "Không thể tải hồ sơ ứng viên của bạn.",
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
          title="Không tìm thấy hồ sơ"
          message="Hồ sơ ứng viên chưa được khởi tạo. Vui lòng thử tải lại trang."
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
