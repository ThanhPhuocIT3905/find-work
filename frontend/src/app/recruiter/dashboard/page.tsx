"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { RecruiterDashboardResponse } from "@/types/recruiter";
import { INTERVIEW_MODE_LABELS } from "@/types/recruiter";
import { formatDate, formatDateTime, initials, timeAgo } from "@/lib/format";
import { ApplicationStatusBadge, JobStatusBadge } from "@/components/ui/status-badge";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Video,
} from "lucide-react";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
];

const STAT_CARDS = [
  {
    key: "activeJobs" as const,
    label: "Tin đang tuyển",
    hint: "Tin đang hoạt động",
    href: "/recruiter/jobs?status=ACTIVE",
    icon: Briefcase,
    tone: "bg-sky text-brand",
  },
  {
    key: "totalApplications" as const,
    label: "Tổng ứng viên",
    hint: "Tổng hồ sơ đã nhận",
    href: "/recruiter/applications",
    icon: Users,
    tone: "bg-indigo-50 text-indigo-600",
  },
  {
    key: "newApplications" as const,
    label: "Ứng viên mới",
    hint: "Hồ sơ chưa xem xét",
    href: "/recruiter/applications?status=APPLIED",
    icon: UserPlus,
    tone: "bg-blue-50 text-blue-600",
  },
  {
    key: "reviewing" as const,
    label: "Đang xem xét",
    hint: "Hồ sơ đang sàng lọc",
    href: "/recruiter/applications?status=REVIEWING",
    icon: Clock,
    tone: "bg-amber-50 text-amber-600",
  },
  {
    key: "shortlisted" as const,
    label: "Đang phỏng vấn",
    hint: "Hồ sơ vào vòng trong",
    href: "/recruiter/applications?status=SHORTLISTED",
    icon: CalendarDays,
    tone: "bg-purple-50 text-purple-600",
  },
  {
    key: "hired" as const,
    label: "Đã tuyển",
    hint: "Ứng viên trúng tuyển",
    href: "/recruiter/applications?status=ACCEPTED",
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-600",
  },
];

