"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Application, ApplicationPageResponse, ApplicationStatus } from "@/types/application";
import Link from "next/link";
import { 
  Briefcase, 
  Building2, 
  Calendar, 
  ExternalLink, 
  FileText, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  Inbox
} from "lucide-react";

// Hàm render badge trạng thái trực quan
const renderStatusBadge = (status: ApplicationStatus) => {
  switch (status) {
    case "APPLIED":
      return (
        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-semibold">
          Đã nộp đơn
        </span>
      );
    case "REVIEWING":
      return (
        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold">
          Đang xem xét
        </span>
      );
    case "SHORTLISTED":
      return (
        <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-semibold">
          Đã vào vòng trong
        </span>
      );
    case "ACCEPTED":
      return (
        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
          Trúng tuyển
        </span>
      );
    case "REJECTED":
      return (
        <span className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-semibold">
          Chưa phù hợp
        </span>
      );
    default:
      return (
        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
          {status}
        </span>
      );
  }
};

export default function CandidateApplicationsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery<ApplicationPageResponse>({
    queryKey: ["candidate-applications", page],
    queryFn: async () => {
      const res = await api.get<ApplicationPageResponse>(`/candidate/applications?page=${page}&size=10`);
      return res.data;
    },
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Vui lòng đăng nhập với tài khoản Ứng viên để theo dõi đơn ứng tuyển.</p>
        <Link href="/login" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const applications: Application[] = data?.content || [];
  const totalElements = data?.totalElements ?? data?.page?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? data?.page?.totalPages ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-blue-600" />
          Lịch sử ứng tuyển của bạn
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Theo dõi tiến trình xét duyệt hồ sơ từ các nhà tuyển dụng.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">Bạn chưa nộp hồ sơ vào công việc nào</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Khám phá hàng ngàn cơ hội việc làm hấp dẫn đang mở tuyển trên FindWork.
          </p>
          <Link
            href="/jobs"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors inline-block"
          >
            Tìm việc ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-slate-500 font-medium">
            Tổng cộng: <span className="text-slate-900 font-bold">{totalElements}</span> đơn ứng tuyển
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {applications.map((app) => (
              <div key={app.id} className="p-5 sm:p-6 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <Link
                      href={`/jobs/${app.jobId}`}
                      className="text-base sm:text-lg font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                    >
                      {app.jobTitle}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {app.companyName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Ngày nộp: {new Date(app.appliedAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    {renderStatusBadge(app.status)}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                        title="Xem lại CV đã nộp"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Xem CV
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}
                  </div>
                </div>

                {app.coverLetter && (
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 bg-slate-50/70 p-3 rounded-lg">
                    <span className="font-semibold text-slate-700">Thư giới thiệu: </span>
                    {app.coverLetter}
                  </div>
                )}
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