import Link from "next/link";
import { Job } from "@/types/job";
import { MapPin, DollarSign, Clock, Building2, Briefcase } from "lucide-react";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  // Format hiển thị mức lương
  const formatSalary = () => {
    if (job.isNegotiable || (!job.salaryMin && !job.salaryMax)) {
      return "Thỏa thuận";
    }
    const formatNumber = (num?: number) => {
      if (!num) return "";
      return num >= 1000000 ? `${num / 1000000} tr` : num.toLocaleString("vi-VN");
    };

    if (job.salaryMin && job.salaryMax) {
      return `${formatNumber(job.salaryMin)} - ${formatNumber(job.salaryMax)} ${job.currency || "VND"}`;
    }
    if (job.salaryMin) return `Từ ${formatNumber(job.salaryMin)} ${job.currency || "VND"}`;
    return `Lên đến ${formatNumber(job.salaryMax)} ${job.currency || "VND"}`;
  };

  const getJobTypeLabel = (type: string) => {
    switch (type) {
      case "FULL_TIME": return "Toàn thời gian";
      case "PART_TIME": return "Bán thời gian";
      case "REMOTE": return "Làm việc từ xa";
      case "HYBRID": return "Linh hoạt (Hybrid)";
      case "INTERNSHIP": return "Thực tập sinh";
      default: return type;
    }
  };

  const companyName = job.company?.name || "Doanh nghiệp tuyển dụng";

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-blue-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* Header thẻ: Logo & Tiêu đề */}
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 overflow-hidden text-blue-600 font-bold">
            {job.company?.logoUrl ? (
              <img src={job.company.logoUrl} alt={companyName} className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-6 h-6 text-blue-500" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <Link
              href={`/jobs/${job.id}`}
              className="text-base font-bold text-slate-900 group-hover:text-blue-600 line-clamp-1 transition-colors"
            >
              {job.title}
            </Link>
            <p className="text-xs text-slate-500 line-clamp-1 mt-1 font-medium">{companyName}</p>
          </div>
        </div>

        {/* Thông tin nhanh: Lương, Địa điểm, Loại hình */}
        <div className="mt-4 flex flex-wrap gap-y-2 gap-x-4 text-xs text-slate-600">
          <div className="flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
            <DollarSign className="w-3.5 h-3.5" />
            <span>{formatSalary()}</span>
          </div>
          <div className="flex items-center gap-1 font-medium text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{job.location || "Toàn quốc"}</span>
          </div>
          <div className="flex items-center gap-1 font-medium text-slate-500">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>{getJobTypeLabel(job.jobType)}</span>
          </div>
        </div>

        {/* Danh sách Tags Kỹ năng */}
        {job.skills && job.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md font-medium"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="px-1.5 py-0.5 text-slate-400 text-xs font-medium">
                +{job.skills.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Hạn nộp & Nút Xem chi tiết */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {job.deadline
              ? `Hạn: ${new Date(job.deadline).toLocaleDateString("vi-VN")}`
              : "Tuyển liên tục"}
          </span>
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="text-blue-600 font-semibold hover:underline text-xs"
        >
          Ứng tuyển &rarr;
        </Link>
      </div>
    </div>
  );
}
