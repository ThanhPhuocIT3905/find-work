"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { Job } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { useSavedJobs } from "@/lib/saved-jobs";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Bookmark,
  Search,
  Trash2,
  RefreshCw,
  Building2,
  AlertTriangle,
} from "lucide-react";

export default function SavedJobsPage() {
  const { saved, remove, clear } = useSavedJobs();
  const [keyword, setKeyword] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const queries = useQueries({
    queries: saved.map((item) => ({
      queryKey: ["job-detail", item.job.id],
      queryFn: async () => {
        const res = await api.get<Job>(`/public/jobs/${item.job.id}`);
        return res.data;
      },
      retry: false,
      staleTime: 60_000,
    })),
  });

  const items = useMemo(() => {
    return saved.map((item, index) => {
      const query = queries[index];
      return {
        savedAt: item.savedAt,
        job: query?.data ?? item.job,
        unavailable: query?.isError ?? false,
      };
    });
  }, [saved, queries]);

  const filtered = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter(({ job }) => {
      const company = job.company?.name ?? "";
      return (
        job.title?.toLowerCase().includes(normalized) ||
        company.toLowerCase().includes(normalized) ||
        (job.location ?? "").toLowerCase().includes(normalized)
      );
    });
  }, [items, keyword]);

  const refreshing = queries.some((query) => query.isFetching);

  const handleRefresh = () => {
    if (saved.length === 0) return;
    queries.forEach((query) => query.refetch());
    toast.success("Đang cập nhật thông tin tin tuyển dụng...");
  };

  const handleClear = () => {
    clear();
    setConfirmClear(false);
    toast.success("Đã xóa toàn bộ tin tuyển dụng đã lưu.");
  };

  return (
    <div className="cl-container py-7">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <Bookmark className="h-3.5 w-3.5" />
            Bộ sưu tập của bạn
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Việc làm đã lưu
          </h1>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted sm:text-sm">
            {saved.length > 0
              ? `Bạn đã lưu ${saved.length} tin tuyển dụng. Danh sách được lưu trên trình duyệt này.`
              : "Lưu lại những tin tuyển dụng bạn quan tâm để xem và ứng tuyển sau."}
          </p>
        </div>

        {saved.length > 0 && (
          <div className="flex w-full gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm trong tin đã lưu..."
                aria-label="Tìm trong tin đã lưu"
                className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Cập nhật thông tin mới nhất"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Cập nhật</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Xóa tất cả</span>
            </button>
          </div>
        )}
      </div>

      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Chưa có tin tuyển dụng nào được lưu"
          description="Nhấn vào biểu tượng dấu trang trên mỗi tin tuyển dụng để lưu lại và xem nhanh tại đây."
          action={
            <Link
              href="/jobs"
              className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              Khám phá việc làm
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Không tìm thấy tin phù hợp"
          description="Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
          action={
            <button
              type="button"
              onClick={() => setKeyword("")}
              className="rounded-lg bg-sky px-4 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
            >
              Xóa từ khóa
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map(({ job, savedAt, unavailable }) => (
            <div key={job.id} className="relative">
              {unavailable ? (
                <div className="flex h-full flex-col justify-between rounded-lg border border-dashed border-slate-300 bg-white p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-sky text-muted">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-base font-bold text-ink-soft">
                        {job.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {job.company?.name}
                      </p>
                      <p className="mt-2 flex items-center gap-1 text-xs font-medium text-amber-600">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Tin tuyển dụng không còn khả dụng
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                    <span className="text-xs text-muted">
                      Đã lưu {new Date(savedAt).toLocaleDateString("vi-VN")}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(job.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Bỏ lưu
                    </button>
                  </div>
                </div>
              ) : (
                <JobCard job={job} />
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Xóa toàn bộ việc làm đã lưu?"
        description={`${saved.length} tin tuyển dụng sẽ bị xóa khỏi danh sách đã lưu trên trình duyệt này.`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              Xóa tất cả
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Hành động này không ảnh hưởng đến hồ sơ ứng tuyển đã nộp của bạn.
          </p>
        </div>
      </Modal>
    </div>
  );
}
