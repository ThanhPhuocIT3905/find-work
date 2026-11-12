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
import type {
  InterviewEvaluation,
  InterviewSession,
  InterviewSummary,
} from "@/types/ai-tools";
import type { ScrapedContent } from "@/types/web-scrape";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  Link2,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";

const LEVELS = [
  "Thực tập sinh",
  "Nhân viên",
  "Chuyên viên",
  "Trưởng nhóm",
  "Quản lý",
  "Giám đốc",
];

const INTERVIEW_TYPES = [
  "Phỏng vấn HR",
  "Phỏng vấn chuyên môn",
  "Phỏng vấn hành vi (STAR)",
  "Phỏng vấn tình huống",
  "Phỏng vấn tổng hợp",
];

const DIFFICULTIES = ["Cơ bản", "Trung bình", "Nâng cao"];

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
      <div
        className="h-full rounded-full bg-brand transition-all"
        style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
      />
    </div>
  );
}

function InterviewCoachContent() {
  const [position, setPosition] = useState("");
  const [level, setLevel] = useState("Nhân viên");
  const [interviewType, setInterviewType] = useState("Phỏng vấn tổng hợp");
  const [difficulty, setDifficulty] = useState("Trung bình");
  const [questionCount, setQuestionCount] = useState(8);
  const [jobId, setJobId] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">("vi");

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<
    Record<string, InterviewEvaluation>
  >({});
  const [summary, setSummary] = useState<InterviewSummary | null>(null);
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["jobs", "interview-coach"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/public/jobs?size=50");
      return res.data;
    },
    retry: false,
  });

  const jobs = useMemo(() => jobsQuery.data?.content ?? [], [jobsQuery.data]);

  const startMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<InterviewSession>(
        "/tools/interview-coach/start",
        {
          position: position.trim(),
          level,
          interviewType,
          difficulty,
          questionCount,
          jobId: jobId || undefined,
          jobUrl: jobUrl.trim() || undefined,
          language,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setSession(data);
      if (!position.trim() && data.position) {
        setPosition(data.position);
      }
      setAnswers({});
      setEvaluations({});
      setSummary(null);
      setOpenQuestion(data.questions[0]?.id ?? null);
      toast.success("Đã tạo bộ câu hỏi phỏng vấn.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo buổi luyện phỏng vấn."),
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
      if (!position.trim() && data.title) {
        setPosition(data.title.slice(0, 200));
      }
      toast.success(
        `Đã đọc ${data.contentLength.toLocaleString("vi-VN")} ký tự từ link tin tuyển dụng.`,
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không đọc được nội dung từ link này. Vui lòng nhập vị trí thủ công.",
        ),
      );
    },
  });

  const evaluateMutation = useMutation({
    mutationFn: async ({
      questionId,
      question,
      answer,
    }: {
      questionId: string;
      question: string;
      answer: string;
    }) => {
      const res = await api.post<InterviewEvaluation>(
        "/tools/interview-coach/evaluate",
        {
          sessionId: session?.sessionId ?? undefined,
          question,
          answer,
          position: position.trim(),
          language,
        },
      );
      return { questionId, data: res.data };
    },
    onSuccess: ({ questionId, data }) => {
      setEvaluations((current) => ({ ...current, [questionId]: data }));
      toast.success("Đã chấm điểm câu trả lời.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể chấm điểm câu trả lời."),
      );
    },
  });

  const summaryMutation = useMutation({
    mutationFn: async () => {
      const items = (session?.questions ?? [])
        .map((question) => ({
          question: question.question,
          answer: answers[question.id] ?? "",
          score: evaluations[question.id]?.score,
        }))
        .filter((item) => item.answer.trim().length > 0);
      const res = await api.post<InterviewSummary>(
        "/tools/interview-coach/summary",
        {
          sessionId: session?.sessionId ?? undefined,
          position: position.trim(),
          language,
          items,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setSummary(data);
      toast.success("Đã tổng kết buổi phỏng vấn.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tổng kết buổi phỏng vấn."),
      );
    },
  });

  const answeredCount = Object.values(answers).filter(
    (answer) => answer.trim().length > 0,
  ).length;

  const reset = () => {
    setSession(null);
    setAnswers({});
    setEvaluations({});
    setSummary(null);
    setOpenQuestion(null);
  };

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI Interview Coach"
        description="Luyện phỏng vấn theo đúng vị trí ứng tuyển: AI tạo câu hỏi, chấm điểm từng câu trả lời và tổng kết điểm mạnh, điểm cần cải thiện sau buổi luyện."
        icon={Mic}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <p className="text-sm font-bold text-ink">Thiết lập buổi luyện</p>

          <div>
            <label htmlFor="ic-position" className="cl-label">
              Vị trí ứng tuyển <span className="text-rose-500">*</span>
            </label>
            <input
              id="ic-position"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              placeholder="Ví dụ: Frontend Developer"
              maxLength={200}
              className="cl-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ic-level" className="cl-label">
                Cấp bậc
              </label>
              <select
                id="ic-level"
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
              <label htmlFor="ic-difficulty" className="cl-label">
                Độ khó
              </label>
              <select
                id="ic-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                className="cl-input"
              >
                {DIFFICULTIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ic-type" className="cl-label">
              Loại phỏng vấn
            </label>
            <select
              id="ic-type"
              value={interviewType}
              onChange={(event) => setInterviewType(event.target.value)}
              className="cl-input"
            >
              {INTERVIEW_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ic-job" className="cl-label">
              Gắn với tin tuyển dụng (không bắt buộc)
            </label>
            <JobPicker
              id="ic-job"
              value={jobId}
              onChange={setJobId}
              jobs={jobs}
              emptyOptionLabel="Không chọn — AI dựa vào vị trí đã nhập"
            />
          </div>

          <div>
            <label htmlFor="ic-job-url" className="cl-label">
              Hoặc dán link tin tuyển dụng (không bắt buộc)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  id="ic-job-url"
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
              Hệ thống tự đọc nội dung JD từ link để câu hỏi sát vị trí hơn.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ic-count" className="cl-label">
                Số câu hỏi
              </label>
              <input
                id="ic-count"
                type="number"
                min={3}
                max={15}
                value={questionCount}
                onChange={(event) =>
                  setQuestionCount(
                    Math.max(3, Math.min(15, Number(event.target.value) || 3)),
                  )
                }
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="ic-language" className="cl-label">
                Ngôn ngữ
              </label>
              <select
                id="ic-language"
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
          </div>

          <button
            type="button"
            onClick={() => startMutation.mutate()}
            disabled={
              (!position.trim() && !jobId && !jobUrl.trim()) ||
              startMutation.isPending
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {startMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {session ? "Tạo bộ câu hỏi mới" : "Bắt đầu luyện phỏng vấn"}
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            Trả lời càng chi tiết theo cấu trúc STAR, điểm đánh giá càng sát.
          </p>
        </div>

        <div className="space-y-4">
          {!session && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <Mic className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Buổi luyện phỏng vấn sẽ bắt đầu ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Nhập vị trí ứng tuyển, chọn cấp bậc và độ khó. AI sẽ tạo bộ câu
                hỏi riêng, bạn trả lời từng câu và nhận phản hồi ngay.
              </p>
            </div>
          )}

          {session && (
            <>
              <div className="cl-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-bold text-ink">
                    {session.questions.length} câu hỏi cho {session.position}
                  </p>
                  <p className="text-xs text-muted">
                    Đã trả lời {answeredCount}/{session.questions.length} câu
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Làm lại
                  </button>
                  <button
                    type="button"
                    onClick={() => summaryMutation.mutate()}
                    disabled={
                      answeredCount === 0 || summaryMutation.isPending
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                  >
                    {summaryMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Target className="h-3.5 w-3.5" />
                    )}
                    Tổng kết buổi luyện
                  </button>
                </div>
              </div>

              {summary && (
                <div className="cl-card space-y-5 p-5 sm:p-6">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Kết quả tổng kết
                      </p>
                      <p className="text-xs text-muted">
                        Điểm trung bình từ các câu đã chấm
                      </p>
                    </div>
                    <p className="text-4xl font-extrabold text-brand">
                      {summary.overallScore}
                      <span className="text-sm font-semibold text-muted">
                        /100
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Nội dung", summary.contentScore],
                      ["Giao tiếp", summary.communicationScore],
                      ["Xử lý tình huống", summary.problemSolvingScore],
                      ["Độ phù hợp", summary.fitScore],
                    ].map(([label, value]) => (
                      <div
                        key={String(label)}
                        className="rounded-xl border border-line bg-canvas p-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                          {label}
                        </p>
                        <p className="mt-1 text-xl font-bold text-ink">
                          {value}
                        </p>
                        <div className="mt-2">
                          <ScoreBar score={Number(value)} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {summary.summary && (
                    <p className="rounded-xl bg-sky p-4 text-sm leading-relaxed text-ink-soft">
                      {summary.summary}
                    </p>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    {summary.strengths.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" /> Điểm mạnh
                        </p>
                        <ul className="space-y-1.5 text-sm text-ink-soft">
                          {summary.strengths.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span className="text-emerald-500">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {summary.weaknesses.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-700">
                          <AlertTriangle className="h-4 w-4" /> Cần cải thiện
                        </p>
                        <ul className="space-y-1.5 text-sm text-ink-soft">
                          {summary.weaknesses.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span className="text-amber-500">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {summary.improvementAnswers.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-bold text-ink">
                        Gợi ý trả lời tốt hơn
                      </p>
                      <div className="space-y-2">
                        {summary.improvementAnswers.map((item, index) => (
                          <div
                            key={index}
                            className="rounded-xl border border-line p-3 text-sm"
                          >
                            <p className="font-semibold text-ink">
                              {item.question}
                            </p>
                            <p className="mt-1 whitespace-pre-line text-ink-soft">
                              {item.betterAnswer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {summary.reviewTopics.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-bold text-brand">
                        Chủ đề nên ôn lại
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {summary.reviewTopics.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-line bg-white px-2.5 py-1 text-xs font-medium text-ink-soft"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {session.questions.map((question, index) => {
                  const answer = answers[question.id] ?? "";
                  const evaluation = evaluations[question.id];
                  const open = openQuestion === question.id;
                  return (
                    <div
                      key={question.id}
                      className="cl-card overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenQuestion(open ? null : question.id)
                        }
                        className="flex w-full items-start gap-3 p-4 text-left"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky text-xs font-bold text-brand">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">
                            {question.question}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                            {question.category && (
                              <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold">
                                {question.category}
                              </span>
                            )}
                            {answer.trim() && (
                              <span className="text-emerald-600">
                                Đã trả lời
                              </span>
                            )}
                            {evaluation && (
                              <span className="font-semibold text-brand">
                                {evaluation.score}/100
                              </span>
                            )}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {open && (
                        <div className="space-y-3 border-t border-line p-4">
                          {question.intent && (
                            <p className="rounded-lg bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                              <span className="font-semibold text-ink">
                                Mục đích:{" "}
                              </span>
                              {question.intent}
                            </p>
                          )}
                          <textarea
                            rows={4}
                            value={answer}
                            onChange={(event) =>
                              setAnswers((current) => ({
                                ...current,
                                [question.id]: event.target.value,
                              }))
                            }
                            placeholder="Nhập câu trả lời của bạn..."
                            className="cl-input resize-y"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                evaluateMutation.mutate({
                                  questionId: question.id,
                                  question: question.question,
                                  answer: answer.trim(),
                                })
                              }
                              disabled={
                                !answer.trim() ||
                                (evaluateMutation.isPending &&
                                  evaluateMutation.variables?.questionId ===
                                    question.id)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                            >
                              {evaluateMutation.isPending &&
                              evaluateMutation.variables?.questionId ===
                                question.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5" />
                              )}
                              Chấm điểm câu trả lời
                            </button>
                            {question.suggestedAnswer && (
                              <span className="text-[11px] text-muted">
                                Có dàn ý gợi ý sau khi chấm điểm
                              </span>
                            )}
                          </div>

                          {evaluation && (
                            <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-bold text-ink">
                                  Điểm câu trả lời
                                </p>
                                <p className="text-2xl font-extrabold text-brand">
                                  {evaluation.score}
                                  <span className="text-xs font-semibold text-muted">
                                    /100
                                  </span>
                                </p>
                              </div>
                              <ScoreBar score={evaluation.score} />
                              {evaluation.strengths.length > 0 && (
                                <div>
                                  <p className="text-xs font-bold text-emerald-700">
                                    Điểm mạnh
                                  </p>
                                  <ul className="mt-1 space-y-1 text-xs text-ink-soft">
                                    {evaluation.strengths.map((item) => (
                                      <li key={item}>• {item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {evaluation.improvements.length > 0 && (
                                <div>
                                  <p className="text-xs font-bold text-amber-700">
                                    Cần cải thiện
                                  </p>
                                  <ul className="mt-1 space-y-1 text-xs text-ink-soft">
                                    {evaluation.improvements.map((item) => (
                                      <li key={item}>• {item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {evaluation.suggestion && (
                                <p className="text-xs leading-relaxed text-ink-soft">
                                  <span className="font-bold text-ink">
                                    Gợi ý:{" "}
                                  </span>
                                  {evaluation.suggestion}
                                </p>
                              )}
                              {(evaluation.modelAnswer ||
                                question.suggestedAnswer) && (
                                <div className="rounded-lg border border-line bg-white p-3">
                                  <p className="text-xs font-bold text-brand">
                                    Câu trả lời tham khảo
                                  </p>
                                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-soft">
                                    {evaluation.modelAnswer ||
                                      question.suggestedAnswer}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-center text-xs text-muted">
                Muốn cải thiện CV trước khi phỏng vấn?{" "}
                <Link
                  href="/tools/ats-check"
                  className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
                >
                  Kiểm tra ATS <ArrowRight className="h-3 w-3" />
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InterviewCoachPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <InterviewCoachContent />
    </RoleGuard>
  );
}
