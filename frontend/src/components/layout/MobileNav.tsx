"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useSavedJobs } from "@/lib/saved-jobs";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import {
  Home,
  Search,
  Bookmark,
  FileText,
  User,
  Briefcase,
  Building2,
  LayoutDashboard,
  LogIn,
  BookOpen,
  Users,
  CalendarDays,
} from "lucide-react";

interface MobileNavItem {
  href: string;
  label: string;
  icon: typeof Home;
  badge?: number;
}

function getItems(
  role: string | undefined,
  savedCount: number,
): MobileNavItem[] {
  if (role === "ROLE_CANDIDATE") {
    return [
      { href: "/", label: "Trang chủ", icon: Home },
      { href: "/jobs", label: "Tìm việc", icon: Search },
      { href: "/cv", label: "CV", icon: FileText },
      {
        href: "/saved-jobs",
        label: "Đã lưu",
        icon: Bookmark,
        badge: savedCount,
      },
      { href: "/candidate/profile", label: "Hồ sơ", icon: User },
    ];
  }
  if (role === "ROLE_RECRUITER") {
    return [
      { href: "/recruiter/dashboard", label: "Tổng quan", icon: LayoutDashboard },
      { href: "/recruiter/jobs", label: "Tin tuyển", icon: Briefcase },
      { href: "/recruiter/applications", label: "Ứng viên", icon: Users },
      { href: "/recruiter/interviews", label: "Phỏng vấn", icon: CalendarDays },
      { href: "/recruiter/company", label: "Công ty", icon: Building2 },
    ];
  }
  if (role === "ROLE_ADMIN") {
    return [
      { href: "/", label: "Trang chủ", icon: Home },
      { href: "/jobs", label: "Tìm việc", icon: Search },
      { href: "/companies", label: "Công ty", icon: Building2 },
      { href: "/admin/dashboard", label: "Quản trị", icon: LayoutDashboard },
    ];
  }
  return [
    { href: "/", label: "Trang chủ", icon: Home },
    { href: "/jobs", label: "Tìm việc", icon: Search },
    { href: "/companies", label: "Công ty", icon: Building2 },
    { href: "/career-guide", label: "Cẩm nang", icon: BookOpen },
    { href: "/login", label: "Đăng nhập", icon: LogIn },
  ];
}

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { saved } = useSavedJobs();
  const mounted = useMounted();

  // Ẩn thanh điều hướng ở các khu vực đã có điều hướng riêng hoặc cần tập trung.
  const hidden =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/register" ||
    pathname.startsWith("/register/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/recruiter") ||
    /^\/jobs\/[^/]+$/.test(pathname);

  if (hidden) return null;

  const items = getItems(mounted ? user?.role : undefined, saved.length);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/jobs")
      return pathname === "/jobs" || pathname.startsWith("/jobs/");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Điều hướng nhanh trên di động"
      className="fixed inset-x-0 bottom-0 z-[1030] flex h-[calc(52px+env(safe-area-inset-bottom))] border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.04)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex w-full max-w-lg items-stretch justify-around">
        {items.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition",
                active ? "text-brand" : "text-muted hover:text-ink-soft",
              )}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" />
              )}
              <span className="relative">
                <Icon
                  className={cn("h-[20px] w-[20px]", active && "stroke-[2.4]")}
                />
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
