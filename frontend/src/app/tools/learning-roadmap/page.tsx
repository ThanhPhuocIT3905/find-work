"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import type { LearningRoadmapResult } from "@/types/ai-tools";
import { toast } from "sonner";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  Lightbulb,
  Loader2,
  Sparkles,
} from "lucide-react";

const LEVELS = [
  "Mới bắt đầu",
  "Có kiến thức cơ bản",
  "Đã có kinh nghiệm thực tế",
  "Khá vững",
  "Chuyên sâu",
];

function LearningRoadmapContent() {
  const [targetPosition, setTargetPosition] = useState("");
  const [currentLevel, setCurrentLevel] = useState(LEVELS[0]);
  const [currentSkillsInput, setCurrentSkillsInput] = useState("");
  const [missingSkillsInput, setMissingSkillsInput] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [targetWeeks, setTargetWeeks] = useState(12);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<LearningRoadmapResult | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const toList = (value: string) =>
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      const res = await api.post<LearningRoadmapResult>(
        "/tools/learning-roadmap",
        {
          targetPosition: targetPosition.trim(),
          currentLevel,
          currentSkills: toList(currentSkillsInput),
          missingSkills: toList(missingSkillsInput),
          hoursPerWeek,
          targetWeeks,
          language,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Đã tạo lộ trình học.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo lộ trình học lúc này."),
      );
    },
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI Learning Roadmap"
        description="Tạo lộ trình học cá nhân hóa theo vị trí mục tiêu và quỹ thời gian của bạn. Tài liệu gợi ý chỉ nêu tên và nền tảng uy tín, không kèm đường dẫn tự sinh."
        icon={GraduationCap}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="lr-position" className="cl-label">
              Vị trí mục tiêu <span className="text-rose-500">*</span>
            </label>
            <input
              id="lr-position"
              value={targetPosition}
              onChange={(event) => setTargetPosition(event.target.value)}
              placeholder="Ví dụ: Backend Developer"
              maxLength={200}
              className="cl-input"
            />
          </div>

          <div>
            <label htmlFor="lr-level" className="cl-label">
              Trình độ hiện tại
            </label>
            <select
              id="lr-level"
              value={currentLevel}
              onChange={(event) => setCurrentLevel(event.target.value)}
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
            <label htmlFor="lr-current" className="cl-label">
              Kỹ năng hiện có
            </label>
            <textarea
              id="lr-current"
              rows={2}
              value={currentSkillsInput}
              onChange={(event) => setCurrentSkillsInput(event.target.value)}
              placeholder="Ví dụ: Java, SQL, Git"
              className="cl-input resize-y"
            />
          </div>

          <div>
            <label htmlFor="lr-missing" className="cl-label">
              Kỹ năng cần học
            </label>
            <textarea
              id="lr-missing"
              rows={2}
              value={missingSkillsInput}
              onChange={(event) => setMissingSkillsInput(event.target.value)}
              placeholder="Ví dụ: Spring Boot, Docker, Redis"
              className="cl-input resize-y"
            />
            <p className="mt-1 text-[11px] text-muted">
              Bạn có thể lấy danh sách này từ công cụ Phân tích kỹ năng.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lr-hours" className="cl-label">
                Giờ học / tuần
              </label>
              <input
                id="lr-hours"
                type="number"
                min={1}
                max={60}
                value={hoursPerWeek}
                onChange={(event) =>
                  setHoursPerWeek(
                    Math.max(1, Math.min(60, Number(event.target.value) || 1)),
                  )
                }
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="lr-weeks" className="cl-label">
                Số tuần mong muốn
              </label>
              <input
                id="lr-weeks"
                type="number"
                min={2}
                max={52}
                value={targetWeeks}
                onChange={(event) =>
                  setTargetWeeks(
                    Math.max(2, Math.min(52, Number(event.target.value) || 2)),
                  )
                }
                className="cl-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lr-language" className="cl-label">
              Ngôn ngữ
            </label>
            <select
              id="lr-language"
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
            disabled={!targetPosition.trim() || mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tạo lộ trình học
          </button>
        </div>

        <div className="space-y-4">
          {!result && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <GraduationCap className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Lộ trình học sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Cho biết bạn muốn đạt vị trí nào và có bao nhiêu thời gian mỗi
                tuần, AI sẽ chia lộ trình thành các giai đoạn cụ thể.
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="cl-card p-5 sm:p-6">
                <p className="text-base font-bold text-ink">{result.title}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {result.totalWeeks} tuần
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {hoursPerWeek} giờ/tuần
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {result.phases.length} giai đoạn
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {result.phases.map((phase, index) => (
                  <div key={`${phase.title}-${index}`} className="cl-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <p className="text-sm font-bold text-ink">
                          {phase.title}
                        </p>
                      </div>
                      <span className="rounded-full bg-sky px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                        {phase.weeks} tuần
                      </span>
                    </div>
                    {phase.focus && (
                      <p className="mt-2 text-xs font-semibold text-ink-soft">
                        Trọng tâm: {phase.focus}
                      </p>
                    )}
                    {phase.topics.length > 0 && (
                      <ul className="mt-2 grid gap-1 text-sm text-ink-soft sm:grid-cols-2">
                        {phase.topics.map((topic) => (
                          <li key={topic} className="flex gap-1.5">
                            <span className="text-brand">•</span>
                            {topic}
                          </li>
                        ))}
                      </ul>
                    )}
                    {phase.outcome && (
                      <p className="mt-2 rounded-lg bg-canvas p-2.5 text-xs leading-relaxed text-ink-soft">
                        <span className="font-semibold text-ink">
                          Kết quả mong đợi:{" "}
                        </span>
                        {phase.outcome}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {result.resources.length > 0 && (
                <div className="cl-card p-5 sm:p-6">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-ink">
                    <BookOpen className="h-4 w-4 text-brand" /> Tài liệu tham
                    khảo
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {result.resources.map((resource, index) => (
                      <div
                        key={`${resource.name}-${index}`}
                        className="rounded-xl border border-line bg-canvas p-3"
                      >
                        <p className="text-sm font-semibold text-ink">
                          {resource.name}
                        </p>
                        {resource.platform && (
                          <p className="text-[11px] text-muted">
                            {resource.platform}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] text-muted">
                    Tên tài liệu do AI gợi ý. Vui lòng tự tìm trên nền tảng tương
                    ứng để đảm bảo đúng phiên bản mới nhất.
                  </p>
                </div>
              )}

              {result.tips.length > 0 && (
                <div className="cl-card p-5 sm:p-6">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-brand">
                    <Lightbulb className="h-4 w-4" /> Mẹo học hiệu quả
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink-soft">
                    {result.tips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <span className="text-brand">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-center text-xs text-muted">
                Theo dõi tiến độ bằng cách cập nhật CV thường xuyên.{" "}
                <Link
                  href="/cv"
                  className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
                >
                  Cập nhật CV <ArrowRight className="h-3 w-3" />
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LearningRoadmapPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <LearningRoadmapContent />
    </RoleGuard>
  );
}
