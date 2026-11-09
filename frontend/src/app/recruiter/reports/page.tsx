"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Job, PageResponse } from "@/types/job";
import type { RecruiterDashboardResponse } from "@/types/recruiter";
import { formatDate } from "@/lib/format";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Inbox,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
];

function csvCell(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export default function RecruiterReportsPage() {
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

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", "reports", user?.id],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/recruiter/jobs?size=50");
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const data = dashboardQuery.data;
  const stats = data?.stats;
  const jobs = useMemo(
    () => jobsQuery.data?.content ?? [],
    [jobsQuery.data?.content],
  );
  const trend = data?.applicationTrend ?? [];
  const maxTrend = Math.max(1, ...trend.map((point) => point.count));
  const totalApplications = stats?.totalApplications ?? 0;
  const hired = stats?.hired ?? 0;
  const conversion = totalApplications
    ? Math.round((hired / totalApplications) * 100)
    : 0;

  const jobRows = useMemo(() => {
    return [...jobs]
      .map((job) => ({
        id: job.id,
        title: job.title,
        status: job.status,
        applications: job.applicationCount ?? 0,
        deadline: job.deadline,
        createdAt: job.createdAt,
      }))
      .sort((a, b) => b.applications - a.applications);
  }, [jobs]);

  const summaryCards = [
    {
      label: "Tổng hồ sơ",
      value: totalApplications,
      icon: Users,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Hồ sơ mới",
      value: stats?.newApplications ?? 0,
      icon: UserPlus,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Đang xem xét",
      value: stats?.reviewing ?? 0,
      icon: Clock,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Vào vòng trong",
      value: stats?.shortlisted ?? 0,
      icon: Briefcase,
      tone: "bg-purple-50 text-purple-600",
    },
    {
      label: "Đã tuyển",
      value: hired,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Tỷ lệ tuyển",
      value: `${conversion}%`,
      icon: TrendingUp,
      tone: "bg-brand-soft text-brand-strong",
    },
  ];

  const handleExport = () => {
    if (!data) return;
    const rows: string[] = [];
    rows.push(
      [
        "Bao cao tuyen dung FindWork",
        `Khoang thoi gian: ${days} ngay`,
        `Xuat luc: ${new Date().toLocaleString("vi-VN")}`,
      ]
        .map(csvCell)
        .join(","),
    );
    rows.push("");
    rows.push(["Chi so", "Gia tri"].map(csvCell).join(","));
    rows.push(["Tong ho so", totalApplications].map(csvCell).join(","));
    rows.push(["Ho so moi", stats?.newApplications ?? 0].map(csvCell).join(","));
    rows.push(["Dang xem xet", stats?.reviewing ?? 0].map(csvCell).join(","));
    rows.push(
      ["Vao vong trong", stats?.shortlisted ?? 0].map(csvCell).join(","),
    );
    rows.push(["Da tuyen", hired].map(csvCell).join(","));
    rows.push(["Tu choi", stats?.rejected ?? 0].map(csvCell).join(","));
    rows.push(["Ty le tuyen (%)", conversion].map(csvCell).join(","));
    rows.push("");
    rows.push(["Ngay", "So ho so"].map(csvCell).join(","));
    trend.forEach((point) => {
      rows.push([point.date, point.count].map(csvCell).join(","));
    });
    rows.push("");
    rows.push(
      ["Tin tuyen dung", "Trang thai", "So ho so", "Han chot", "Ngay tao"]
        .map(csvCell)
        .join(","),
    );
    jobRows.forEach((job) => {
      rows.push(
        [
          job.title,
          job.status,
          job.applications,
          job.deadline ? formatDate(job.deadline) : "",
          job.createdAt ? formatDate(job.createdAt) : "",
        ]
          .map(csvCell)
          .join(","),
      );
    });

    // BOM để Excel hiển thị đúng tiếng Việt.
    const blob = new Blob(["\ufeff" + rows.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `findwork-bao-cao-tuyen-dung-${days}ngay-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (dashboardQuery.isLoading) {
    return <LoadingState message="Đang tổng hợp báo cáo tuyển dụng..." />;
  }

  if (dashboardQuery.isError) {
    return (
      <ErrorState
        title="Không thể tải báo cáo"
        message={getApiErrorMessage(
          dashboardQuery.error,
          "Vui lòng kiểm tra hồ sơ doanh nghiệp và thử lại.",
        )}
        onRetry={() => dashboardQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Báo cáo tuyển dụng
          </h2>
          <p className="mt-1 text-sm text-muted">
            Theo dõi hiệu quả tuyển dụng theo khoảng thời gian và từng tin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-line bg-white p-0.5">
            {PERIODS.map((period) => (
              <button
                key={period.days}
                type="button"
                onClick={() => setDays(period.days)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[11px] font-semibold transition",
                  days === period.days
                    ? "bg-brand text-white"
                    : "text-muted hover:text-ink-soft",
                )}
              >
                {period.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky hover:text-brand disabled:opacity-60"
          >
            <Download className="h-4 w-4" /> Xuất CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl",
                  card.tone,
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <p className="mt-3 text-2xl font-bold leading-none text-ink">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-muted">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <BarChart3 className="h-4 w-4 text-brand" />
              Hồ sơ theo ngày
            </h3>
            <p className="mt-0.5 text-[11px] text-muted">
              {days} ngày gần nhất · tổng{" "}
              {trend.reduce((sum, point) => sum + point.count, 0)} hồ sơ
            </p>
          </div>
        </div>

        {trend.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line bg-canvas px-4 py-10 text-center text-xs text-muted">
            Chưa có dữ liệu ứng tuyển trong khoảng thời gian này.
          </p>
        ) : (
          <div className="mt-5">
            <div className="flex h-44 items-end gap-1 overflow-x-auto pb-1">
              {trend.map((point) => {
                const height =
                  point.count === 0
                    ? 4
                    : Math.max(10, Math.round((point.count / maxTrend) * 100));
                return (
                  <div
                    key={point.date}
                    className="group flex h-full min-w-[12px] flex-1 flex-col items-center justify-end gap-1"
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
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <FileText className="h-4 w-4 text-brand" />
              Hiệu quả từng tin tuyển dụng
            </h3>
            <p className="mt-0.5 text-[11px] text-muted">
              Sắp xếp theo số hồ sơ nhận được.
            </p>
          </div>
          <Link
            href="/recruiter/jobs"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
          >
            Quản lý tin <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {jobsQuery.isLoading ? (
          <div className="px-5 py-8">
            <LoadingState message="Đang tải danh sách tin..." compact />
          </div>
        ) : jobsQuery.isError ? (
          <div className="px-5 py-6">
            <ErrorState
              title="Không thể tải danh sách tin"
              message={getApiErrorMessage(
                jobsQuery.error,
                "Vui lòng thử lại sau.",
              )}
              onRetry={() => jobsQuery.refetch()}
            />
          </div>
        ) : jobRows.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Inbox className="mx-auto h-8 w-8 text-line" />
            <p className="mt-2 text-xs text-muted">
              Chưa có tin tuyển dụng nào để thống kê.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-line bg-canvas text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-bold">Tin tuyển dụng</th>
                  <th className="px-4 py-3 font-bold">Trạng thái</th>
                  <th className="px-4 py-3 text-right font-bold">Hồ sơ</th>
                  <th className="px-4 py-3 font-bold">Hạn chót</th>
                  <th className="px-4 py-3 text-right font-bold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {jobRows.map((job) => (
                  <tr key={job.id} className="transition hover:bg-sky/5">
                    <td className="px-4 py-3">
                      <p className="max-w-[320px] truncate font-semibold text-ink">
                        {job.title}
                      </p>
                      <p className="text-[10.5px] text-muted">
                        Tạo {job.createdAt ? formatDate(job.createdAt) : "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <JobStatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-ink">
                      {job.applications}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {job.deadline ? formatDate(job.deadline) : "Không giới hạn"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/recruiter/jobs/${job.id}/applications`}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-soft transition hover:bg-sky hover:text-brand"
                      >
                        Xem hồ sơ <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
