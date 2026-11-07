"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { AdminDashboardStats } from "@/types/admin";
import { getApiErrorMessage } from "@/lib/api-error";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import {
  Users,
  UserCheck,
  UserCog,
  UserX,
  Building2,
  Briefcase,
  BriefcaseBusiness,
  BriefcaseIcon,
  FileText,
  Clock,
  ArrowRight,
} from "lucide-react";

const statCards = [
  {
    key: "totalUsers",
    label: "Tổng người dùng",
    icon: Users,
    color: "bg-sky text-brand",
  },
  {
    key: "totalCandidates",
    label: "Ứng viên",
    icon: UserCheck,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "totalRecruiters",
    label: "Nhà tuyển dụng",
    icon: UserCog,
    color: "bg-violet-50 text-violet-700",
  },
  {
    key: "totalBannedUsers",
    label: "Tài khoản bị khóa",
    icon: UserX,
    color: "bg-rose-50 text-rose-700",
  },
  {
    key: "totalCompanies",
    label: "Công ty",
    icon: Building2,
    color: "bg-sky text-brand-strong",
  },
  {
    key: "totalJobs",
    label: "Tổng tin tuyển dụng",
    icon: Briefcase,
    color: "bg-sky text-ink-soft",
  },
  {
    key: "totalActiveJobs",
    label: "Tin đang tuyển",
    icon: BriefcaseBusiness,
    color: "bg-teal-50 text-teal-700",
  },
  {
    key: "totalClosedJobs",
    label: "Tin đã đóng",
    icon: BriefcaseIcon,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "totalApplications",
    label: "Hồ sơ ứng tuyển",
    icon: FileText,
    color: "bg-sky text-brand",
  },
  {
    key: "totalPendingApplications",
    label: "Hồ sơ chờ xử lý",
    icon: Clock,
    color: "bg-cyan-50 text-cyan-700",
  },
] as const;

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
    <div className="space-y-8">
      {/* Thẻ thống kê */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = data?.[card.key] ?? 0;
          return (
            <div
              key={card.key}
              className="flex items-center gap-3 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-4 "
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${card.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-muted">
                  {card.label}
                </p>
                <p className="text-xl font-bold text-ink">
                  {value.toLocaleString("vi-VN")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lối tắt quản lý */}
      <div>
        <h2 className="mb-3 text-lg font-bold text-ink">Quản lý nhanh</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            href="/admin/users"
            className="group rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition-all hover:border-brand/40 hover:shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
          >
            <div className="flex items-center justify-between">
              <Users className="h-6 w-6 text-brand" />
              <ArrowRight className="h-4 w-4 text-line transition-colors group-hover:text-brand" />
            </div>
            <p className="mt-3 font-semibold text-ink">Quản lý người dùng</p>
            <p className="mt-1 text-xs text-muted">
              Khóa / kích hoạt tài khoản ứng viên và nhà tuyển dụng.
            </p>
          </Link>

          <Link
            href="/admin/companies"
            className="group rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition-all hover:border-brand/40 hover:shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
          >
            <div className="flex items-center justify-between">
              <Building2 className="h-6 w-6 text-brand" />
              <ArrowRight className="h-4 w-4 text-line transition-colors group-hover:text-brand" />
            </div>
            <p className="mt-3 font-semibold text-ink">Quản lý công ty</p>
            <p className="mt-1 text-xs text-muted">
              Theo dõi hồ sơ doanh nghiệp đã đăng ký trên hệ thống.
            </p>
          </Link>

          <Link
            href="/admin/jobs"
            className="group rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 transition-all hover:border-brand/40 hover:shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
          >
            <div className="flex items-center justify-between">
              <Briefcase className="h-6 w-6 text-brand" />
              <ArrowRight className="h-4 w-4 text-line transition-colors group-hover:text-brand" />
            </div>
            <p className="mt-3 font-semibold text-ink">
              Quản lý tin tuyển dụng
            </p>
            <p className="mt-1 text-xs text-muted">
              Ẩn hoặc đóng các tin tuyển dụng vi phạm quy định.
            </p>
          </Link>
        </div>
      </div>

      <div className="mt-8 max-w-md">
        <ChangePasswordCard />
      </div>
    </div>
  );
}
