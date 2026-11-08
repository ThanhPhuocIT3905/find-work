"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import type { CareerAdvisorResult, MarketJob } from "@/types/ai-tools";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const WORK_MODES = [
  "Toàn thời gian",
  "Bán thời gian",
  "Làm từ xa",
  "Hybrid",
  "Thực tập",
];

const ENVIRONMENTS = [
  "Môi trường năng động, nhiều thử thách",
  "Môi trường ổn định, quy trình rõ ràng",
  "Startup, tốc độ nhanh",
  "Doanh nghiệp lớn, chuyên nghiệp",
  "Làm việc độc lập, tự chủ cao",
  "Làm việc nhóm, hợp tác nhiều",
];

function formatMillion(value: number | null) {
  if (!value) return "—";
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} tỷ`;
  return `${Math.round(value / 1_000_000)} triệu`;
}

function MarketBox({ jobs }: { jobs: MarketJob[] }) {
  if (jobs.length === 0) {
    return (
      <p className="rounded-lg bg-canvas p-2.5 text-[11px] text-muted">
        Chưa có tin tuyển dụng đang mở phù hợp để tham chiếu lương.
      </p>
    );
  }
  return (
    <div className="space-y-1.5">
      {jobs.map((job) => (
        <div
          key={job.id}
          className="flex items-center justify-between gap-2 rounded-lg bg-canvas px-2.5 py-2 text-[11px]"
        >
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{job.title}</p>
            <p className="truncate text-muted">{job.company}</p>
          </div>
          <span className="shrink-0 font-semibold text-emerald-700">
            {job.salaryMin || job.salaryMax
              ? `${formatMillion(job.salaryMin)} - ${formatMillion(job.salaryMax)}`
              : "Thỏa thuận"}
          </span>
        </div>
      ))}
    </div>
  );
}

function CareerAdvisorContent() {
  const [education, setEducation] = useState("");
  const [major, setMajor] = useState("");
  const [currentRole, setCurrentRole] = useState("");
  const [experienceYears, setExperienceYears] = useState(0);
  const [skillsInput, setSkillsInput] = useState("");
  const [interestsInput, setInterestsInput] = useState("");
  const [workEnvironment, setWorkEnvironment] = useState(ENVIRONMENTS[0]);
  const [expectedSalary, setExpectedSalary] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState(WORK_MODES[0]);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<CareerAdvisorResult | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const toList = (value: string) =>
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      const res = await api.post<CareerAdvisorResult>(
        "/tools/career-advisor",
        {
          education: education.trim() || undefined,
          major: major.trim() || undefined,
          currentRole: currentRole.trim() || undefined,
          experienceYears,
          skills: toList(skillsInput),
          interests: toList(interestsInput),
          workEnvironment: workEnvironment || undefined,
          expectedSalary: expectedSalary
            ? Number(expectedSalary) * 1_000_000
            : undefined,
          location: location.trim() || undefined,
          workMode: workMode || undefined,
          language,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Đã phân tích định hướng nghề nghiệp.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tư vấn nghề nghiệp lúc này."),
      );
    },
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI Career Advisor"
        description="Dựa trên học vấn, kỹ năng, sở thích và mục tiêu, AI gợi ý các hướng nghề nghiệp phù hợp kèm mức lương tham chiếu lấy từ tin tuyển dụng thật đang mở."
        icon={Compass}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ca-education" className="cl-label">
                Học vấn
              </label>
              <input
                id="ca-education"
                value={education}
                onChange={(event) => setEducation(event.target.value)}
                placeholder="Ví dụ: Đại học"
                maxLength={200}
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="ca-major" className="cl-label">
                Ngành học
              </label>
              <input
                id="ca-major"
                value={major}
                onChange={(event) => setMajor(event.target.value)}
                placeholder="Ví dụ: Kinh tế"
                maxLength={200}
                className="cl-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ca-role" className="cl-label">
                Vai trò hiện tại
              </label>
              <input
                id="ca-role"
                value={currentRole}
                onChange={(event) => setCurrentRole(event.target.value)}
                placeholder="Ví dụ: Nhân viên marketing"
                maxLength={100}
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="ca-years" className="cl-label">
                Số năm kinh nghiệm
              </label>
              <input
                id="ca-years"
                type="number"
                min={0}
                max={60}
                value={experienceYears}
                onChange={(event) =>
                  setExperienceYears(
                    Math.max(0, Math.min(60, Number(event.target.value) || 0)),
                  )
                }
                className="cl-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ca-skills" className="cl-label">
              Kỹ năng hiện có
            </label>
            <textarea
              id="ca-skills"
              rows={2}
              value={skillsInput}
              onChange={(event) => setSkillsInput(event.target.value)}
              placeholder="Ví dụ: Giao tiếp, Excel, SEO, Quản lý dự án"
              className="cl-input resize-y"
            />
            <p className="mt-1 text-[11px] text-muted">
              Phân tách bằng dấu phẩy. Kỹ năng trong CV đã lưu được cộng thêm.
            </p>
          </div>

          <div>
            <label htmlFor="ca-interests" className="cl-label">
              Sở thích / lĩnh vực quan tâm
            </label>
            <input
              id="ca-interests"
              value={interestsInput}
              onChange={(event) => setInterestsInput(event.target.value)}
              placeholder="Ví dụ: công nghệ, giáo dục, sáng tạo nội dung"
              className="cl-input"
            />
          </div>

          <div>
            <label htmlFor="ca-env" className="cl-label">
              Môi trường mong muốn
            </label>
            <select
              id="ca-env"
              value={workEnvironment}
              onChange={(event) => setWorkEnvironment(event.target.value)}
              className="cl-input"
            >
              {ENVIRONMENTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ca-salary" className="cl-label">
                Lương kỳ vọng (triệu)
              </label>
              <input
                id="ca-salary"
                type="number"
                min={0}
                value={expectedSalary}
                onChange={(event) => setExpectedSalary(event.target.value)}
                placeholder="Ví dụ: 15"
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="ca-location" className="cl-label">
                Khu vực
              </label>
              <input
                id="ca-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Ví dụ: Hồ Chí Minh"
                className="cl-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ca-mode" className="cl-label">
                Hình thức làm việc
              </label>
              <select
                id="ca-mode"
                value={workMode}
                onChange={(event) => setWorkMode(event.target.value)}
                className="cl-input"
              >
                {WORK_MODES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ca-language" className="cl-label">
                Ngôn ngữ
              </label>
              <select
                id="ca-language"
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
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tư vấn hướng nghề nghiệp
          </button>
        </div>

        <div className="space-y-4">
          {!result && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <Compass className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Gợi ý nghề nghiệp sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Điền hồ sơ càng chi tiết, gợi ý càng sát. Mức lương tham chiếu
                được lấy từ các tin tuyển dụng thật trên FindWork.
              </p>
            </div>
          )}

          {result && (
            <>
              {result.summary && (
                <p className="rounded-xl bg-sky p-4 text-sm leading-relaxed text-ink-soft">
                  {result.summary}
                </p>
              )}

              {result.roles.map((role) => (
                <div key={role.title} className="cl-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-base font-bold text-ink">
                        <Briefcase className="h-4 w-4 text-brand" />
                        {role.title}
                      </p>
                      {role.competition && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                          <TrendingUp className="h-3.5 w-3.5" />
                          Mức cạnh tranh: {role.competition}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-brand">
                        {role.fit}%
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                        Độ phù hợp
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${role.fit}%` }}
                    />
                  </div>

                  {role.reason && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {role.reason}
                    </p>
                  )}

                  {role.dailyWork && (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      <span className="font-semibold text-ink-soft">
                        Công việc hằng ngày:{" "}
                      </span>
                      {role.dailyWork}
                    </p>
                  )}

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {role.matchedSkills.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-emerald-700">
                          Kỹ năng đã có
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {role.matchedSkills.map((skill) => (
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
                    {role.missingSkills.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-amber-700">
                          Kỹ năng cần bổ sung
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {role.missingSkills.map((skill) => (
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

                  <div className="mt-4 rounded-xl border border-line bg-canvas p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink">
                      <MapPin className="h-3.5 w-3.5 text-brand" />
                      Lương tham chiếu từ {role.market.jobCount} tin đang mở
                      {role.market.salaryMin && role.market.salaryMax
                        ? `: ${formatMillion(role.market.salaryMin)} - ${formatMillion(role.market.salaryMax)}`
                        : ""}
                    </p>
                    <MarketBox jobs={role.market.sampleJobs} />
                    <p className="mt-2 text-[10px] text-muted">
                      Số liệu lấy trực tiếp từ tin tuyển dụng thật, không do AI
                      tạo.
                    </p>
                  </div>
                </div>
              ))}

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
                {result.weaknesses.length > 0 && (
                  <div className="cl-card p-5">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-700">
                      <AlertTriangle className="h-4 w-4" /> Cần cải thiện
                    </p>
                    <ul className="space-y-1.5 text-sm text-ink-soft">
                      {result.weaknesses.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-amber-500">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <p className="text-center text-xs text-muted">
                Muốn biết cần học gì để đạt mục tiêu?{" "}
                <Link
                  href="/tools/learning-roadmap"
                  className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
                >
                  Tạo lộ trình học <ArrowRight className="h-3 w-3" />
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CareerAdvisorPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CareerAdvisorContent />
    </RoleGuard>
  );
}
