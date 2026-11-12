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
  CvAiAnalysis,
  CvExtractResult,
  CvSummary,
} from "@/types/cv";
import type { ScrapedContent } from "@/types/web-scrape";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Link2,
  Loader2,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";

function AtsCheckContent() {
  const [uploaded, setUploaded] = useState<CvExtractResult | null>(null);
  const [selectedCv, setSelectedCv] = useState("");
  const [targetPosition, setTargetPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [analysis, setAnalysis] = useState<CvAiAnalysis | null>(null);

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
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

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<CvAiAnalysis>("/cv/ai/analyze", {
        cvId: uploaded ? null : selectedCv,
        cvText: uploaded?.text ?? null,
        targetPosition: targetPosition.trim() || null,
        jobDescription: jobDescription.trim() || null,
        jobUrl: jobUrl.trim() || null,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setAnalysis(data);
      toast.success("Đã phân tích CV.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể phân tích CV lúc này."));
    },
  });

  const scrapeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ScrapedContent>("/tools/scrape-job", {
        url: jobUrl.trim(),
      });
      return res.data;
    },
    onSuccess: (data) => {
      setJobDescription(data.content);
      if (!targetPosition.trim() && data.title) {
        setTargetPosition(data.title.slice(0, 200));
      }
      toast.success(
        `Đã đọc ${data.contentLength.toLocaleString("vi-VN")} ký tự từ link tin tuyển dụng.`,
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không đọc được nội dung từ link này. Vui lòng dán JD thủ công.",
        ),
      );
    },
  });

  const configured = statusQuery.data?.configured ?? false;

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="Kiểm tra CV chuẩn ATS"
        description="Tải CV lên để phát hiện từ khóa còn thiếu, nội dung chung chung và nhận gợi ý cải thiện giúp hồ sơ dễ vượt qua hệ thống lọc tự động."
        icon={ShieldCheck}
      />

      {!statusQuery.isLoading && !configured && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Tính năng AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể tạo và
            xuất CV bình thường tại{" "}
            <Link href="/cv" className="font-semibold underline">
              CV của tôi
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
              disabled={analyzeMutation.isPending}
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
            {cvsQuery.isLoading ? (
              <p className="text-xs text-muted">Đang tải danh sách CV...</p>
            ) : cvsQuery.data && cvsQuery.data.length > 0 ? (
              <>
                <select
                  id="ats-cv"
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
              <p className="text-sm font-bold text-ink">Thông tin phân tích</p>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="ats-position" className="cl-label">
                  Vị trí ứng tuyển (không bắt buộc)
                </label>
                <input
                  id="ats-position"
                  value={targetPosition}
                  onChange={(event) => setTargetPosition(event.target.value)}
                  placeholder="Ví dụ: Frontend Developer"
                  maxLength={200}
                  className="cl-input"
                />
              </div>
              <div>
                <label htmlFor="ats-job-url" className="cl-label">
                  Dán link tin tuyển dụng (không bắt buộc)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                    <input
                      id="ats-job-url"
                      type="url"
                      value={jobUrl}
                      onChange={(event) => setJobUrl(event.target.value)}
                      placeholder="https://topcv.vn/tin-tuyen-dung/..."
                      maxLength={1000}
                      className="cl-input pl-9"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => scrapeMutation.mutate()}
                    disabled={!jobUrl.trim() || scrapeMutation.isPending}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-strong transition hover:bg-sky disabled:opacity-60"
                  >
                    {scrapeMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Đọc nội dung
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  Hệ thống đọc nội dung sạch từ link rồi điền vào ô JD bên dưới.
                </p>
              </div>
              <div>
                <label htmlFor="ats-jd" className="cl-label">
                  Mô tả công việc (JD)
                </label>
                <textarea
                  id="ats-jd"
                  rows={7}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Dán mô tả công việc bạn muốn ứng tuyển để phân tích sát hơn..."
                  className="cl-input resize-y"
                />
                <p className="mt-1 text-[11px] text-muted">
                  Không bắt buộc. Nếu bỏ trống, AI sẽ đánh giá theo vị trí mục
                  tiêu của CV.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => analyzeMutation.mutate()}
            disabled={
              !ready || analyzeMutation.isPending || !configured
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60"
          >
            {analyzeMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Phân tích CV
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            File CV chỉ được đọc nội dung để phân tích và không lưu lại trên máy
            chủ.
          </p>
        </div>

        <div className="cl-card min-h-[320px] p-5 sm:p-6">
          {!analysis && (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <ShieldCheck className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Kết quả phân tích sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                Tải CV lên, dán JD và bấm Phân tích CV để xem điểm phù hợp, từ
                khóa còn thiếu và gợi ý cải thiện.
              </p>
            </div>
          )}

          {analysis && (
            <div className="space-y-6">
              {typeof analysis.score === "number" && (
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Điểm phù hợp ATS
                      </p>
                      <p className="text-xs text-muted">
                        {analysis.score >= 75
                          ? "CV của bạn đang ở mức tốt."
                          : analysis.score >= 50
                            ? "Cần bổ sung thêm từ khóa và kết quả cụ thể."
                            : "Nên viết lại CV sát với mô tả công việc hơn."}
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-brand">
                      {analysis.score}
                      <span className="text-sm font-semibold text-muted">
                        /100
                      </span>
                    </p>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand transition-all"
                      style={{ width: `${analysis.score}%` }}
                    />
                  </div>
                </div>
              )}

              {analysis.summary && (
                <p className="rounded-xl bg-sky p-4 text-sm leading-relaxed text-ink-soft">
                  {analysis.summary}
                </p>
              )}

              {analysis.strengths.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Điểm mạnh
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink-soft">
                    {analysis.strengths.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-emerald-500">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.missingKeywords.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-700">
                    <AlertTriangle className="h-4 w-4" /> Từ khóa còn thiếu
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysis.suggestions.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-brand">
                    <Lightbulb className="h-4 w-4" /> Gợi ý cải thiện
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink-soft">
                    {analysis.suggestions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-brand">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.provider && (
                <p className="border-t border-line pt-3 text-[11px] text-muted">
                  Phân tích bởi {analysis.provider}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AtsCheckPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <AtsCheckContent />
    </RoleGuard>
  );
}
