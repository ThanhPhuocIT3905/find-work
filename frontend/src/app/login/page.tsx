"use client";

import Script from "next/script";
import { Suspense, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { AuthResponse } from "@/types/auth";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";
import {
  Lock,
  Mail,
  Loader2,
  Eye,
  EyeOff,
  ArrowRight,
  Briefcase,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface LoginFormValues {
  email: string;
  password: string;
}

function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function LoginContent() {
  const t = useTranslations("auth");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectTo = safeRedirect(searchParams.get("redirect"));

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .min(1, t("emailRequired"))
          .email(t("emailInvalid")),
        password: z.string().min(6, t("passwordMin")),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>("/auth/login", {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });
      login(res.data.accessToken, res.data.user);
      toast.success(t("welcomeBack", { name: res.data.user.fullName }));

      if (redirectTo) {
        router.replace(redirectTo);
      } else if (res.data.user.role === "ROLE_RECRUITER") {
        router.replace("/recruiter/dashboard");
      } else if (res.data.user.role === "ROLE_ADMIN") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/jobs");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("loginError")));
    } finally {
      setLoading(false);
    }
  };

  // Xử lý đăng nhập Google qua Google Identity Services
  const handleGoogleAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId) {
      toast.error(
        "Chưa cấu hình NEXT_PUBLIC_GOOGLE_CLIENT_ID trong file .env.local",
      );
      return;
    }

    type GoogleTokenResponse = {
      access_token?: string;
      error?: string;
    };

    type GoogleOAuthWindow = Window & {
      google?: {
        accounts?: {
          oauth2?: {
            initTokenClient: (config: {
              client_id: string;
              scope: string;
              callback: (response: GoogleTokenResponse) => Promise<void> | void;
            }) => { requestAccessToken: () => void };
          };
        };
      };
    };

    const googleWindow =
      typeof window !== "undefined" ? (window as GoogleOAuthWindow) : null;

    if (!googleWindow?.google?.accounts?.oauth2) {
      toast.error("Google SDK đang tải, vui lòng thử lại sau giây lát...");
      return;
    }

    setLoading(true);

    const client = googleWindow.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "email profile openid",
      callback: async (tokenResponse: GoogleTokenResponse) => {
        if (tokenResponse?.error || !tokenResponse?.access_token) {
          setLoading(false);
          toast.error("Đăng nhập Google bị hủy hoặc gặp sự cố.");
          return;
        }

        try {
          // Gửi access token về backend Spring Boot
          const res = await api.post<AuthResponse>("/auth/google", {
            token: tokenResponse.access_token,
          });

          // Lưu phiên đăng nhập
          login(res.data.accessToken, res.data.user);
          toast.success(t("welcomeBack", { name: res.data.user.fullName }));

          if (redirectTo) {
            router.replace(redirectTo);
          } else if (res.data.user.role === "ROLE_RECRUITER") {
            router.replace("/recruiter/dashboard");
          } else if (res.data.user.role === "ROLE_ADMIN") {
            router.replace("/admin/dashboard");
          } else {
            router.replace("/jobs");
          }
        } catch (error) {
          toast.error(getApiErrorMessage(error, "Đăng nhập Google thất bại"));
        } finally {
          setLoading(false);
        }
      },
    });

    // Mở popup chọn tài khoản Google
    client.requestAccessToken();
  };

  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register";

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-900/5 px-4 py-8 sm:py-12">
      {/* Vệt sáng trang trí nền */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sky blur-3xl opacity-60"
      />

      {/* Thẻ Split-Card bo tròn lớn */}
      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] lg:grid-cols-12">
        {/* ================= CỘT TRÁI: BANNER THƯƠNG HIỆU (5/12 cột) ================= */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-[#032b69] p-8 text-white lg:col-span-5 lg:flex">
          {/* Lớp hạt ánh sáng & vòng sáng nền */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sky/20 blur-3xl"
          />

          {/* Header cột trái */}
          <div className="relative z-10 flex items-center justify-between text-xs font-medium text-white/70">
            <Link
              href="/jobs"
              className="transition hover:text-white flex items-center gap-1.5"
            >
              <Briefcase className="h-3.5 w-3.5 text-brand" />
              <span>Việc làm mới</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href={registerHref}
                className="rounded-full border border-white/20 px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                {t("registerNow")}
              </Link>
            </div>
          </div>

          {/* Khối Logo & Slogan nổi bật ở giữa */}
          <div className="relative z-10 my-auto py-10 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-sky shadow-[0_12px_28px_rgba(8,102,217,0.45)]">
              <Image
                src="/images/logo.svg"
                alt="FindWork"
                width={48}
                height={48}
                className="h-11 w-11 brightness-0 invert"
              />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              Find<span className="text-sky">Work</span>
            </h2>
            <p className="mt-2 text-xs font-medium text-white/70 max-w-xs mx-auto leading-relaxed">
              Nền tảng kết nối ứng viên tài năng với các cơ hội việc làm từ
              doanh nghiệp hàng đầu.
            </p>
          </div>

          {/* Footer cột trái: Testimonial nhỏ & nút mũi tên trang trí */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-brand ring-2 ring-brand/40">
                <Sparkles className="h-4 w-4 text-sky" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">
                  FindWork AI Platform
                </p>
                <p className="text-[11px] text-white/60">
                  Tạo CV & Tìm việc chuẩn ATS
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white/60">
                <ChevronLeft className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white/60">
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>

        {/* ================= CỘT PHẢI: FORM ĐĂNG NHẬP (7/12 cột) ================= */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
          {/* Logo FindWork nhỏ góc trên */}
          <div className="mb-6 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
                <Image
                  src="/images/logo.svg"
                  alt="FindWork"
                  width={22}
                  height={22}
                  className="h-5 w-5 brightness-0 invert"
                />
              </span>
              <span className="text-xl font-black text-ink">
                Find<span className="text-brand">Work</span>
              </span>
            </Link>
          </div>

          {/* Tiêu đề chào đón */}
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {t("loginTitle")}
            </h1>
            <p className="mt-1.5 text-sm text-muted">{t("loginSubtitle")}</p>
          </div>

          {redirectTo && (
            <div className="mb-4 rounded-xl border border-line bg-sky/50 px-3.5 py-2.5 text-xs font-medium text-brand-strong">
              {t("redirectNotice")}
            </div>
          )}

          {/* Form đăng nhập */}
          <form
            method="post"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            {/* Trường Email */}
            <div>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input
                  id="login-email"
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  aria-invalid={!!errors.email}
                  className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/20 ${
                    errors.email
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line bg-canvas/30 focus:bg-white"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Trường Mật khẩu */}
            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input
                  id="login-password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder={t("passwordLabel")}
                  aria-invalid={!!errors.password}
                  className={`w-full rounded-xl border py-3 pl-11 pr-11 text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/20 ${
                    errors.password
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line bg-canvas/30 focus:bg-white"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted transition hover:text-ink-soft"
                  aria-label={
                    showPassword ? t("hidePassword") : t("showPassword")
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Quên mật khẩu */}
            <div className="flex justify-end pt-0.5">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Đường kẻ OR */}
            <div className="relative my-4 flex items-center justify-center">
              <span className="w-full border-t border-line" />
              <span className="absolute bg-white px-3 text-xs uppercase text-muted">
                hoặc
              </span>
            </div>

            {/* Nút đăng nhập Google */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-white py-2.5 text-sm font-semibold text-ink-soft shadow-sm transition hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Đăng nhập với Google</span>
            </button>

            {/* Nút Đăng nhập chính */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white shadow-[0_4px_16px_rgba(8,102,217,0.28)] transition hover:bg-brand-strong disabled:opacity-70"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? t("authenticating") : t("loginBtn")}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Footer chuyển sang đăng ký */}
          <div className="mt-7 text-center text-sm text-ink-soft">
            <p>
              {t("noAccount")}{" "}
              <Link
                href={registerHref}
                className="font-bold text-brand hover:underline"
              >
                {t("registerNow")}
              </Link>
            </p>
            <p className="mt-2">
              <Link
                href="/jobs"
                className="text-xs text-muted hover:text-brand hover:underline"
              >
                {t("browseWithoutLogin")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <>
      {/* Nạp thư viện Google Identity Services */}
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
      />
      <Suspense
        fallback={
          <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </>
  );
}
