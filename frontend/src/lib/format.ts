import type { Job, JobStatus, JobType } from "@/types/job";
import type { ApplicationStatus } from "@/types/application";

function getActiveLocale(locale?: "vi" | "en"): "vi" | "en" {
  return locale === "en" ? "en" : "vi";
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  FULL_TIME: "Toàn thời gian",
  PART_TIME: "Bán thời gian",
  REMOTE: "Làm từ xa",
  HYBRID: "Hybrid",
  INTERNSHIP: "Thực tập",
};

export const JOB_TYPE_LABELS_EN: Record<JobType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
  INTERNSHIP: "Internship",
};

export function getJobTypeLabel(type: JobType, locale?: "vi" | "en"): string {
  const lang = getActiveLocale(locale);
  return lang === "en" ? JOB_TYPE_LABELS_EN[type] || type : JOB_TYPE_LABELS[type] || type;
}

export const JOB_TYPE_SHORT_LABELS: Record<JobType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
  INTERNSHIP: "Internship",
};

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  DRAFT: "Bản nháp",
  ACTIVE: "Đang tuyển",
  CLOSED: "Đã đóng",
  EXPIRED: "Hết hạn",
};

export const JOB_STATUS_LABELS_EN: Record<JobStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  CLOSED: "Closed",
  EXPIRED: "Expired",
};

export function getJobStatusLabel(status: JobStatus, locale?: "vi" | "en"): string {
  const lang = getActiveLocale(locale);
  return lang === "en"
    ? JOB_STATUS_LABELS_EN[status] || status
    : JOB_STATUS_LABELS[status] || status;
}

export const JOB_STATUS_STYLES: Record<JobStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-rose-50 text-rose-700 border-rose-200",
  EXPIRED: "bg-amber-50 text-amber-700 border-amber-200",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: "Đã nộp đơn",
  REVIEWING: "Đang xem xét",
  SHORTLISTED: "Vào vòng trong",
  ACCEPTED: "Trúng tuyển",
  REJECTED: "Chưa phù hợp",
};

