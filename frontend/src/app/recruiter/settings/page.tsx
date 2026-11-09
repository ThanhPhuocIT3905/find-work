"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import { getApiErrorMessage } from "@/lib/api-error";
import type { User } from "@/types/auth";
import type { FileUploadResponse } from "@/types/candidate";
import { formatDate, initials } from "@/lib/format";
import { toast } from "sonner";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Upload,
  User as UserIcon,
} from "lucide-react";

type FieldErrors = Partial<Record<"fullName" | "phone", string>>;

const PHONE_PATTERN = /^[0-9+().\-\s]{8,20}$/;

export default function RecruiterSettingsPage() {
  const { user, updateUser } = useAuth();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isUploading, setIsUploading] = useState(false);

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: {
      fullName: string;
      phone?: string;
      avatarUrl?: string;
    }) => {
      const res = await api.put<User>("/auth/me", payload);
      return res.data;
    },
    onSuccess: (data) => {
      updateUser(data);
      toast.success("Đã cập nhật thông tin tài khoản.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật thông tin tài khoản."),
      );
    },
  });

  const handleAvatarUpload = async (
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

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<FileUploadResponse>(
        "/storage/upload?folder=avatars",
        formData,
      );
      setAvatarUrl(res.data.fileUrl);
      toast.success("Tải ảnh đại diện thành công! Bấm Lưu để cập nhật.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể tải ảnh đại diện lên máy chủ."),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: FieldErrors = {};
    if (!fullName.trim()) next.fullName = "Vui lòng nhập họ và tên.";
    else if (fullName.trim().length > 100)
      next.fullName = "Họ tên tối đa 100 ký tự.";
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) {
      next.phone = "Số điện thoại không hợp lệ (8-20 ký tự).";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Vui lòng kiểm tra lại các trường được đánh dấu.");
      return;
    }
    updateProfileMutation.mutate({
      fullName: fullName.trim(),
      phone: phone.trim() || undefined,
      avatarUrl: avatarUrl.trim() || undefined,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Cài đặt tài khoản
        </h2>
        <p className="mt-1 text-sm text-muted">
          Quản lý thông tin cá nhân và bảo mật tài khoản nhà tuyển dụng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <UserIcon className="h-4 w-4 text-brand" />
              Thông tin cá nhân
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-xl font-bold text-white ring-4 ring-sky">
                  {isUploading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt="Ảnh đại diện"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(user?.fullName)
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    onChange={handleAvatarUpload}
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploading}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky hover:text-brand disabled:opacity-60"
                  >
                    <Camera className="h-4 w-4" />
                    {avatarUrl ? "Đổi ảnh đại diện" : "Tải ảnh đại diện"}
                  </button>
                  <p className="mt-1.5 text-[11px] text-muted">
                    JPG, PNG hoặc WEBP, tối đa 5MB.
                  </p>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl("")}
                      className="mt-1 text-[11px] font-medium text-rose-600 hover:underline"
                    >
                      Xóa ảnh đại diện
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="settings-full-name"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="settings-full-name"
                    type="text"
                    value={fullName}
                    maxLength={100}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      if (errors.fullName)
                        setErrors((current) => ({
                          ...current,
                          fullName: undefined,
                        }));
                    }}
                    aria-invalid={!!errors.fullName}
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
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
                    htmlFor="settings-email"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Email đăng nhập
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted" />
                    <input
                      id="settings-email"
                      type="email"
                      value={user?.email ?? ""}
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-line bg-canvas py-2.5 pl-10 pr-3 text-sm text-muted"
                    />
                  </div>
                  <p className="mt-1 text-[10.5px] text-muted">
                    Email đăng nhập không thể thay đổi tại đây.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="settings-phone"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted" />
                    <input
                      id="settings-phone"
                      type="tel"
                      value={phone}
                      maxLength={20}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (errors.phone)
                          setErrors((current) => ({
                            ...current,
                            phone: undefined,
                          }));
                      }}
                      placeholder="09xx xxx xxx"
                      aria-invalid={!!errors.phone}
                      className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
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
              </div>

              <div className="flex justify-end border-t border-line pt-4">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending || isUploading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                >
                  {updateProfileMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </section>

          <ChangePasswordCard />
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Trạng thái tài khoản
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              <p className="flex items-center justify-between gap-2">
                <span className="text-muted">Vai trò</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 font-bold text-brand-strong">
                  Nhà tuyển dụng
                </span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <span className="text-muted">Trạng thái</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {user?.status === "ACTIVE" ? "Đang hoạt động" : user?.status}
                </span>
              </p>
              {user?.createdAt && (
                <p className="flex items-center justify-between gap-2">
                  <span className="text-muted">Ngày tạo</span>
                  <span className="flex items-center gap-1 font-semibold text-ink-soft">
                    <CalendarDays className="h-3 w-3" />
                    {formatDate(user.createdAt)}
                  </span>
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Upload className="h-4 w-4 text-brand" />
              Mẹo bảo mật
            </h3>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
              <li>• Dùng mật khẩu riêng, không trùng với email cá nhân.</li>
              <li>• Đổi mật khẩu định kỳ và không chia sẻ tài khoản.</li>
              <li>
                • Đăng xuất khỏi thiết bị lạ sau khi hoàn tất công việc tuyển
                dụng.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
