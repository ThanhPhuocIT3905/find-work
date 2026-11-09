"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CompanyResponse } from "@/types/company";
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserSearch,
  Users,
  UsersRound,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  description?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      {
        href: "/recruiter/dashboard",
        label: "Tổng quan",
        icon: LayoutDashboard,
        description: "Dashboard tuyển dụng",
      },
    ],
  },
  {
    label: "Quản lý tuyển dụng",
    items: [
      {
        href: "/recruiter/jobs",
        label: "Tin tuyển dụng",
        icon: Briefcase,
        description: "Tạo và quản lý tin tuyển dụng",
      },
      {
        href: "/recruiter/applications",
        label: "Quản lý ứng viên",
        icon: Users,
        description: "Hồ sơ đã ứng tuyển",
      },
      {
        href: "/recruiter/candidates",
        label: "Tìm kiếm ứng viên",
        icon: UserSearch,
        description: "Chủ động tìm nhân tài",
      },
      {
        href: "/recruiter/interviews",
        label: "Lịch phỏng vấn",
        icon: CalendarDays,
        description: "Lên lịch và đánh giá",
      },
    ],
  },
  {
    label: "AI tuyển dụng",
    items: [
      {
        href: "/recruiter/ai-tools",
        label: "Công cụ AI",
        icon: Sparkles,
        description: "JD, sàng lọc CV, matching, phỏng vấn",
      },
    ],
  },
  {
    label: "Phân tích",
    items: [
      {
        href: "/recruiter/reports",
        label: "Báo cáo tuyển dụng",
        icon: BarChart3,
        description: "Thống kê hiệu quả tuyển dụng",
      },
    ],
  },
  {
    label: "Doanh nghiệp",
    items: [
      {
        href: "/recruiter/company",
        label: "Hồ sơ công ty",
        icon: Building2,
        description: "Thông tin và thương hiệu",
      },
      {
        href: "/recruiter/team",
        label: "Quản lý nhân sự",
        icon: UsersRound,
        description: "Thành viên và quyền hạn",
      },
      {
        href: "/recruiter/settings",
        label: "Cài đặt",
        icon: Settings,
        description: "Tài khoản và thông báo",
      },
    ],
  },
];

const PAGE_LABELS: Record<string, string> = {
  dashboard: "Tổng quan",
  jobs: "Tin tuyển dụng",
  create: "Đăng tin mới",
  edit: "Chỉnh sửa tin",
  applications: "Quản lý ứng viên",
  candidates: "Tìm kiếm ứng viên",
  interviews: "Lịch phỏng vấn",
  "ai-tools": "Công cụ AI tuyển dụng",
  tools: "Công cụ AI tuyển dụng",
  reports: "Báo cáo tuyển dụng",
  company: "Hồ sơ công ty",
  team: "Quản lý nhân sự",
  settings: "Cài đặt",
};

function getBreadcrumb(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const section = parts[1] ?? "dashboard";
  const isDetail = parts.length > 2;
  return {
    section: PAGE_LABELS[section] ?? "Employer Portal",
    detail: isDetail ? PAGE_LABELS[parts[2]] ?? "" : "",
  };
}

