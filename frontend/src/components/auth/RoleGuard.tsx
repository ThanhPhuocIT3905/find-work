"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const loginHref =
    loginRedirect ?? `/login?redirect=${encodeURIComponent(pathname || "/")}`;

  if (isLoading) {
    return <LoadingState message="Đang kiểm tra quyền truy cập..." />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-sky text-brand">
          <LogIn className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-bold text-ink">Bạn cần đăng nhập</h1>
        <p className="mt-1 text-sm text-muted">
          Vui lòng đăng nhập để tiếp tục sử dụng chức năng này.
        </p>
        <Link
          href={loginHref}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          Đăng nhập ngay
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
        <h1 className="text-lg font-bold text-ink">Không có quyền truy cập</h1>
        <p className="mt-1 text-sm text-muted">
          Tài khoản của bạn không được phép sử dụng trang này.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