export default function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [days, setDays] = useState(30);

  const dashboardQuery = useQuery<RecruiterDashboardResponse>({
    queryKey: ["recruiter-dashboard", user?.id, days],
    queryFn: async () => {
      const res = await api.get<RecruiterDashboardResponse>(
        `/recruiter/dashboard?days=${days}`,
      );
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const data = dashboardQuery.data;
  const stats = data?.stats;
  const trend = useMemo(() => {
    const points = data?.applicationTrend ?? [];
    return points.slice(-14);
  }, [data?.applicationTrend]);
  const maxTrend = Math.max(1, ...trend.map((point) => point.count));
  const maxJobApplications = Math.max(
    1,
    ...(data?.topJobs ?? []).map((job) => job.applications),
  );

  if (dashboardQuery.isLoading) {
    return <LoadingState message="Đang tải dashboard tuyển dụng..." />;
  }

  if (dashboardQuery.isError) {
    return (
      <ErrorState
        title="Không thể tải dashboard"
        message={getApiErrorMessage(
          dashboardQuery.error,
          "Vui lòng kiểm tra hồ sơ doanh nghiệp và thử lại.",
        )}
        onRetry={() => dashboardQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            Tổng quan tuyển dụng
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Chào mừng trở lại, {user?.fullName ?? "bạn"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {data?.company?.name
              ? `Đang quản lý tuyển dụng cho ${data.company.name}.`
              : "Hoàn tất hồ sơ doanh nghiệp để bắt đầu đăng tin."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/recruiter/jobs/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.22)] transition hover:bg-brand-strong"
          >
            <Plus className="h-4 w-4" /> Đăng tin tuyển dụng
          </Link>
          <Link
            href="/recruiter/applications?status=APPLIED"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
          >
            <Inbox className="h-4 w-4" /> Xem hồ sơ mới
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key] ?? 0;
          return (
            <Link
              key={card.key}
              href={card.href}
              className="group rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl",
                    card.tone,
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-line transition group-hover:text-brand" />
              </div>
              <p className="mt-3 text-2xl font-bold leading-none text-ink">
                {value}
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-soft">
                {card.label}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted">{card.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Chart + recent applications */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <TrendingUp className="h-4 w-4 text-brand" />
                  Lượng hồ sơ ứng tuyển
                </h3>
                <p className="mt-0.5 text-[11px] text-muted">
                  Số hồ sơ nhận được theo ngày trong {days} ngày gần nhất.
                </p>
              </div>
              <div className="flex rounded-lg border border-line bg-canvas p-0.5">
                {PERIODS.map((period) => (
                  <button
                    key={period.days}
                    type="button"
                    onClick={() => setDays(period.days)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                      days === period.days
                        ? "bg-white text-brand shadow-sm"
                        : "text-muted hover:text-ink-soft",
                    )}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
            </div>

            {trend.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-line bg-canvas px-4 py-10 text-center text-xs text-muted">
                Chưa có dữ liệu ứng tuyển trong khoảng thời gian này.
              </div>
            ) : (
              <div className="mt-5">
                <div className="flex h-40 items-end gap-1.5 overflow-x-auto pb-1">
                  {trend.map((point) => {
                    const height =
                      point.count === 0
                        ? 4
                        : Math.max(10, Math.round((point.count / maxTrend) * 100));
                    return (
                      <div
                        key={point.date}
                        className="group flex h-full min-w-[14px] flex-1 flex-col items-center justify-end gap-1"
                        title={`${formatDate(point.date)}: ${point.count} hồ sơ`}
                      >
                        <span className="text-[9px] font-semibold text-muted opacity-0 transition group-hover:opacity-100">
                          {point.count}
                        </span>
                        <div className="relative w-full flex-1">
                          <div
                            className="absolute inset-x-0 bottom-0 rounded-t-md bg-brand/80 transition group-hover:bg-brand"
                            style={{ height: `${height}%` }}
                          />
                        </div>
                        <span className="text-[8px] text-muted">
                          {point.date.slice(8, 10)}/{point.date.slice(5, 7)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[10.5px] text-muted">
                  <span>Tổng: {trend.reduce((sum, p) => sum + p.count, 0)} hồ sơ</span>
                  <span>Cao nhất: {maxTrend} hồ sơ/ngày</span>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Users className="h-4 w-4 text-brand" />
                  Ứng viên mới nhất
                </h3>
                <p className="mt-0.5 text-[11px] text-muted">
                  Hồ sơ vừa ứng tuyển vào các tin của công ty.
                </p>
              </div>
              <Link
                href="/recruiter/applications"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
              >
                Xem tất cả <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {!data?.recentApplications?.length ? (
              <div className="px-5 py-10 text-center">
                <Inbox className="mx-auto h-8 w-8 text-line" />
                <p className="mt-2 text-xs text-muted">
                  Chưa có hồ sơ ứng tuyển nào. Hãy đăng tin để nhận ứng viên.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-line">
                {data.recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/recruiter/applications/${app.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition hover:bg-sky/5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky text-[11px] font-bold text-brand">
                      {initials(app.candidateName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-xs font-bold text-ink">
                          {app.candidateName}
                        </p>
                        <ApplicationStatusBadge status={app.status} />
                      </div>
                      <p className="truncate text-[11px] text-muted">
                        {app.jobTitle} • {timeAgo(app.appliedAt)}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-line" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Sparkles className="h-4 w-4 text-brand" />
              Việc cần làm
            </h3>
            <div className="mt-3 space-y-2">
              <QuickAction
                href="/recruiter/jobs/create"
                icon={Plus}
                title="Đăng tin tuyển dụng mới"
                hint="Tiếp cận thêm ứng viên phù hợp"
              />
              <QuickAction
                href="/recruiter/applications?status=APPLIED"
                icon={FileText}
                title={`Duyệt ${stats?.newApplications ?? 0} hồ sơ mới`}
                hint="Phản hồi ứng viên sớm để tăng tỷ lệ tuyển"
              />
              <QuickAction
                href="/recruiter/candidates"
                icon={Search}
                title="Tìm kiếm ứng viên chủ động"
                hint="Tìm theo kỹ năng, vị trí, từ khóa"
              />
              <QuickAction
                href="/recruiter/interviews"
                icon={CalendarDays}
                title="Lên lịch phỏng vấn"
                hint="Chọn ứng viên và thời gian phù hợp"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <CalendarDays className="h-4 w-4 text-brand" />
                Lịch phỏng vấn sắp tới
              </h3>
              <Link
                href="/recruiter/interviews"
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Xem lịch
              </Link>
            </div>
            {!data?.upcomingInterviews?.length ? (
              <p className="mt-4 rounded-xl border border-dashed border-line bg-canvas px-3 py-6 text-center text-[11px] text-muted">
                Chưa có lịch phỏng vấn nào sắp tới.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.upcomingInterviews.map((interview) => (
                  <div
                    key={interview.id}
                    className="rounded-xl border border-line bg-canvas p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink">
                          {interview.candidateName}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">
                          {interview.jobTitle}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[9px] font-semibold text-ink-soft ring-1 ring-line">
                        {interview.mode === "ONLINE" ? (
                          <Video className="h-2.5 w-2.5" />
                        ) : (
                          <CalendarDays className="h-2.5 w-2.5" />
                        )}
                        {INTERVIEW_MODE_LABELS[interview.mode]}
                      </span>
                    </div>
                    <p className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-brand">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(interview.scheduledAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <Clock className="h-4 w-4 text-amber-500" />
                Tin sắp hết hạn
              </h3>
              <Link
                href="/recruiter/jobs?status=ACTIVE"
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Quản lý tin
              </Link>
            </div>
            {!data?.expiringJobs?.length ? (
              <p className="mt-4 rounded-xl border border-dashed border-line bg-canvas px-3 py-6 text-center text-[11px] text-muted">
                Không có tin nào hết hạn trong 14 ngày tới.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.expiringJobs.map((job) => (
                  <Link
                    key={job.id}
                    href={`/recruiter/jobs/${job.id}/applications`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-100 bg-amber-50/50 px-3 py-2.5 transition hover:bg-amber-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">
                        {job.title}
                      </p>
                      <p className="text-[10.5px] text-amber-700">
                        Hết hạn {formatDate(job.deadline)} • {job.applications} hồ sơ
                      </p>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Top jobs performance */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <BarChart3 className="h-4 w-4 text-brand" />
              Hiệu quả tin tuyển dụng
            </h3>
            <p className="mt-0.5 text-[11px] text-muted">
              Top tin nhận nhiều hồ sơ nhất của công ty.
            </p>
          </div>
          <Link
            href="/recruiter/reports"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
          >
            Xem báo cáo chi tiết <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {!data?.topJobs?.length ? (
          <p className="mt-4 rounded-xl border border-dashed border-line bg-canvas px-4 py-8 text-center text-xs text-muted">
            Chưa có tin tuyển dụng nào. Hãy đăng tin đầu tiên của bạn.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {data.topJobs.map((job) => (
              <div key={job.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <Link
                      href={`/recruiter/jobs/${job.id}/applications`}
                      className="truncate font-semibold text-ink hover:text-brand"
                    >
                      {job.title}
                    </Link>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <span className="shrink-0 font-semibold text-ink-soft">
                    {job.applications} hồ sơ
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-brand/80"
                    style={{
                      width: `${Math.max(4, Math.round((job.applications / maxJobApplications) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  title,
  hint,
}: {
  href: string;
  icon: typeof Plus;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 transition hover:border-brand/30 hover:bg-sky/40"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-brand ring-1 ring-line">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[11.5px] font-bold text-ink">
          {title}
        </span>
        <span className="block truncate text-[10.5px] text-muted">{hint}</span>
      </span>
    </Link>
  );
}
