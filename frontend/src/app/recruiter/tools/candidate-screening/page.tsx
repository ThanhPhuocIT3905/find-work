"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import { JobPicker } from "@/components/jobs/JobPicker";
import type { Job, PageResponse } from "@/types/job";
import type { CandidateScreeningResult } from "@/types/ai-tools";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  APPLIED: "Đã nộp đơn",
  REVIEWING: "Đang xem xét",
  SHORTLISTED: "Vào vòng trong",
  ACCEPTED: "Trúng tuyển",
  REJECTED: "Chưa phù hợp",
};

function CandidateScreeningContent() {
  const [jobId, setJobId] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<CandidateScreeningResult | null>(null);

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", "screening"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>(
        "/recruiter/jobs?size=50&sort=createdAt,desc",
      );
      return res.data;
    },
    retry: false,
  });

  const jobs = useMemo(() => jobsQuery.data?.content ?? [], [jobsQuery.data]);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<CandidateScreeningResult>(
        "/recruiter/tools/candidate-screening",
        { jobId, language },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      if (data.candidates.length === 0) {
        toast.info("Tin này chưa có hồ sơ ứng tuyển.");
      } else {
        toast.success("Đã sàng lọc hồ sơ ứng viên.");
      }
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể sàng lọc hồ sơ lúc này."),
      );
    },
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI cho nhà tuyển dụng"
        title="AI Candidate Screening"
        description="Sàng lọc ứng viên đã ứng tuyển vào tin của bạn. Điểm số được tính từ kỹ năng yêu cầu và bằng chứng trong CV; AI chỉ giải thích lý do, không dùng thông tin nhạy cảm."
        icon={ShieldCheck}
      />

      <div className="cl-card space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-end">
          <div>
            <label htmlFor="cs-job" className="cl-label">
              Tin tuyển dụng <span className="text-rose-500">*</span>
            </label>
            <JobPicker
              id="cs-job"
              value={jobId}
              onChange={setJobId}
              jobs={jobs}
              allowEmpty={false}
              placeholder={
                jobsQuery.isLoading
                  ? "Đang tải tin tuyển dụng..."
                  : "Chọn tin cần sàng lọc"
              }
            />
          </div>
          <div>
            <label htmlFor="cs-language" className="cl-label">
              Ngôn ngữ
            </label>
            <select
              id="cs-language"
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value === "en" ? "en" : "vi")
              }
              className="cl-input"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={!jobId || mutation.isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Sàng lọc hồ sơ
          </button>
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          Chỉ hiển thị ứng viên đã ứng tuyển vào tin của công ty bạn. Không sử
          dụng tuổi, giới tính, dân tộc, tôn giáo hay ngoại hình để đánh giá.
        </p>
        {!jobsQuery.isLoading && jobs.length === 0 && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Bạn chưa có tin tuyển dụng nào.{" "}
            <Link
              href="/recruiter/jobs/create"
              className="font-semibold underline"
            >
              Đăng tin ngay
            </Link>
          </p>
        )}
      </div>

      {!result && (
        <div className="cl-card flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
            <Users className="h-8 w-8" />
          </span>
          <p className="mt-4 text-base font-bold text-ink">
            Kết quả sàng lọc sẽ hiển thị ở đây
          </p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
            Chọn một tin tuyển dụng và bấm sàng lọc để xem thứ hạng ứng viên theo
            mức độ đáp ứng kỹ năng.
          </p>
        </div>
      )}

      {result && (
        <>
          <div className="cl-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-ink">
                  {result.jobTitle}
                </p>
                <p className="text-xs text-muted">
                  {result.candidates.length} hồ sơ ứng tuyển
                </p>
              </div>
              <span className="rounded-full bg-sky px-3 py-1 text-xs font-semibold text-brand">
                Điểm theo kỹ năng yêu cầu
              </span>
            </div>
            {result.summary && (
              <p className="mt-3 rounded-xl bg-canvas p-3 text-sm leading-relaxed text-ink-soft">
                {result.summary}
              </p>
            )}
          </div>

          {result.candidates.length === 0 ? (
            <div className="cl-card p-8 text-center text-sm text-muted">
              Tin này chưa có hồ sơ ứng tuyển nào.
            </div>
          ) : (
            <div className="space-y-3">
              {result.candidates.map((candidate, index) => (
                <div key={candidate.applicationId} className="cl-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-base font-bold text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky text-[11px] font-bold text-brand">
                          {index + 1}
                        </span>
                        {candidate.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          {candidate.email}
                        </span>
                        <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-ink-soft">
                          {STATUS_LABELS[candidate.applicationStatus] ??
                            candidate.applicationStatus}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-brand">
                        {candidate.score}
                        <span className="text-xs font-semibold text-muted">
                          /100
                        </span>
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                        Mức đáp ứng
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${candidate.score}%` }}
                    />
                  </div>

                  {candidate.reason && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {candidate.reason}
                    </p>
                  )}

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {candidate.matchedSkills.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Kỹ năng đáp
                          ứng
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {candidate.missingSkills.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" /> Kỹ năng còn
                          thiếu
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.missingSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {candidate.experienceSummary && (
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      <span className="font-semibold text-ink-soft">
                        Kinh nghiệm:{" "}
                      </span>
                      {candidate.experienceSummary}
                    </p>
                  )}

                  {candidate.unverified.length > 0 && (
                    <div className="mt-3 rounded-lg bg-canvas p-2.5 text-[11px] text-muted">
                      <span className="font-semibold text-ink-soft">
                        Cần xác minh:{" "}
                      </span>
                      {candidate.unverified.join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="text-center text-xs text-muted">
            Xem chi tiết hồ sơ và cập nhật trạng thái tại{" "}
            <Link
              href={`/recruiter/jobs/${result.jobId}/applications`}
              className="font-semibold text-brand hover:underline"
            >
              trang quản lý ứng viên
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}

export default function CandidateScreeningPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <CandidateScreeningContent />
    </RoleGuard>
  );
}
