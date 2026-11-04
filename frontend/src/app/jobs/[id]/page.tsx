"use client";

import { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Job } from "@/types/job";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  Building2,
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  Send,
  Loader2,
  X,
} from "lucide-react";
import Link from "next/link";

function JobDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Gọi API lấy chi tiết việc làm
  const { data: job, isLoading } = useQuery({
    queryKey: ["job-detail", id],
    queryFn: async () => {
      const res = await api.get<Job>(`/public/jobs/${id}`);
      return res.data;
    },
  });

  // Xử lý nộp đơn ứng tuyển
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Vui lòng đăng nhập tài khoản Ứng viên để nộp đơn!");
      router.push("/login");
      return;
    }
    if (user.role !== "ROLE_CANDIDATE") {
      toast.error("Chỉ tài khoản Ứng viên (Candidate) mới có thể nộp hồ sơ!");
      return;
    }
    if (!resumeUrl.trim()) {
      toast.error("Vui lòng điền link CV (PDF) của bạn!");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/candidate/applications", {
        jobId: job?.id,
        resumeUrl: resumeUrl.trim(),
        coverLetter: coverLetter.trim(),
      });
      toast.success("Nộp hồ sơ ứng tuyển thành công!");
      setIsApplyModalOpen(false);
      setResumeUrl("");
      setCoverLetter("");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Ứng tuyển thất bại. Bạn có thể đã nộp vị trí này rồi.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-32 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-sm">Đang nạp chi tiết việc làm...</span>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-500">Không tìm thấy thông tin việc làm này.</p>
        <Link href="/jobs" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
          &larr; Quay lại danh sách
        </Link>
      </div>
    );
  }

  const companyName = job.company?.name || "Doanh nghiệp tuyển dụng";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header việc làm */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 overflow-hidden font-bold text-blue-600 text-xl">
            {job.company?.logoUrl ? (
              <img src={job.company.logoUrl} alt={companyName} className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-8 h-8 text-blue-500" />
            )}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{job.title}</h1>
            <p className="text-base text-slate-600 mt-1 font-medium">{companyName}</p>

            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1 text-emerald-600 font-semibold text-sm">
                <DollarSign className="w-4 h-4" />
                {job.isNegotiable ? "Lương thỏa thuận" : `${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()} ${job.currency}`}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-slate-400" />
                {job.location || "Toàn quốc"}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-slate-400" />
                {job.deadline ? `Hạn: ${job.deadline.split("T")[0]}` : "Tuyển liên tục"}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsApplyModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>Ứng tuyển ngay</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Nội dung chi tiết */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-3">Mô tả công việc</h2>
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>

            {job.requirements && (
              <div className="pt-6 border-t border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Yêu cầu ứng viên</h2>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {job.requirements}
                </div>
              </div>
            )}

            {job.skills && job.skills.length > 0 && (
              <div className="pt-6 border-t border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Kỹ năng yêu cầu</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s, idx) => (
                    <span key={idx} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Thông tin công ty */}
        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Thông tin công ty</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {job.company?.description || "Công ty chưa cập nhật mô tả chi tiết."}
            </p>
            {job.company?.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:underline block font-medium"
              >
                Website công ty &rarr;
              </a>
            )}
          </div>
        </aside>
      </div>

      {/* Modal Ứng tuyển */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsApplyModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-bold text-slate-900">Nộp đơn ứng tuyển</h3>
              <p className="text-xs text-slate-500 mt-0.5">{job.title} - {companyName}</p>
            </div>

            <form onSubmit={handleApply} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Đường dẫn CV (Link PDF online hoặc Supabase) <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/my-cv.pdf"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  required
                  className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Thư giới thiệu (Cover letter)</label>
                <textarea
                  rows={4}
                  placeholder="Giới thiệu ngắn gọn lý do bạn phù hợp với vị trí này..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Đang gửi..." : "Gửi hồ sơ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-slate-500">Đang nạp dữ liệu việc làm...</div>}>
      <JobDetailContent />
    </Suspense>
  );
}
