"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import {
  Bot,
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Nav structure                                                        */
/* ------------------------------------------------------------------ */

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}
interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Quản trị",
    items: [{ href: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard }],
  },
  {
    label: "Người dùng",
    items: [{ href: "/admin/users", label: "Người dùng", icon: Users }],
  },
  {
    label: "Doanh nghiệp",
    items: [{ href: "/admin/companies", label: "Công ty", icon: Building2 }],
  },
  {
    label: "Tuyển dụng",
    items: [
      { href: "/admin/jobs", label: "Tin tuyển dụng", icon: Briefcase },
      { href: "/admin/jobs/import", label: "Nhập tin từ URL", icon: Link2 },
      { href: "/admin/moderation", label: "Kiểm duyệt", icon: ShieldCheck },
    ],
  },
  {
    label: "AI",
    items: [{ href: "/admin/ai-tools", label: "AI & Kiểm duyệt", icon: Bot }],
  },
  {
    label: "Hệ thống",
    items: [{ href: "/admin/settings", label: "Cài đặt", icon: Settings }],
  },
];

const PAGE_LABELS: Record<string, string> = {
  dashboard: "Tổng quan",
  users: "Người dùng",
  companies: "Công ty",
  jobs: "Tin tuyển dụng",
  moderation: "Kiểm duyệt nội dung",
  "ai-tools": "AI & Kiểm duyệt",
  settings: "Cài đặt hệ thống",
};

function getPageLabel(pathname: string): string {
  if (
    pathname === "/admin/jobs/import" ||
    pathname.startsWith("/admin/jobs/import/")
  ) {
    return "Nhập tin từ URL";
  }
  const section = pathname.split("/").filter(Boolean)[1] ?? "dashboard";
  return PAGE_LABELS[section] ?? "Admin Portal";
}

/* ------------------------------------------------------------------ */
/*  SidebarContent                                                       */
/* ------------------------------------------------------------------ */

function SidebarContent({ pathname }: { pathname: string }) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Logo */}
      <Link
        href="/admin/dashboard"
        className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
          <ShieldAlert className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-[14px] font-bold leading-tight text-ink">
            Find<span className="text-brand">Work</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted">
            Admin
          </span>
        </span>
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-1">
            <p className="mb-1 mt-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted first:mt-0">
              {group.label}
            </p>
            {group.items.map((item) => {
              const matchedMoreSpecificSibling = group.items.some(
                (other) =>
                  other.href !== item.href &&
                  other.href.startsWith(item.href + "/") &&
                  (pathname === other.href ||
                    pathname.startsWith(other.href + "/")),
              );
              const active =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" &&
                  pathname.startsWith(item.href + "/") &&
                  !matchedMoreSpecificSibling);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-sky font-semibold text-brand"
                      : "text-ink-soft hover:bg-canvas hover:text-ink",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-brand" : "text-muted",
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-line px-5 py-3">
        <p className="text-[11px] text-muted">Admin Portal v1.0</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  AdminShell                                                           */
/* ------------------------------------------------------------------ */

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  /* Close on route change (safe — compare during render) */
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  /* Close dropdown on outside click */
  const handleMenuRef = (el: HTMLDivElement | null) => {
    (menuRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  };

  const pageLabel = useMemo(() => getPageLabel(pathname), [pathname]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  /* ── Not logged in ── */
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8 text-center shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky">
            <ShieldAlert className="h-6 w-6 text-brand" />
          </div>
          <h1 className="text-lg font-bold text-ink">Khu vực quản trị</h1>
          <p className="mt-1.5 text-sm text-muted">
            Vui lòng đăng nhập bằng tài khoản Admin để tiếp tục.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  /* ── Wrong role ── */
  if (user.role !== "ROLE_ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8 text-center shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50">
            <Lock className="h-6 w-6 text-danger" />
          </div>
          <h1 className="text-lg font-bold text-ink">Không có quyền truy cập</h1>
          <p className="mt-1.5 text-sm text-muted">
            Tài khoản hiện tại không phải là Admin.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] border-r border-line lg:block">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[1080] lg:hidden">
          <div
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-[240px] shadow-xl">
            <SidebarContent pathname={pathname} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-[18px] rounded-lg p-1.5 text-muted hover:bg-canvas"
              aria-label="Đóng menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="lg:pl-[240px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white px-4 sm:px-5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="-ml-1 rounded-lg p-1.5 text-muted transition hover:bg-canvas lg:hidden"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Page title */}
          <h1 className="flex-1 truncate text-sm font-semibold text-ink">
            {pageLabel}
          </h1>

          {/* View website */}
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-canvas hover:text-ink sm:inline-flex"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Xem website
          </Link>

          <NotificationBell />

          {/* Avatar + dropdown */}
          <div className="relative" ref={handleMenuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-line bg-white py-0.5 pl-0.5 pr-2.5 text-sm transition hover:bg-canvas"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-brand text-xs font-bold text-white">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatarUrl} alt={user.fullName} className="h-full w-full object-cover" />
                ) : (
                  initials(user.fullName)
                )}
              </span>
              <span className="hidden max-w-[100px] truncate text-xs font-semibold text-ink sm:block">
                {user.fullName}
              </span>
              <ChevronDown
                className={cn("h-3.5 w-3.5 text-muted transition-transform", menuOpen && "rotate-180")}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-56 overflow-hidden rounded-xl border border-line bg-white shadow-[0_8px_24px_rgba(15,23,42,0.1)]"
              >
                <div className="border-b border-line bg-canvas px-4 py-3">
                  <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                <div className="p-1">
                  <Link href="/admin/settings" role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-canvas hover:text-ink">
                    <User className="h-4 w-4 text-muted" />Hồ sơ cá nhân
                  </Link>
                  <Link href="/admin/settings" role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-canvas hover:text-ink">
                    <Settings className="h-4 w-4 text-muted" />Cài đặt
                  </Link>
                  <Link href="/" target="_blank" rel="noopener noreferrer" role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-canvas hover:text-ink">
                    <ExternalLink className="h-4 w-4 text-muted" />Xem website
                  </Link>
                </div>
                <div className="border-t border-line p-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { logout(); router.push("/"); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-danger transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