export function EmployerShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const companyQuery = useQuery<CompanyResponse | null>({
    queryKey: ["recruiter-company", user?.id],
    queryFn: async () => {
      try {
        const res = await api.get<CompanyResponse>("/recruiter/company");
        return res.data;
      } catch (error) {
        if ((error as { response?: { status?: number } })?.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: Boolean(user),
    retry: false,
  });

  // Đóng drawer/menu khi đổi route (điều chỉnh state ngay trong render).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const breadcrumb = useMemo(() => getBreadcrumb(pathname), [pathname]);
  const company = companyQuery.data;
  const companyName = company?.name ?? "Doanh nghiệp của bạn";

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-brand">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-ink">Employer Portal</h1>
          <p className="mt-2 text-sm text-muted">
            Vui lòng đăng nhập bằng tài khoản nhà tuyển dụng để quản lý tuyển dụng.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname || "/recruiter/dashboard")}`}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== "ROLE_RECRUITER") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-ink">Không có quyền truy cập</h1>
          <p className="mt-2 text-sm text-muted">
            Tài khoản hiện tại không phải tài khoản nhà tuyển dụng.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link
        href="/recruiter/dashboard"
        className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-5"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
          <Building2 className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-extrabold leading-tight text-ink">
            Find<span className="text-brand">Work</span>
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            Employer
          </span>
        </span>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/recruiter/dashboard" &&
                    pathname.startsWith(item.href + "/"));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition",
                      active
                        ? "bg-brand text-white shadow-[0_2px_8px_rgba(8,102,217,0.22)]"
                        : "text-ink-soft hover:bg-sky hover:text-brand",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0",
                        active ? "text-white" : "text-muted group-hover:text-brand",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <div className="rounded-xl bg-canvas p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
            <ShieldCheck className="h-3.5 w-3.5 text-brand" />
            {company?.verified ? "Doanh nghiệp đã xác minh" : "Chưa xác minh doanh nghiệp"}
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            {company?.verified
              ? "Hồ sơ công ty đã được xác minh trên FindWork."
              : "Cập nhật hồ sơ công ty để tăng độ tin cậy với ứng viên."}
          </p>
          <Link
            href="/recruiter/company"
            className="mt-2 inline-flex text-[11px] font-semibold text-brand hover:underline"
          >
            Xem hồ sơ công ty
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-line bg-white lg:block">
        {sidebar}
      </aside>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[1080] lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-muted hover:bg-sky"
              aria-label="Đóng menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[250px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="-ml-1 rounded-lg p-2 text-ink-soft hover:bg-sky lg:hidden"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-muted">
              Employer Portal
              {breadcrumb.detail ? ` / ${breadcrumb.detail}` : ""}
            </p>
            <h1 className="truncate text-base font-bold text-ink">
              {breadcrumb.section}
            </h1>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <div className="max-w-[220px] rounded-xl border border-line bg-canvas px-3 py-1.5">
              <p className="truncate text-[11px] font-semibold text-ink">
                {companyName}
              </p>
              <p className="flex items-center gap-1 text-[10px] text-muted">
                <ShieldCheck
                  className={cn(
                    "h-3 w-3",
                    company?.verified ? "text-emerald-600" : "text-amber-500",
                  )}
                />
                {company?.verified ? "Đã xác minh" : "Chưa xác minh"}
              </p>
            </div>
          </div>

          <Link
            href="/recruiter/applications?status=APPLIED"
            className="relative rounded-xl border border-line bg-white p-2 text-ink-soft transition hover:bg-sky hover:text-brand"
            aria-label="Thông báo hồ sơ mới"
          >
            <Bell className="h-[18px] w-[18px]" />
          </Link>

          <Link
            href="/recruiter/jobs/create"
            className="hidden items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.22)] transition hover:bg-brand-strong sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Đăng tin
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-2 rounded-full border border-line bg-white py-0.5 pl-0.5 pr-2 transition hover:bg-slate-50"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand text-xs font-bold text-white">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(user.fullName)
                )}
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-ink sm:block">
                {user.fullName}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted transition-transform",
                  menuOpen && "rotate-180",
                )}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-xl shadow-slate-900/10"
              >
                <div className="border-b border-line bg-canvas px-4 py-3">
                  <p className="truncate text-sm font-bold text-ink">
                    {user.fullName}
                  </p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                  <span className="mt-1.5 inline-flex rounded-lg bg-sky px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-strong">
                    Nhà tuyển dụng
                  </span>
                </div>
                <div className="p-1.5">
                  <Link
                    href="/recruiter/company"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-slate-100"
                  >
                    <Building2 className="h-4 w-4 text-muted" /> Hồ sơ công ty
                  </Link>
                  <Link
                    href="/recruiter/settings"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4 text-muted" /> Cài đặt tài khoản
                  </Link>
                  <Link
                    href="/jobs"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-slate-100"
                  >
                    <Search className="h-4 w-4 text-muted" /> Xem trang việc làm
                  </Link>
                </div>
                <div className="border-t border-line p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.push("/");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-danger transition hover:bg-rose-50"
                    role="menuitem"
                  >
                    <LogOut className="h-4 w-4" /> Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
