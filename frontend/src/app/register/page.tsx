"use client";

import { Suspense, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
  User,
  Mail,
  Lock,
  Phone,
  Loader2,
  Building,
  UserCheck,
  Eye,
  EyeOff,
  Briefcase,
  CheckCircle2,
} from "lucide-react";

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  role: "ROLE_CANDIDATE" | "ROLE_RECRUITER";
}

function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function RegisterContent() {
  const t = useTranslations("auth");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const defaultRole =
    searchParams.get("role") === "recruiter"
      ? "ROLE_RECRUITER"
      : "ROLE_CANDIDATE";

  const registerSchema = useMemo(
    () =>
      z
        .object({
          fullName: z
            .string()
            .trim()
            .min(2, t("nameMin"))
            .max(100, t("nameMax")),
          email: z
            .string()
            .trim()
            .min(1, t("emailRequired"))
            .email(t("emailInvalid")),
          password: z
            .string()
            .min(6, t("passwordMin"))
            .max(100, t("passwordMax")),
          confirmPassword: z.string().min(6, t("confirmPasswordRequired")),
          phone: z
            .string()
            .trim()
            .regex(/^[0-9+\s().-]{9,20}$/, t("phoneInvalid")),
          role: z.enum(["ROLE_CANDIDATE", "ROLE_RECRUITER"]),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t("passwordMismatch"),
          path: ["confirmPassword"],
        }),
    [t],
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: defaultRole,
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });
  const password = useWatch({ control, name: "password" });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>("/auth/register", {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        phone: data.phone.trim(),
        role: data.role,
      });
      login(res.data.accessToken, res.data.user);
      toast.success(t("registerSuccess"));

      if (redirectTo) {
        router.replace(redirectTo);
      } else if (res.data.user.role === "ROLE_RECRUITER") {
        router.replace("/recruiter/company");
      } else {
        router.replace("/candidate/profile");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("registerError")));
    } finally {
      setLoading(false);
    }
  };

  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login";

  const inputClass = (invalid?: boolean) =>
    `w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm transition focus:ring-2 focus:ring-brand/20 focus:outline-none ${
      invalid ? "border-rose-400 bg-rose-50/40" : "border-line"
    }`;

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-canvas p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky blur-3xl"
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-white p-7 shadow-[0_10px_40px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("registerTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t("registerSubtitle")}
          </p>
        </div>

        {/* Lựa chọn vai trò */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setValue("role", "ROLE_CANDIDATE")}
            aria-pressed={selectedRole === "ROLE_CANDIDATE"}
            className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
              selectedRole === "ROLE_CANDIDATE"
                ? "border-brand bg-sky text-brand-strong"
                : "border-line text-ink-soft hover:border-slate-300"
            }`}
          >
            <UserCheck className="h-6 w-6" />
            <span className="text-sm font-semibold">{t("roleCandidate")}</span>
            <span className="text-center text-[11px] leading-tight text-muted">
              {t("roleCandidateDesc")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setValue("role", "ROLE_RECRUITER")}
            aria-pressed={selectedRole === "ROLE_RECRUITER"}
            className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
              selectedRole === "ROLE_RECRUITER"
                ? "border-brand bg-sky text-brand-strong"
                : "border-line text-ink-soft hover:border-slate-300"
            }`}
          >
            <Building className="h-6 w-6" />
            <span className="text-sm font-semibold">{t("roleRecruiter")}</span>
            <span className="text-center text-[11px] leading-tight text-muted">
              {t("roleRecruiterDesc")}
            </span>
          </button>
        </div>

        {/* Quy trình sau đăng ký theo vai trò */}
        <div className="mb-6 rounded-xl border border-line bg-canvas p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t("afterRegisterTitle")}
          </p>
          <ol className="mt-2 space-y-1.5">
            {(selectedRole === "ROLE_RECRUITER"
              ? [
                  t("recruiterStep1"),
                  t("recruiterStep2"),
                  t("recruiterStep3"),
                ]
              : [
                  t("candidateStep1"),
                  t("candidateStep2"),
                  t("candidateStep3"),
                ]
            ).map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft"
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/10 text-[10px] font-bold text-brand">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <form
          method="post"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="register-name"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("fullNameLabel")}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="register-name"
                {...register("fullName")}
                type="text"
                autoComplete="name"
                placeholder={t("fullNamePlaceholder")}
                aria-invalid={!!errors.fullName}
                className={inputClass(!!errors.fullName)}
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("emailLabel")}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="register-email"
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={!!errors.email}
                className={inputClass(!!errors.email)}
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
              htmlFor="register-phone"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("phoneLabel")}
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="register-phone"
                {...register("phone")}
                type="tel"
                autoComplete="tel"
                placeholder="0912345678"
                aria-invalid={!!errors.phone}
                className={inputClass(!!errors.phone)}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("passwordLabel")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="register-password"
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("passwordMinPlaceholder")}
                aria-invalid={!!errors.password}
                className={`${inputClass(!!errors.password)} pr-11`}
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

          <div>
            <label
              htmlFor="register-confirm"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              {t("confirmPasswordLabel")}
            </label>
            <div className="relative">
              <CheckCircle2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="register-confirm"
                {...register("confirmPassword")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("confirmPasswordPlaceholder")}
                aria-invalid={!!errors.confirmPassword}
                className={inputClass(!!errors.confirmPassword)}
              />
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.confirmPassword.message}
              </p>
            )}
            {password && password.length >= 6 && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600">
                <CheckCircle2 className="h-3 w-3" /> {t("passwordLengthValid")}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-70"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? t("creatingAccount") : t("completeRegisterBtn")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {t("alreadyHaveAccount")}{" "}
          <Link
            href={loginHref}
            className="font-semibold text-brand hover:underline"
          >
            {t("loginLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}