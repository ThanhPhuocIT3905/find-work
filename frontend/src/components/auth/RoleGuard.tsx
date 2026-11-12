"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/types/auth";
import { LoadingState } from "@/components/ui/loading-state";
import { ShieldAlert, LogIn } from "lucide-react";

interface RoleGuardProps {
  allow: Role[];
  children: React.ReactNode;
  loginRedirect?: string;
}

export function RoleGuard({ allow, children, loginRedirect }: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const t = useTranslations("guard");
  const pathname = usePathname();
  const loginHref =
    loginRedirect ?? `/login?redirect=${encodeURIComponent(pathname || "/")}`;

  if (isLoading) {
    return <LoadingState message={t("checking")} />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-sky text-brand">
          <LogIn className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-bold text-ink">{t("loginRequiredTitle")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t("loginRequiredDesc")}
        </p>
        <Link
          href={loginHref}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          {t("loginNow")}
        </Link>
      </div>
    );
  }

  if (!allow.includes(user.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-bold text-ink">{t("forbiddenTitle")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t("forbiddenDesc")}
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          {t("backHome")}
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
