"use client";

import { Suspense, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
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
  Briefcase,
  ArrowRight,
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

  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register";

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-canvas p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky blur-3xl"
      />
      <div className="relative w-full max-w-md rounded-2xl border border-line bg-white p-7 shadow-[0_10px_40px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("loginTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t("loginSubtitle")}
          </p>
        </div>

        {redirectTo && (
          <div className="mb-4 rounded-xl border border-line bg-sky px-3 py-2 text-xs text-brand-strong">
            {t("redirectNotice")}
          </div>
        )}

        <form
          method="post"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("emailLabel")}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="login-email"
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={!!errors.email}
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm transition focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                  errors.email ? "border-rose-400 bg-rose-50/40" : "border-line"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("passwordLabel")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="login-password"
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                className={`w-full rounded-xl border py-2.5 pl-10 pr-11 text-sm transition focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                  errors.password
                    ? "border-rose-400 bg-rose-50/40"
                    : "border-line"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-sky hover:text-ink-soft"
                aria-label={showPassword ? t("hidePassword") : t("showPassword")}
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

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-70"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? t("authenticating") : t("loginBtn")}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-6 space-y-2 text-center text-sm text-ink-soft">
          <p>
            {t("noAccount")}{" "}
            <Link
              href={registerHref}
              className="font-semibold text-brand hover:underline"
            >
              {t("registerNow")}
            </Link>
          </p>
          <p>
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
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}