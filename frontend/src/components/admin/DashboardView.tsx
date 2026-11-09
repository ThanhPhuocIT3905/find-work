"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { AdminDashboardStats } from "@/types/admin";
import { getApiErrorMessage } from "@/lib/api-error";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Users,
  UserCheck,
  UserCog,
  UserX,
  Building2,
  Briefcase,
  BriefcaseBusiness,
  FileText,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Stat cards                                                           */
/* ------------------------------------------------------------------ */

type StatKey = keyof AdminDashboardStats;

interface StatCard {
  key: StatKey;
  label: string;
  icon: typeof Users;
  iconCls: string;
  bgCls: string;
}

const STAT_CARDS: StatCard[] = [
  { key: "totalUsers",              label: "Tổng người dùng",    icon: Users,            iconCls: "text-brand",       bgCls: "bg-sky" },
  { key: "totalCandidates",         label: "Ứng viên",           icon: UserCheck,        iconCls: "text-brand",       bgCls: "bg-sky" },
  { key: "totalRecruiters",         label: "Nhà tuyển dụng",     icon: UserCog,          iconCls: "text-brand",       bgCls: "bg-sky" },
  { key: "totalBannedUsers",        label: "Tài khoản bị khóa",  icon: UserX,            iconCls: "text-danger",      bgCls: "bg-rose-50" },
  { key: "totalCompanies",          label: "Công ty",            icon: Building2,        iconCls: "text-brand",       bgCls: "bg-sky" },
  { key: "totalJobs",               label: "Tổng tin tuyển dụng",icon: Briefcase,        iconCls: "text-brand",       bgCls: "bg-sky" },
  { key: "totalActiveJobs",         label: "Tin đang tuyển",     icon: BriefcaseBusiness,iconCls: "text-success",     bgCls: "bg-emerald-50" },
  { key: "totalApplications",       label: "Hồ sơ ứng tuyển",   icon: FileText,         iconCls: "text-brand",       bgCls: "bg-sky" },
];

/* ------------------------------------------------------------------ */
/*  Quick links (pending tasks)                                         */
/* ------------------------------------------------------------------ */

interface PendingLink {
  href: string;
  label: string;
  sub: string;
  icon: typeof Users;
  countKey?: StatKey;
}

const PENDING_LINKS: PendingLink[] = [
  { href: "/admin/jobs?status=DRAFT",   label: "Tin chờ duyệt",        sub: "Bản nháp chưa được phê duyệt",         icon: Briefcase,  countKey: "totalJobs" },
  { href: "/admin/moderation",          label: "Kiểm duyệt nội dung",  sub: "Tin tuyển dụng cần xem xét",           icon: ShieldCheck },
  { href: "/admin/users?status=BANNED", label: "Tài khoản bị khóa",    sub: "Cần xem xét lại trạng thái",          icon: UserX,      countKey: "totalBannedUsers" },
  { href: "/admin/users",               label: "Hồ sơ chờ xử lý",      sub: "Ứng tuyển chưa được phản hồi",         icon: Clock,      countKey: "totalPendingApplications" },
];

/* ------------------------------------------------------------------ */
/*  Quick action cards                                                   */
/* ------------------------------------------------------------------ */

const QUICK_ACTIONS = [
  { href: "/admin/users",     label: "Người dùng",     sub: "Quản lý tài khoản",          icon: Users },
  { href: "/admin/companies", label: "Công ty",        sub: "Danh sách doanh nghiệp",     icon: Building2 },
  { href: "/admin/jobs",      label: "Tin tuyển dụng", sub: "Tất cả tin đăng",            icon: Briefcase },
  { href: "/admin/moderation",label: "Kiểm duyệt",     sub: "Phê duyệt nội dung",         icon: ShieldCheck },
];

/* ------------------------------------------------------------------ */
/*  DashboardView                                                        */
/* ------------------------------------------------------------------ */

export function DashboardView() {
  const { user } = useAuth();

  const statsQuery = useQuery<AdminDashboardStats>({
    queryKey: ["admin-dashboard-stats"],
    queryFn: async () => {
      const res = await api.get<AdminDashboardStats>("/admin/dashboard/stats");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  if (statsQuery.isLoading) {
    return <LoadingState message="Đang tải số liệu thống kê..." />;
  }

  if (statsQuery.isError) {
    return (
      <ErrorState
        title="Không tải được số liệu thống kê"
        message={getApiErrorMessage(statsQuery.error, "Vui lòng thử lại sau.")}
        onRetry={() => statsQuery.refetch()}
      />
    );
  }

  const data = statsQuery.data;

  return (
    <div className="space-y-6">
      {/* ── Page heading ── */}
      <div>
        <h2 className="text-xl font-bold text-ink">Tổng quan hệ thống</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Chào mừng,{" "}
          <span className="font-semibold text-ink">{user?.fullName}</span>.
          Dưới đây là tình trạng hoạt động của Find Work.
        </p>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = data?.[card.key] ?? 0;
          return (
            <div
              key={card.key}
              className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bgCls}`}
              >
                <Icon className={`h-5 w-5 ${card.iconCls}`} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] text-muted">{card.label}</p>
                <p className="text-xl font-bold text-ink">
                  {value.toLocaleString("vi-VN")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Two-column section ── */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Pending tasks */}
        <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-ink">Việc cần xử lý</h3>
            <p className="mt-0.5 text-xs text-muted">Các mục đang chờ hành động từ Admin</p>
          </div>
          <ul className="divide-y divide-line">
            {PENDING_LINKS.map((item) => {
              const Icon = item.icon;
              const count = item.countKey ? (data?.[item.countKey] ?? 0) : null;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-canvas"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky">
                      <Icon className="h-4 w-4 text-brand" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{item.label}</p>
                      <p className="text-xs text-muted">{item.sub}</p>
                    </div>
                    {count !== null && (
                      <span className="shrink-0 rounded-full bg-sky px-2 py-0.5 text-xs font-semibold text-brand">
                        {count}
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 shrink-0 text-line transition-colors group-hover:text-brand" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Quick access */}
        <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-ink">Truy cập nhanh</h3>
            <p className="mt-0.5 text-xs text-muted">Các chức năng quản trị thường dùng</p>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group rounded-xl border border-line p-4 transition-colors hover:border-brand/30 hover:bg-canvas"
                >
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-sky">
                    <Icon className="h-4 w-4 text-brand" />
                  </div>
                  <p className="text-sm font-semibold text-ink">{action.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{action.sub}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
