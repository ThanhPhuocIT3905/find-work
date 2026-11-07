"use client";

import { useState } from "react";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const EMPTY_FORM: PasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function ChangePasswordCard() {
  const [form, setForm] = useState<PasswordForm>(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof PasswordForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!form.currentPassword) {
      setError("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (form.newPassword.length < 6) {
      setError("Mật khẩu mới phải từ 6 ký tự trở lên.");
      return;
    }
    if (form.newPassword === form.currentPassword) {
      setError("Mật khẩu mới phải khác mật khẩu hiện tại.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Xác nhận mật khẩu không khớp.");
      return;
    }

    setLoading(true);
    try {
      await api.put("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success("Đổi mật khẩu thành công.");
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Không thể đổi mật khẩu. Vui lòng thử lại."),
      );
    } finally {
      setLoading(false);
    }
  };

  const inputType = showPassword ? "text" : "password";

  return (
    <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 ">
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
        <KeyRound className="h-4 w-4 text-muted" />
        Đổi mật khẩu
      </h2>
      <p className="mt-1 text-xs text-muted">
        Dùng mật khẩu mạnh từ 6 ký tự để bảo vệ tài khoản của bạn.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div>
          <label
            htmlFor="password-current"
            className="mb-1 block text-xs font-semibold text-ink-soft"
          >
            Mật khẩu hiện tại
          </label>
          <input
            id="password-current"
            type={inputType}
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(event) => update("currentPassword")(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password-new"
            className="mb-1 block text-xs font-semibold text-ink-soft"
          >
            Mật khẩu mới
          </label>
          <input
            id="password-new"
            type={inputType}
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(event) => update("newPassword")(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password-confirm"
            className="mb-1 block text-xs font-semibold text-ink-soft"
          >
            Xác nhận mật khẩu mới
          </label>
          <input
            id="password-confirm"
            type={inputType}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(event) => update("confirmPassword")(event.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
          />
        </div>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-brand"
          >
            {showPassword ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Cập nhật
          </button>
        </div>
      </form>
    </div>
  );
}
