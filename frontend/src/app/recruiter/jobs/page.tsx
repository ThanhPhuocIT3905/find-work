"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Job, PageResponse } from "@/types/job";
import { toast } from "sonner";
import Link from "next/link";
import { 
  Briefcase, 
  Plus, 
  Users, 
  MapPin, 
  Calendar, 
  Lock, 
  Loader2, 
  AlertCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react";

export default function RecruiterJobsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  // 1. Fetch danh sách tin tuyển dụng của công ty
  const { data, isLoading, error } = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", page],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>(`/recruiter/jobs?page=${page}&size=10`);
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  // 2. Mutation đóng tin tuyển dụng
  const closeJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await api.patch(`/recruiter/jobs/${jobId}/close`);
    },
    onSuccess: () => {
      toast.success("Đã đóng tin tuyển dụng thành công!");
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
    },
    onError: () => {
      toast.error("Không thể đóng tin tuyển dụng!");
    },
  });

  const handleCloseJob = (jobId: string, title: string) => {
    if (confirm(`Bạn có chắc chắn muốn đóng tin tuyển dụng "${title}" không? Ứng viên sẽ không thể nộp đơn tiếp.`)) {
      closeJobMutation.mutate(jobId);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Vui lòng đăng nhập với vai trò Nhà tuyển dụng.</p>
        <Link href="/login" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  // Nếu chưa có công ty (Backend trả về lỗi 400 hoặc 500 khi chưa lập company)
  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
          <Building2 className="w-12 h-12 text-amber-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-amber-900 mb-2">Bạn chưa tạo hồ sơ Doanh nghiệp</h2>
          <p className="text-sm text-amber-700 max-w-md mx-auto mb-6">
            Trước khi có thể đăng và quản lý tin tuyển dụng, bạn cần hoàn tất hồ sơ thông tin công ty của mình.
          </p>
          <Link
            href="/recruiter/company"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium transition-colors"
          >
            Tạo hồ sơ công ty ngay
          </Link>
        </div>
      </div>
    );
  }

  const jobs: Job[] = data?.content || [];
  const totalElements = data?.totalElements ?? data?.page?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? data?.page?.totalPages ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-blue-600" />
            Quản lý Tin Tuyển Dụng
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Theo dõi, chỉnh sửa và quản lý các vị trí công việc đang mở tuyển.
          </p>
        </div>
        <Link
          href="/recruiter/jobs/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-5 h-5" />
          Đăng tin mới
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">Chưa có tin tuyển dụng nào</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Bắt đầu đăng tin đầu tiên để tiếp cận hàng triệu ứng viên chất lượng.
          </p>
          <Link
            href="/recruiter/jobs/create"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Tạo tin tuyển dụng đầu tiên
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-slate-500 font-medium">
            Tổng cộng: <span className="text-slate-900 font-bold">{totalElements}</span> tin tuyển dụng
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {jobs.map((job) => (
              <div key={job.id} className="p-5 sm:p-6 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="text-base sm:text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors flex items-center gap-1.5"
                      >
                        {job.title}
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                      </Link>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        job.status === "ACTIVE" 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {job.status === "ACTIVE" ? "Đang mở" : "Đã đóng"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {job.location || "Toàn quốc"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Đăng ngày: {new Date(job.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                      {job.deadline && (
                        <span className="flex items-center gap-1 text-amber-600 font-medium">
                          Hạn nộp: {new Date(job.deadline).toLocaleDateString("vi-VN")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Nhóm nút hành động */}
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={`/recruiter/jobs/${job.id}/applications`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-semibold transition-colors"
                    >
                      <Users className="w-4 h-4" />
                      Xem ứng viên
                    </Link>

                    {job.status === "ACTIVE" && (
                      <button
                        onClick={() => handleCloseJob(job.id, job.title)}
                        disabled={closeJobMutation.isPending}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg text-sm font-medium transition-colors"
                        title="Đóng tin tuyển dụng này"
                      >
                        <Lock className="w-4 h-4" />
                        Đóng tin
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-2 border rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </button>
              <span className="text-sm font-medium text-slate-600">
                Trang {page + 1} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="p-2 border rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}