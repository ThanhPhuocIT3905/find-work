import type { Application } from "@/types/application";
import type { CompanyResponse } from "@/types/company";
import type { JobStatus } from "@/types/job";

export interface RecruiterDashboardStats {
  totalJobs: number;
  activeJobs: number;
  draftJobs: number;
  closedJobs: number;
  totalApplications: number;
  newApplications: number;
  reviewing: number;
  shortlisted: number;
  hired: number;
  rejected: number;
}

export interface TrendPoint {
  date: string;
  count: number;
}

export interface JobPerformance {
  id: string;
  title: string;
  status: JobStatus;
  applications: number;
  deadline?: string;
  createdAt: string;
}

export type InterviewMode = "ONSITE" | "ONLINE" | "PHONE";
export type InterviewStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";
export type InterviewResult = "PENDING" | "PASS" | "FAIL";

export interface Interview {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  companyName?: string;
  companyLogoUrl?: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  location?: string;
  meetingLink?: string;
  interviewerName?: string;
  notes?: string;
  status: InterviewStatus;
  result: InterviewResult;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewRequest {
  applicationId: string;
  scheduledAt: string;
  durationMinutes?: number;
  mode: InterviewMode;
  location?: string;
  meetingLink?: string;
  interviewerName?: string;
  notes?: string;
}

export interface RecruiterDashboardResponse {
  company: CompanyResponse;
  stats: RecruiterDashboardStats;
  recentApplications: Application[];
  topJobs: JobPerformance[];
  expiringJobs: JobPerformance[];
  applicationTrend: TrendPoint[];
  upcomingInterviews: Interview[];
  days: number;
}

export interface CandidateSearchResult {
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  title?: string;
  bio?: string;
  skills: string[];
  resumeUrl?: string;
  hasCv: boolean;
  updatedAt?: string;
}

export const INTERVIEW_MODE_LABELS: Record<InterviewMode, string> = {
  ONSITE: "Trực tiếp",
  ONLINE: "Trực tuyến",
  PHONE: "Điện thoại",
};

export const INTERVIEW_MODE_LABELS_EN: Record<InterviewMode, string> = {
  ONSITE: "On-site",
  ONLINE: "Online",
  PHONE: "Phone",
};

export function getInterviewModeLabel(mode: InterviewMode, locale?: "vi" | "en"): string {
  return locale === "en" ? INTERVIEW_MODE_LABELS_EN[mode] || mode : INTERVIEW_MODE_LABELS[mode] || mode;
}

export const INTERVIEW_STATUS_LABELS: Record<InterviewStatus, string> = {
  SCHEDULED: "Đã lên lịch",
  COMPLETED: "Đã phỏng vấn",
  CANCELLED: "Đã hủy",
};

export const INTERVIEW_STATUS_LABELS_EN: Record<InterviewStatus, string> = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function getInterviewStatusLabel(status: InterviewStatus, locale?: "vi" | "en"): string {
  return locale === "en" ? INTERVIEW_STATUS_LABELS_EN[status] || status : INTERVIEW_STATUS_LABELS[status] || status;
}

export const INTERVIEW_RESULT_LABELS: Record<InterviewResult, string> = {
  PENDING: "Chờ kết quả",
  PASS: "Đạt",
  FAIL: "Không đạt",
};

export const INTERVIEW_RESULT_LABELS_EN: Record<InterviewResult, string> = {
  PENDING: "Pending",
  PASS: "Passed",
  FAIL: "Failed",
};

export function getInterviewResultLabel(result: InterviewResult, locale?: "vi" | "en"): string {
  return locale === "en" ? INTERVIEW_RESULT_LABELS_EN[result] || result : INTERVIEW_RESULT_LABELS[result] || result;
}

export const INTERVIEW_STATUS_STYLES: Record<InterviewStatus, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export const INTERVIEW_RESULT_STYLES: Record<InterviewResult, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  PASS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FAIL: "bg-rose-50 text-rose-700 border-rose-200",
};
