"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import { JobPicker } from "@/components/jobs/JobPicker";
import type { CvSummary } from "@/types/cv";
import type { Job, PageResponse } from "@/types/job";
import type { SkillGapResult, SkillItem } from "@/types/ai-tools";
import type { ScrapedContent } from "@/types/web-scrape";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Gauge,
  Lightbulb,
  Link2,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";

function statusStyle(status: string) {
  if (status === "met")
    return {
      label: "Đạt yêu cầu",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  if (status === "improve")
    return {
      label: "Cần cải thiện",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    };
  return {
    label: "Còn thiếu",
    className: "border-rose-200 bg-rose-50 text-rose-700",
  };
}

function SkillRow({ skill }: { skill: SkillItem }) {
  const meta = statusStyle(skill.status);
  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{skill.name}</p>
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.className}`}
        >
          {meta.label}
        </span>
      </div>
      <div className="mt-2 space-y-1.5">
        <div>
          <div className="mb-1 flex justify-between text-[10px] font-semibold text-muted">
            <span>Hiện tại</span>
            <span>{skill.currentLevel}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${skill.currentLevel}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[10px] font-semibold text-muted">
            <span>Yêu cầu công việc</span>
            <span>{skill.requiredLevel}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-slate-400"
              style={{ width: `${skill.requiredLevel}%` }}
            />
          </div>
        </div>
      </div>
      {(skill.evidence || skill.note) && (
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          {skill.evidence && (
            <>
              <span className="font-semibold text-ink-soft">Bằng chứng: </span>
              {skill.evidence}
            </>
          )}
          {skill.evidence && skill.note ? " · " : null}
          {skill.note}
        </p>
      )}
    </div>
  );
}

function SkillGapContent() {
  const [targetPosition, setTargetPosition] = useState("");
  const [cvId, setCvId] = useState("");
  const [jobId, setJobId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<SkillGapResult | null>(null);

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["jobs", "skill-gap"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/public/jobs?size=50");
      return res.data;
    },
    retry: false,
  });

  const jobs = useMemo(() => jobsQuery.data?.content ?? [], [jobsQuery.data]);
  const cvs = cvsQuery.data ?? [];

  const mutation = useMutation({
    mutationFn: async () => {
      const skills = skillsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const res = await api.post<SkillGapResult>("/tools/skill-gap", {
        targetPosition: targetPosition.trim(),
        cvId: cvId || undefined,
        jobId: jobId || undefined,
        jobDescription: jobDescription.trim() || undefined,
        jobUrl: jobUrl.trim() || undefined,
        skills: skills.length ? skills : undefined,
        language,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Đã phân tích khoảng cách kỹ năng.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể phân tích kỹ năng lúc này."),
      );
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

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI Skill Gap Analyzer"
        description="So sánh kỹ năng hiện có với yêu cầu của vị trí mục tiêu. Điểm số được tính từ bằng chứng trong CV và kỹ năng bạn khai báo, AI chỉ giải thích và gợi ý."
        icon={Gauge}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="sg-position" className="cl-label">
              Vị trí mục tiêu <span className="text-rose-500">*</span>
            </label>
            <input
              id="sg-position"
              value={targetPosition}
              onChange={(event) => setTargetPosition(event.target.value)}
              placeholder="Ví dụ: Data Analyst"
              maxLength={200}
              className="cl-input"
            />
          </div>

          <div>
            <label htmlFor="sg-cv" className="cl-label">
              Dùng CV đã lưu (không bắt buộc)
            </label>
            <select
              id="sg-cv"
              value={cvId}
              onChange={(event) => setCvId(event.target.value)}
              className="cl-input"
            >
              <option value="">Không chọn</option>
              {cvs.map((cv) => (
                <option key={cv.id} value={cv.id}>
                  {cv.name}
                  {cv.targetPosition ? ` — ${cv.targetPosition}` : ""}
                </option>
              ))}
            </select>
            {!cvsQuery.isLoading && cvs.length === 0 && (
              <p className="mt-1 text-[11px] text-muted">
                Bạn chưa có CV nào.{" "}
                <Link href="/cv/create" className="font-semibold text-brand">
                  Tạo CV ngay
                </Link>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="sg-job" className="cl-label">
              Gắn với tin tuyển dụng (không bắt buộc)
            </label>
            <JobPicker
              id="sg-job"
              value={jobId}
              onChange={setJobId}
              jobs={jobs}
              emptyOptionLabel="Không chọn — dùng mô tả bên dưới"
            />
          </div>

          <div>
            <label htmlFor="sg-job-url" className="cl-label">
              Hoặc dán link tin tuyển dụng
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  id="sg-job-url"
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
              Hệ thống đọc nội dung sạch từ link và điền vào ô mô tả công việc.
            </p>
          </div>

          <div>
            <label htmlFor="sg-jd" className="cl-label">
              Mô tả công việc / yêu cầu
            </label>
            <textarea
              id="sg-jd"
              rows={5}
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Dán mô tả công việc để AI đối chiếu chính xác hơn..."
              className="cl-input resize-y"
            />
          </div>

          <div>
            <label htmlFor="sg-skills" className="cl-label">
              Kỹ năng bạn đang có
            </label>
            <textarea
              id="sg-skills"
              rows={3}
              value={skillsInput}
              onChange={(event) => setSkillsInput(event.target.value)}
              placeholder="Ví dụ: Excel, SQL, Python, Power BI"
              className="cl-input resize-y"
            />
            <p className="mt-1 text-[11px] text-muted">
              Phân tách bằng dấu phẩy. Kỹ năng trong CV đã lưu sẽ được tự động
              cộng thêm.
            </p>
          </div>

          <div>
            <label htmlFor="sg-language" className="cl-label">
              Ngôn ngữ
            </label>
            <select
              id="sg-language"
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
            disabled={
              (!targetPosition.trim() &&
                !jobId &&
                !jobUrl.trim() &&
                !jobDescription.trim()) ||
              mutation.isPending
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Phân tích khoảng cách kỹ năng
          </button>
        </div>

        <div className="space-y-4">
          {!result && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <Gauge className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Kết quả phân tích sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Chọn CV hoặc nhập kỹ năng hiện có, sau đó bấm phân tích để xem
                mức độ phù hợp và kỹ năng cần bổ sung.
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="cl-card p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Mức độ phù hợp: {result.level}
                    </p>
                    <p className="text-xs text-muted">
                      Vị trí mục tiêu: {result.targetPosition}
                    </p>
                  </div>
                  <p className="text-4xl font-extrabold text-brand">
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
                <p className="mt-3 text-[11px] text-muted">
                  Điểm được tính trên server từ tỉ lệ đáp ứng của từng kỹ năng so
                  với yêu cầu công việc. AI chỉ ước lượng mức hiện tại dựa trên
                  bằng chứng trong CV và kỹ năng bạn khai báo.
                </p>
              </div>

              {result.summary && (
                <p className="rounded-xl bg-sky p-4 text-sm leading-relaxed text-ink-soft">
                  {result.summary}
                </p>
              )}

              <div className="cl-card space-y-3 p-5 sm:p-6">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <Target className="h-4 w-4 text-brand" /> Chi tiết từng kỹ năng
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {result.skills.map((skill) => (
                    <SkillRow key={skill.name} skill={skill} />
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {result.strengths.length > 0 && (
                  <div className="cl-card p-5">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Điểm mạnh
                    </p>
                    <ul className="space-y-1.5 text-sm text-ink-soft">
                      {result.strengths.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-emerald-500">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.missing.length > 0 && (
                  <div className="cl-card p-5">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-rose-700">
                      <AlertTriangle className="h-4 w-4" /> Kỹ năng còn thiếu
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.missing.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {result.suggestions.length > 0 && (
                <div className="cl-card p-5 sm:p-6">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-brand">
                    <Lightbulb className="h-4 w-4" /> Gợi ý cải thiện
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink-soft">
                    {result.suggestions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-brand">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/tools/learning-roadmap"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
                  >
                    Tạo lộ trình học cho các kỹ năng còn thiếu{" "}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SkillGapPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <SkillGapContent />
    </RoleGuard>
  );
}
