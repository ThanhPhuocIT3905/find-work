"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import { CvUploadBox } from "@/components/cv/CvUploadBox";
import type {
  AiStatus,
  CvAiMatch,
  CvExtractResult,
  CvSummary,
} from "@/types/cv";
import type { Job, PageResponse } from "@/types/job";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileSearch,
  Loader2,
  Sparkles,
  UploadCloud,
  XCircle,
} from "lucide-react";

function CvMatchingContent() {
  const [uploaded, setUploaded] = useState<CvExtractResult | null>(null);
  const [selectedCv, setSelectedCv] = useState("");
  const [selectedJob, setSelectedJob] = useState("");
  const [result, setResult] = useState<CvAiMatch | null>(null);

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["jobs", "cv-matching"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/public/jobs?size=50");
      return res.data;
    },
    retry: false,
  });

  const statusQuery = useQuery<AiStatus>({
    queryKey: ["cv-ai-status"],
    queryFn: async () => {
      const res = await api.get<AiStatus>("/cv/ai/status");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const jobId = selectedJob || jobsQuery.data?.content?.[0]?.id || "";
  const ready = Boolean(uploaded || selectedCv);

  const matchMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<CvAiMatch>("/cv/ai/match", {
        cvId: uploaded ? null : selectedCv,
        cvText: uploaded?.text ?? null,
        jobId,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Đã so khớp CV với việc làm.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể so khớp CV lúc này."),
      );
    },
  });

  const configured = statusQuery.data?.configured ?? false;
  const jobs = jobsQuery.data?.content ?? [];

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="So khớp CV với việc làm"
        description="Tải CV lên và chọn tin tuyển dụng để xem mức độ phù hợp, kỹ năng đã đáp ứng và kỹ năng còn thiếu trước khi nộp hồ sơ."
        icon={FileSearch}
      />

      {!statusQuery.isLoading && !configured && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Tính năng AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể xem việc
            làm và ứng tuyển tại{" "}
            <Link href="/jobs" className="font-semibold underline">
              trang việc làm
            </Link>
            .
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="cl-card space-y-5 p-5 sm:p-6">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                1
              </span>
              <p className="text-sm font-bold text-ink">Tải CV lên</p>
            </div>
            <CvUploadBox
              onExtracted={setUploaded}
              disabled={matchMutation.isPending}
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              hoặc dùng CV đã lưu
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div>
            {cvsQuery.data && cvsQuery.data.length > 0 ? (
              <>
                <select
                  id="match-cv"
                  value={selectedCv}
                  onChange={(event) => setSelectedCv(event.target.value)}
                  disabled={Boolean(uploaded)}
                  className="cl-input disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                >
                  <option value="">— Chọn CV đã lưu —</option>
                  {cvsQuery.data.map((cv) => (
                    <option key={cv.id} value={cv.id}>
                      {cv.name}
                      {cv.targetPosition ? ` — ${cv.targetPosition}` : ""}
                    </option>
                  ))}
                </select>
                {uploaded && (
                  <p className="mt-1.5 text-[11px] text-muted">
                    Đang dùng file vừa tải lên. Xóa file để chọn CV đã lưu.
                  </p>
                )}
              </>
            ) : (
              <div className="rounded-lg border border-dashed border-line bg-canvas p-4 text-center">
                <p className="text-xs text-muted">
                  Bạn chưa có CV nào trên FindWork. Hãy tải file ở trên.
                </p>
                <Link
                  href="/cv/create"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Hoặc tạo CV ngay <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                2
              </span>
              <p className="text-sm font-bold text-ink">Chọn tin tuyển dụng</p>
            </div>
            {jobsQuery.isLoading ? (
              <p className="text-xs text-muted">Đang tải việc làm...</p>
            ) : jobs.length > 0 ? (
              <select
                id="match-job"
                value={jobId}
                onChange={(event) => setSelectedJob(event.target.value)}
                className="cl-input"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.company?.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-lg border border-dashed border-line bg-canvas p-4 text-center">
                <p className="text-xs text-muted">
                  Chưa có tin tuyển dụng đang mở.
                </p>
                <Link
                  href="/jobs"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Xem việc làm <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => matchMutation.mutate()}
            disabled={!ready || !jobId || matchMutation.isPending || !configured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60"
          >
            {matchMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            So khớp ngay
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            File CV chỉ được đọc nội dung để phân tích và không lưu lại trên máy
            chủ.
          </p>
        </div>

        <div className="cl-card min-h-[320px] p-5 sm:p-6">
          {!result && (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <FileSearch className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Kết quả so khớp sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                Hệ thống sẽ so sánh nội dung CV với mô tả công việc, chỉ ra kỹ
                năng phù hợp và kỹ năng cần bổ sung.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {typeof result.score === "number" && (
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Mức độ phù hợp
                      </p>
                      <p className="text-xs text-muted">
                        {result.score >= 75
                          ? "Bạn là ứng viên tiềm năng cho vị trí này."
                          : result.score >= 50
                            ? "Cần bổ sung thêm kỹ năng còn thiếu."
                            : "Nên cân nhắc thêm vị trí phù hợp hơn."}
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-brand">
                      {result.score}
                      <span className="text-sm font-semibold text-muted">
                        /100
                      </span>
                    </p>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand transition-all"
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                </div>
              )}

              {result.summary && (
                <p className="rounded-xl bg-sky p-4 text-sm leading-relaxed text-ink-soft">
                  {result.summary}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Kỹ năng đáp ứng
                  </p>
                  {result.matchedSkills.length === 0 ? (
                    <p className="text-xs text-muted">Chưa xác định.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {result.matchedSkills.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-emerald-800"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-rose-700">
                    <XCircle className="h-4 w-4" /> Kỹ năng còn thiếu
                  </p>
                  {result.missingSkills.length === 0 ? (
                    <p className="text-xs text-muted">Không có kỹ năng thiếu.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {result.missingSkills.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-800"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {result.missingSkills.length > 0 && (
                <div className="rounded-xl border border-brand/20 bg-sky p-4 text-xs leading-relaxed text-ink-soft">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-brand">
                    <Briefcase className="h-4 w-4" /> Gợi ý
                  </p>
                  <p className="mt-1">
                    Bổ sung các kỹ năng còn thiếu vào CV nếu bạn thực sự có kinh
                    nghiệm, hoặc thêm vào phần dự án để chứng minh.
                  </p>
                  {!uploaded && selectedCv && (
                    <Link
                      href={`/cv/${selectedCv}/edit`}
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      Chỉnh sửa CV <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}

              {result.provider && (
                <p className="border-t border-line pt-3 text-[11px] text-muted">
                  Phân tích bởi {result.provider}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CvMatchingPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CvMatchingContent />
    </RoleGuard>
  );
}
