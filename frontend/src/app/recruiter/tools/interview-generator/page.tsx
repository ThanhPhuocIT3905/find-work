"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import { JobPicker } from "@/components/jobs/JobPicker";
import type { Job, PageResponse } from "@/types/job";
import type { InterviewQuestionSet } from "@/types/ai-tools";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  ChevronDown,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";

const LEVELS = [
  "Thực tập sinh",
  "Nhân viên",
  "Chuyên viên",
  "Trưởng nhóm",
  "Quản lý",
  "Giám đốc",
];

const QUESTION_TYPES = [
  "HR",
  "Chuyên môn",
  "Tình huống",
  "Hành vi",
  "Kinh nghiệm",
];

function InterviewGeneratorContent() {
  const [jobId, setJobId] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [position, setPosition] = useState("");
  const [level, setLevel] = useState(LEVELS[1]);
  const [questionCount, setQuestionCount] = useState(10);
  const [types, setTypes] = useState<string[]>([
    "HR",
    "Chuyên môn",
    "Tình huống",
  ]);
  const [focusSkillsInput, setFocusSkillsInput] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<InterviewQuestionSet | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["recruiter-jobs", "interview-questions"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>(
        "/recruiter/jobs?size=50&sort=createdAt,desc",
      );
      return res.data;
    },
    retry: false,
  });

  const jobs = useMemo(() => jobsQuery.data?.content ?? [], [jobsQuery.data]);

  const toggleType = (type: string) => {
    setTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const focusSkills = focusSkillsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const res = await api.post<InterviewQuestionSet>(
        "/recruiter/tools/interview-questions",
        {
          jobId: jobId || undefined,
          jobUrl: jobUrl.trim() || undefined,
          position: position.trim() || undefined,
          level,
          questionCount,
          types: types.length ? types : undefined,
          focusSkills: focusSkills.length ? focusSkills : undefined,
          language,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      setOpenKey(
        data.groups[0]?.questions[0]?.question
          ? `${data.groups[0].type}-0`
          : null,
      );
      toast.success("Đã tạo bộ câu hỏi phỏng vấn.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo bộ câu hỏi lúc này."),
      );
    },
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI cho nhà tuyển dụng"
        title="AI Interview Question Generator"
        description="Tạo bộ câu hỏi phỏng vấn theo vị trí, cấp bậc và nhóm năng lực. Mỗi câu có mục đích đánh giá, dàn ý trả lời tốt, dấu hiệu cảnh báo và thang điểm gợi ý."
        icon={ClipboardList}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="iq-job" className="cl-label">
              Tin tuyển dụng (không bắt buộc)
            </label>
            <JobPicker
              id="iq-job"
              value={jobId}
              onChange={setJobId}
              jobs={jobs}
              emptyOptionLabel="Không chọn — tự nhập vị trí"
            />
          </div>

          <div>
            <label htmlFor="iq-job-url" className="cl-label">
              Hoặc dán link tin tuyển dụng
            </label>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
              <input
                id="iq-job-url"
                type="url"
                value={jobUrl}
                onChange={(event) => setJobUrl(event.target.value)}
                placeholder="https://topcv.vn/tin-tuyen-dung/..."
                maxLength={1000}
                className="cl-input pl-9"
              />
            </div>
            <p className="mt-1 text-[11px] text-muted">
              Hệ thống tự đọc nội dung JD từ link để bộ câu hỏi sát vị trí hơn.
            </p>
          </div>

          <div>
            <label htmlFor="iq-position" className="cl-label">
              Vị trí
            </label>
            <input
              id="iq-position"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              placeholder="Ví dụ: Product Manager"
              maxLength={200}
              className="cl-input"
            />
            <p className="mt-1 text-[11px] text-muted">
              Bỏ trống nếu đã chọn tin tuyển dụng ở trên.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="iq-level" className="cl-label">
                Cấp bậc
              </label>
              <select
                id="iq-level"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="cl-input"
              >
                {LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="iq-count" className="cl-label">
                Số câu hỏi
              </label>
              <input
                id="iq-count"
                type="number"
                min={5}
                max={30}
                value={questionCount}
                onChange={(event) =>
                  setQuestionCount(
                    Math.max(5, Math.min(30, Number(event.target.value) || 5)),
                  )
                }
                className="cl-input"
              />
            </div>
          </div>

          <div>
            <p className="cl-label">Nhóm câu hỏi</p>
            <div className="flex flex-wrap gap-1.5">
              {QUESTION_TYPES.map((type) => {
                const active = types.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink-soft hover:bg-sky"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="iq-skills" className="cl-label">
              Kỹ năng trọng tâm
            </label>
            <textarea
              id="iq-skills"
              rows={2}
              value={focusSkillsInput}
              onChange={(event) => setFocusSkillsInput(event.target.value)}
              placeholder="Ví dụ: React, TypeScript, quản lý dự án"
              className="cl-input resize-y"
            />
          </div>

          <div>
            <label htmlFor="iq-language" className="cl-label">
              Ngôn ngữ
            </label>
            <select
              id="iq-language"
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
              (!position.trim() && !jobId && !jobUrl.trim()) ||
              types.length === 0 ||
              mutation.isPending
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tạo bộ câu hỏi
          </button>
        </div>

        <div className="space-y-4">
          {!result && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <ClipboardList className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Bộ câu hỏi sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Chọn tin tuyển dụng hoặc nhập vị trí, chọn nhóm câu hỏi và số
                lượng để AI tạo bộ câu hỏi có cấu trúc.
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="cl-card p-5 sm:p-6">
                <p className="text-base font-bold text-ink">{result.title}</p>
                <p className="mt-1 text-xs text-muted">
                  {result.groups.reduce(
                    (sum, group) => sum + group.questions.length,
                    0,
                  )}{" "}
                  câu hỏi trong {result.groups.length} nhóm
                </p>
                {result.criteria.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-1.5 text-xs font-bold text-brand">
                      Tiêu chí đánh giá
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.criteria.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-brand/20 bg-sky px-2.5 py-1 text-[11px] font-semibold text-brand"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {result.groups.map((group) => (
                <div key={group.type} className="cl-card p-5 sm:p-6">
                  <p className="mb-3 text-sm font-bold text-ink">
                    {group.type}
                  </p>
                  <div className="space-y-2">
                    {group.questions.map((question, index) => {
                      const key = `${group.type}-${index}`;
                      const open = openKey === key;
                      return (
                        <div
                          key={key}
                          className="overflow-hidden rounded-xl border border-line"
                        >
                          <button
                            type="button"
                            onClick={() => setOpenKey(open ? null : key)}
                            className="flex w-full items-start gap-2.5 p-3 text-left"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky text-[11px] font-bold text-brand">
                              {index + 1}
                            </span>
                            <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
                              {question.question}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                                open ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {open && (
                            <div className="space-y-2.5 border-t border-line bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                              {question.purpose && (
                                <p>
                                  <span className="font-bold text-ink">
                                    Mục đích:{" "}
                                  </span>
                                  {question.purpose}
                                </p>
                              )}
                              {question.goodAnswer && (
                                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5">
                                  <p className="flex items-center gap-1 font-bold text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Dàn
                                    ý trả lời tốt
                                  </p>
                                  <p className="mt-1 whitespace-pre-line">
                                    {question.goodAnswer}
                                  </p>
                                </div>
                              )}
                              {question.redFlags.length > 0 && (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5">
                                  <p className="flex items-center gap-1 font-bold text-amber-700">
                                    <AlertTriangle className="h-3.5 w-3.5" /> Dấu
                                    hiệu cảnh báo
                                  </p>
                                  <ul className="mt-1 space-y-0.5">
                                    {question.redFlags.map((flag) => (
                                      <li key={flag}>• {flag}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {question.scoring && (
                                <p>
                                  <span className="font-bold text-ink">
                                    Thang điểm gợi ý:{" "}
                                  </span>
                                  {question.scoring}
                                </p>
                              )}
                              {question.followUp && (
                                <p>
                                  <span className="font-bold text-ink">
                                    Hỏi tiếp:{" "}
                                  </span>
                                  {question.followUp}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InterviewGeneratorPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <InterviewGeneratorContent />
    </RoleGuard>
  );
}
