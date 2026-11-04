"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Application, ApplicationPageResponse, ApplicationStatus } from "@/types/application";
import { toast } from "sonner";
import Link from "next/link";
import { 
  Users, 
  ArrowLeft, 
  FileText, 
  ExternalLink, 
  Mail, 
  Phone, 
  Calendar, 
  Loader2, 
  Inbox,
  CheckCircle2
} from "lucide-react";

export default function RecruiterJobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const jobId = resolvedParams.id;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  // 1. Fetch danh sách ứng viên của tin tuyển dụng
  const { data, isLoading } = useQuery<ApplicationPageResponse>({
    queryKey: ["recruiter-job-applications", jobId, page],
    queryFn: async () => {
      const res = await api.get<ApplicationPageResponse>(
        `/recruiter/jobs/${jobId}/applications?page=${page}&size=10`
      );
      return res.data;
    },
    enabled: !!user && !!jobId,
  });

  // 2. Mutation đổi trạng thái ứng viên
  const updateStatusMutation = useMutation({
    mutationFn: async ({ appId, status }: { appId: string; status: ApplicationStatus }) => {
      const res = await api.patch(`/recruiter/applications/${appId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Đã cập nhật trạng thái hồ sơ!");
      queryClient.invalidateQueries({ queryKey: ["recruiter-job-applications", jobId] });
    },
    onError: () => {
      toast.error("Không thể cập nhật trạng thái ứng viên!");
    },
  });

  const applications: Application[] = data?.content || [];
  const totalElements = data?.totalElements ?? data?.page?.totalElements ?? 0;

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <Link
          href="/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách tin
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-7 h-7 text-blue-600" />
          Danh sách Ứng viên Ứng tuyển
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Duyệt hồ sơ, xem CV đính kèm và đánh giá kết quả ứng tuyển của các ứng viên.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">Chưa có ứng viên nào nộp hồ sơ</h3>
          <p className="text-sm text-slate-500 mt-1">
            Các hồ sơ ứng tuyển vào vị trí này sẽ xuất hiện tại đây ngay khi có ứng viên nộp CV.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-slate-500 font-medium">
            Có <span className="text-slate-900 font-bold">{totalElements}</span> hồ sơ ứng tuyển
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {applications.map((app) => (
              <div key={app.id} className="p-6 space-y-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Thông tin ứng viên */}
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-slate-900">{app.candidateName}</h3>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                      {app.candidateEmail && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {app.candidateEmail}
                        </span>
                      )}
                      {app.candidatePhone && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {app.candidatePhone}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Nộp lúc: {new Date(app.appliedAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>

                  {/* Nút CV & Dropdown trạng thái */}
                  <div className="flex flex-wrap items-center gap-3">
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-semibold transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        Xem CV ứng viên
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-500">Trạng thái:</span>
                      <select
                        value={app.status}
                        onChange={(e) =>
                          updateStatusMutation.mutate({
                            appId: app.id,
                            status: e.target.value as ApplicationStatus,
                          })
                        }
                        className="text-xs font-semibold px-3 py-2 border rounded-lg bg-white shadow-2xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                      >
                        <option value="APPLIED">Đã nộp đơn</option>
                        <option value="REVIEWING">Đang xem xét</option>
                        <option value="SHORTLISTED">Vào vòng trong</option>
                        <option value="ACCEPTED">Trúng tuyển</option>
                        <option value="REJECTED">Chưa phù hợp</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Thư giới thiệu (nếu có) */}
                {app.coverLetter && (
                  <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-100">
                    <span className="font-semibold text-slate-800">Thư giới thiệu / Ghi chú từ ứng viên:</span>
                    <p className="mt-1 whitespace-pre-wrap">{app.coverLetter}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}