export const APPLICATION_STATUS_LABELS_EN: Record<ApplicationStatus, string> = {
  APPLIED: "Applied",
  REVIEWING: "Reviewing",
  SHORTLISTED: "Shortlisted",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

export function getApplicationStatusLabel(
  status: ApplicationStatus,
  locale?: "vi" | "en",
): string {
  const lang = getActiveLocale(locale);
  return lang === "en"
    ? APPLICATION_STATUS_LABELS_EN[status] || status
    : APPLICATION_STATUS_LABELS[status] || status;
}

export const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, string> = {
  APPLIED: "bg-blue-50 text-blue-700 border-blue-200",
  REVIEWING: "bg-amber-50 text-amber-700 border-amber-200",
  SHORTLISTED: "bg-purple-50 text-purple-700 border-purple-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

export function formatSalary(
  job: Pick<Job, "salaryMin" | "salaryMax" | "isNegotiable" | "currency">,
  locale?: "vi" | "en",
): string {
  const lang = getActiveLocale(locale);
  if (job.isNegotiable || (!job.salaryMin && !job.salaryMax)) {
    return lang === "en" ? "Negotiable" : "Thỏa thuận";
  }

  const currency = job.currency || "VND";
  const format = (value: number) => {
    if (currency === "VND") {
      if (value >= 1_000_000_000)
        return `${(value / 1_000_000_000).toFixed(value % 1_000_000_000 === 0 ? 0 : 1)}${lang === "en" ? "B" : " tỷ"}`;
      if (value >= 1_000_000)
        return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}${lang === "en" ? "M" : " triệu"}`;
    }
    return value.toLocaleString(lang === "en" ? "en-US" : "vi-VN");
  };

  if (job.salaryMin && job.salaryMax) {
    return `${format(job.salaryMin)} - ${format(job.salaryMax)} ${currency}`;
  }
  if (job.salaryMin) {
    return lang === "en"
      ? `From ${format(job.salaryMin)} ${currency}`
      : `Từ ${format(job.salaryMin)} ${currency}`;
  }
  return lang === "en"
    ? `Up to ${format(job.salaryMax as number)} ${currency}`
    : `Lên đến ${format(job.salaryMax as number)} ${currency}`;
}

/** Lương rút gọn kiểu CareerLink: "20 triệu - 40 triệu" (VI) / "20M - 40M" (EN). */
export function formatSalaryShort(
  job: Pick<Job, "salaryMin" | "salaryMax" | "isNegotiable" | "currency">,
  locale?: "vi" | "en",
): string {
  const lang = getActiveLocale(locale);
  if (job.isNegotiable || (!job.salaryMin && !job.salaryMax)) {
    return lang === "en" ? "Negotiable" : "Thỏa thuận";
  }

  const currency = job.currency || "VND";
  const format = (value: number) => {
    if (currency === "VND") {
      if (value >= 1_000_000_000)
        return `${(value / 1_000_000_000).toFixed(value % 1_000_000_000 === 0 ? 0 : 1)}${lang === "en" ? "B" : " tỷ"}`;
      if (value >= 1_000_000)
        return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}${lang === "en" ? "M" : " triệu"}`;
      return value.toLocaleString(lang === "en" ? "en-US" : "vi-VN");
    }
    return value.toLocaleString(lang === "en" ? "en-US" : "vi-VN");
  };

  if (job.salaryMin && job.salaryMax)
    return `${format(job.salaryMin)} - ${format(job.salaryMax)}`;
  if (job.salaryMin)
    return lang === "en" ? `From ${format(job.salaryMin)}` : `Từ ${format(job.salaryMin)}`;
  return lang === "en"
    ? `Up to ${format(job.salaryMax as number)}`
    : `Lên đến ${format(job.salaryMax as number)}`;
}

/** Thời gian tương đối: "3 ngày trước" (VI) / "3 days ago" (EN). */
export function timeAgo(value?: string | null, locale?: "vi" | "en"): string {
  if (!value) return "";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const lang = getActiveLocale(locale);
  const diff = Math.max(0, Date.now() - time);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return lang === "en" ? "Just now" : "Vừa xong";
  if (minutes < 60)
    return lang === "en" ? `${minutes}m ago` : `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24)
    return lang === "en" ? `${hours}h ago` : `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30)
    return lang === "en" ? `${days}d ago` : `${days} ngày trước`;
  const months = Math.floor(days / 30);
  if (months < 12)
    return lang === "en" ? `${months}mo ago` : `${months} tháng trước`;
  const years = Math.floor(months / 12);
  return lang === "en" ? `${years}y ago` : `${years} năm trước`;
}

export function formatDate(value?: string | null, locale?: "vi" | "en"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const lang = getActiveLocale(locale);
  return date.toLocaleDateString(lang === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(value?: string | null, locale?: "vi" | "en"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const lang = getActiveLocale(locale);
  return date.toLocaleString(lang === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDateInputValue(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function daysUntil(value?: string | null): number | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const diff = date.getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isJobExpired(
  job: Pick<Job, "deadline" | "status" | "isExpired">,
): boolean {
  if (job.isExpired) return true;
  if (job.status === "EXPIRED" || job.status === "CLOSED") return true;
  if (!job.deadline) return false;
  return new Date(job.deadline).getTime() < Date.now();
}

export function isJobOpen(
  job: Pick<Job, "deadline" | "status" | "isExpired">,
): boolean {
  return job.status === "ACTIVE" && !isJobExpired(job);
}

/** Tin được coi là "mới" nếu đăng trong vòng `days` ngày gần nhất. */
export function isNewJob(createdAt?: string | null, days = 3): boolean {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return Date.now() - created < days * 24 * 60 * 60 * 1000;
}

export function initials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function getInitials(name?: string): string {
  return initials(name);
}