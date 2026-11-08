"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldAlert,
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Bot,
  Loader2,
  Lock,
} from "lucide-react";

const tabs = [
  { href: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/users", label: "Người dùng", icon: Users },
  { href: "/admin/companies", label: "Công ty", icon: Building2 },
  { href: "/admin/jobs", label: "Tin tuyển dụng", icon: Briefcase },
  { href: "/admin/ai-tools", label: "AI & Kiểm duyệt", icon: Bot },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <ShieldAlert className="w-12 h-12 text-brand mx-auto mb-4" />
        <h1 className="text-xl font-bold text-ink mb-2">Khu vực quản trị</h1>
        <p className="text-ink-soft mb-6">
          Vui lòng đăng nhập bằng tài khoản Admin để tiếp tục.
        </p>
        <Link
          href="/login"
          className="inline-block px-5 py-2.5 bg-brand hover:bg-brand-strong text-white rounded-lg font-medium transition-colors"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  if (user.role !== "ROLE_ADMIN") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-8 text-center">
          <Lock className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-rose-900 mb-2">
            Không có quyền truy cập
          </h2>
          <p className="text-sm text-rose-700 max-w-md mx-auto mb-6">
            Tài khoản hiện tại không phải là Admin. Vui lòng đăng xuất và đăng
            nhập bằng tài khoản quản trị.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cl-container py-6">
      {/* Tiêu đề khu vực quản trị */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
            <ShieldAlert className="h-3.5 w-3.5" />
            Quản trị hệ thống
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Xin chào{" "}
            <span className="font-semibold text-ink">{user.fullName}</span> —
            quản lý người dùng, doanh nghiệp và tin tuyển dụng của hệ thống.
          </p>
        </div>
      </div>

      {/* Thanh điều hướng nội bộ */}
      <nav className="mb-8 flex gap-1.5 overflow-x-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {tabs.map((tab) => {
          const active =
            pathname === tab.href || pathname.startsWith(tab.href + "/");
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-brand text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)]"
                  : "text-ink-soft hover:bg-sky hover:text-brand"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
