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
  AiTextResponse,
  CvExtractResult,
  CvSummary,
} from "@/types/cv";
import type { Job, PageResponse } from "@/types/job";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Mail,
  Sparkles,
  UploadCloud,
} from "lucide-react";

function CoverLetterContent() {
  const [uploaded, setUploaded] = useState<CvExtractResult | null>(null);
  const [selectedCv, setSelectedCv] = useState("");
  const [jobId, setJobId] = useState("");
  const [targetPosition, setTargetPosition] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["jobs", "cover-letter"],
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

  const ready = Boolean(uploaded || selectedCv);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<AiTextResponse>("/cv/ai/cover-letter", {
        cvId: uploaded ? null : selectedCv,
        cvText: uploaded?.text ?? null,
        targetPosition: targetPosition.trim() || null,
        jobId: jobId || null,
        companyName: companyName.trim() || null,
        jobDescription: jobDescription.trim() || null,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setContent(data.content);
      toast.success("Đã tạo thư xin việc.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo thư xin việc lúc này."),
      );
    },
  });

  const handleCopy = async () => {
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Đã sao chép thư xin việc.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Không thể sao chép. Vui lòng chọn và sao chép thủ công.");
    }
  };

  const configured = statusQuery.data?.configured ?? false;
  const jobs = jobsQuery.data?.content ?? [];

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI viết thư xin việc"
        description="Tải CV lên và chọn tin tuyển dụng để tạo cover letter cá nhân hóa. Bạn có thể chỉnh sửa lại trước khi nộp hồ sơ."
        icon={Mail}
      />

      {!statusQuery.isLoading && !configured && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Tính năng AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể tự viết
            thư giới thiệu khi ứng tuyển.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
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
              disabled={generateMutation.isPending}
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
                  id="cl-cv"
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
              <p className="text-sm font-bold text-ink">Thông tin ứng tuyển</p>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="cl-job" className="cl-label">
                  Tin tuyển dụng (không bắt buộc)
                </label>
                <select
                  id="cl-job"
                  value={jobId}
                  onChange={(event) => setJobId(event.target.value)}
                  className="cl-input"
                >
                  <option value="">
                    Không chọn — tự nhập thông tin bên dưới
                  </option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {job.company?.name}
                    </option>
                  ))}
                </select>
              </div>

              {!jobId && (
                <>
                  <div>
                    <label htmlFor="cl-position" className="cl-label">
                      Vị trí ứng tuyển
                    </label>
                    <input
                      id="cl-position"
                      value={targetPosition}
                      onChange={(event) =>
                        setTargetPosition(event.target.value)
                      }
                      placeholder="Ví dụ: Frontend Developer"
                      maxLength={200}
                      className="cl-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="cl-company" className="cl-label">
                      Tên công ty
                    </label>
                    <input
                      id="cl-company"
                      value={companyName}
                      onChange={(event) => setCompanyName(event.target.value)}
                      placeholder="Công ty ABC"
                      maxLength={200}
                      className="cl-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="cl-jd" className="cl-label">
                      Mô tả công việc
                    </label>
                    <textarea
                      id="cl-jd"
                      rows={5}
                      value={jobDescription}
                      onChange={(event) =>
                        setJobDescription(event.target.value)
                      }
                      placeholder="Dán mô tả công việc để thư sát với yêu cầu hơn..."
                      className="cl-input resize-y"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => generateMutation.mutate()}
            disabled={!ready || generateMutation.isPending || !configured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60"
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tạo thư xin việc
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            File CV chỉ được đọc nội dung để phân tích và không lưu lại trên máy
            chủ.
          </p>
        </div>

        <div className="cl-card p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-ink">Nội dung thư</p>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!content.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-50"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Đã sao chép" : "Sao chép"}
            </button>
          </div>

          {content ? (
            <textarea
              rows={18}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="cl-input min-h-[400px] resize-y leading-relaxed"
            />
          ) : (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-line bg-canvas p-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-brand shadow-sm ring-1 ring-line">
                <Mail className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Thư xin việc sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                Tải CV, chọn tin tuyển dụng rồi bấm Tạo thư xin việc. Bạn có thể
                chỉnh sửa nội dung trước khi sao chép.
              </p>
            </div>
          )}

          {content && (
            <p className="mt-2 text-[11px] text-muted">
              Nội dung do AI tạo chỉ mang tính tham khảo. Hãy kiểm tra lại thông
              tin trước khi gửi nhà tuyển dụng.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CoverLetterPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CoverLetterContent />
    </RoleGuard>
  );
}
