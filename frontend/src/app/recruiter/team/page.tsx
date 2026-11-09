"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import type { CompanyResponse } from "@/types/company";
import { initials } from "@/lib/format";
import { LoadingState } from "@/components/ui/loading-state";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  Info,
  Mail,
  Settings,
  ShieldCheck,
  User,
  UsersRound,
} from "lucide-react";

const PERMISSIONS = [
  "Quản lý tin tuyển dụng và hồ sơ ứng viên",
  "Tìm kiếm ứng viên và tạo lịch phỏng vấn",
  "Cập nhật hồ sơ công ty và thương hiệu tuyển dụng",
  "Sử dụng công cụ AI và xem báo cáo tuyển dụng",
  "Quản lý cài đặt tài khoản và bảo mật",
];

export default function RecruiterTeamPage() {
  const { user } = useAuth();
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

  if (companyQuery.isLoading) {
    return <LoadingState message="Đang tải thông tin nhân sự..." />;
  }

  const company = companyQuery.data;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Quản lý nhân sự
        </h2>
        <p className="mt-1 text-sm text-muted">
          Thành viên có quyền truy cập Employer Portal của doanh nghiệp.
        </p>
      </div>

      <div className="rounded-2xl border border-brand/20 bg-brand-soft p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand ring-1 ring-brand/20">
            <Info className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">
              Mô hình tài khoản hiện tại
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              FindWork hiện quản lý mỗi doanh nghiệp gắn với một tài khoản nhà
              tuyển dụng. Toàn bộ tin tuyển dụng, ứng viên, lịch phỏng vấn và
              báo cáo thuộc cùng tài khoản này. Tính năng mời nhiều thành viên
              với phân quyền riêng chưa được hỗ trợ.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <UsersRound className="h-4 w-4 text-brand" />
              Thành viên
            </h3>
            <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold text-ink-soft ring-1 ring-line">
              1 thành viên
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
                {user?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(user?.fullName)
                )}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ink">
                  {user?.fullName ?? "Nhà tuyển dụng"}
                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                </p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
                {user?.phone && (
                  <p className="text-[10.5px] text-muted">{user.phone}</p>
                )}
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              <ShieldCheck className="h-3 w-3" /> Quản trị viên
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
              Quyền hạn hiện tại
            </p>
            <ul className="mt-2 space-y-1.5">
              {PERMISSIONS.map((permission) => (
                <li
                  key={permission}
                  className="flex items-start gap-2 text-xs text-ink-soft"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {permission}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-line bg-white px-4 py-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <Info className="h-3.5 w-3.5" />
              Cần thêm thành viên? Hãy dùng chung tài khoản doanh nghiệp hoặc
              liên hệ FindWork để được tư vấn.
            </p>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Building2 className="h-4 w-4 text-brand" />
              Doanh nghiệp
            </h3>
            <p className="mt-2 text-sm font-bold text-ink">
              {company?.name ?? "Chưa tạo hồ sơ công ty"}
            </p>
            {company?.email && (
              <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted">
                <Mail className="h-3 w-3" /> {company.email}
              </p>
            )}
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-3 w-3" />
              {company?.verified ? "Đã xác minh" : "Chưa xác minh"}
            </p>
            <Link
              href="/recruiter/company"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Xem hồ sơ công ty <ArrowRight className="h-3 w-3" />
            </Link>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Settings className="h-4 w-4 text-brand" />
              Tài khoản
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Cập nhật thông tin cá nhân, ảnh đại diện và mật khẩu đăng nhập.
            </p>
            <Link
              href="/recruiter/settings"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              <User className="h-3.5 w-3.5" /> Đi tới cài đặt
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
