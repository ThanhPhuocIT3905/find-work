"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import type {
  AdminAiResultItem,
  AdminAiStats,
} from "@/types/admin";
import type { PageResponse } from "@/types/job";
import { AI_TOOL_LABELS } from "@/types/ai-tools";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Activity,
  BarChart3,
  Bot,
  Loader2,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

const PAGE_SIZE = 20;

function toolLabel(tool: string) {
  return AI_TOOL_LABELS[tool] ?? tool;
}

export function AdminAiView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [pendingDelete, setPendingDelete] =
    useState<AdminAiResultItem | null>(null);

  const statsQuery = useQuery<AdminAiStats>({
    queryKey: ["admin-ai-stats"],
    queryFn: async () => {
      const res = await api.get<AdminAiStats>("/admin/ai-tools/stats");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const recentQuery = useQuery<PageResponse<AdminAiResultItem>>({
    queryKey: ["admin-ai-recent", page],
    queryFn: async () => {
      const res = await api.get<PageResponse<AdminAiResultItem>>(
        `/admin/ai-tools/recent?page=${page}&size=${PAGE_SIZE}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/ai-tools/${id}`);
    },
    onSuccess: () => {
      toast.success("Đã xoá kết quả AI.");
      setPendingDelete(null);
      queryClient.invalidateQueries({ queryKey: ["admin-ai-stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin-ai-recent"] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xoá kết quả AI."));
    },
  });

  const stats = statsQuery.data;
  const items = recentQuery.data?.content ?? [];
  const totalElements = recentQuery.data?.totalElements ?? 0;
  const totalPages = recentQuery.data?.totalPages ?? 0;
  const maxToolCount = Math.max(
    1,
    ...(stats?.tools.map((item) => item.count) ?? []),
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
          <Bot className="h-5 w-5 text-brand" />
          AI & Kiểm duyệt
        </h2>
        <p className="mt-1 text-sm text-muted">
          Theo dõi mức sử dụng các công cụ AI và xoá những kết quả không phù hợp.
        </p>
      </div>

      {statsQuery.isLoading ? (
        <LoadingState message="Đang tải thống kê AI..." compact />
      ) : statsQuery.isError ? (
        <ErrorState
          title="Không thể tải thống kê AI"
          message={getApiErrorMessage(
            statsQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => statsQuery.refetch()}
        />
      ) : stats ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="cl-card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <Activity className="h-3.5 w-3.5 text-brand" /> Tổng kết quả
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {stats.totalResults}
            </p>
          </div>
          <div className="cl-card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <BarChart3 className="h-3.5 w-3.5 text-brand" /> 7 ngày gần đây
            </p>
            <p className="mt-1 text-2xl font-extrabold text-brand">
              {stats.resultsLast7Days}
            </p>
          </div>
          <div className="cl-card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <Users className="h-3.5 w-3.5 text-brand" /> Người dùng
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {stats.distinctUsers}
            </p>
          </div>
          <div className="cl-card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" /> Công cụ có dữ
              liệu
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {stats.tools.length}
            </p>
          </div>
        </div>
      ) : null}

      {stats && stats.tools.length > 0 && (
        <div className="cl-card p-5">
          <p className="text-sm font-bold text-ink">Mức sử dụng theo công cụ</p>
          <div className="mt-3 space-y-2.5">
            {stats.tools.map((item) => (
              <div key={item.tool}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink-soft">
                    {toolLabel(item.tool)}
                  </span>
                  <span className="font-bold text-ink">{item.count}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{
                      width: `${Math.round((item.count / maxToolCount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="cl-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink">Kết quả gần đây</p>
          <p className="text-xs text-muted">
            {totalElements} kết quả đã lưu
          </p>
        </div>

        {recentQuery.isLoading ? (
          <LoadingState message="Đang tải kết quả AI..." compact />
        ) : recentQuery.isError ? (
          <div className="mt-3">
            <ErrorState
              title="Không thể tải kết quả AI"
              message={getApiErrorMessage(
                recentQuery.error,
                "Vui lòng thử lại sau.",
              )}
              onRetry={() => recentQuery.refetch()}
            />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              icon={Bot}
              title="Chưa có kết quả AI nào"
              description="Khi ứng viên hoặc nhà tuyển dụng sử dụng công cụ AI, kết quả sẽ xuất hiện tại đây."
            />
          </div>
        ) : (
          <>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
                    <th className="pb-2 pr-3 font-semibold">Công cụ</th>
                    <th className="pb-2 pr-3 font-semibold">Nội dung</th>
                    <th className="pb-2 pr-3 font-semibold">Người dùng</th>
                    <th className="pb-2 pr-3 text-right font-semibold">Điểm</th>
                    <th className="pb-2 pr-3 font-semibold">Thời gian</th>
                    <th className="pb-2 text-right font-semibold">Xoá</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-line/60 last:border-0"
                    >
                      <td className="py-2.5 pr-3">
                        <span className="rounded-full bg-sky px-2 py-0.5 text-[11px] font-semibold text-brand">
                          {toolLabel(item.tool)}
                        </span>
                      </td>
                      <td className="max-w-[260px] truncate py-2.5 pr-3 font-medium text-ink">
                        {item.title}
                      </td>
                      <td className="py-2.5 pr-3 text-ink-soft">
                        <p className="truncate">{item.userName ?? "—"}</p>
                        <p className="truncate text-[11px] text-muted">
                          {item.userEmail ?? ""}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-ink">
                        {item.score ?? "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-muted">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setPendingDelete(item)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Xoá kết quả AI"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              className="mt-4"
              page={page}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={PAGE_SIZE}
              onChange={setPage}
              itemLabel="kết quả"
            />
          </>
        )}
      </div>

      <Modal
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        title="Xoá kết quả AI?"
        description="Kết quả này sẽ bị xoá vĩnh viễn khỏi lịch sử của người dùng."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-sky"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() =>
                pendingDelete && deleteMutation.mutate(pendingDelete.id)
              }
              disabled={deleteMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Xoá
            </button>
          </div>
        }
      >
        {pendingDelete && (
          <div className="space-y-1 text-sm text-ink-soft">
            <p className="font-semibold text-ink">{pendingDelete.title}</p>
            <p className="text-xs text-muted">
              {toolLabel(pendingDelete.tool)}
              {pendingDelete.userEmail ? ` · ${pendingDelete.userEmail}` : ""}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
