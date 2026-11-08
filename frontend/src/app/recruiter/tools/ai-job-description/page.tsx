"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import type {
  JobDescriptionResult,
  JobDescriptionSections,
} from "@/types/ai-tools";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCopy,
  Loader2,
  Sparkles,
} from "lucide-react";

const WORK_MODES = [
  "Toàn thời gian",
  "Bán thời gian",
  "Làm từ xa",
  "Hybrid",
  "Thực tập",
];

const LEVELS = [
  "Thực tập sinh",
  "Nhân viên",
  "Chuyên viên",
  "Trưởng nhóm",
  "Quản lý",
  "Giám đốc",
];

const TONES = [
  "Chuyên nghiệp",
  "Thân thiện",
  "Năng động, trẻ trung",
  "Trang trọng",
  "Ngắn gọn, rõ ràng",
];

function sectionText(sections: JobDescriptionSections) {
  const lines: string[] = [];
  const add = (label: string, value?: string) => {
    if (value && value.trim()) lines.push(`${label}\n${value.trim()}\n`);
  };
  const addList = (label: string, values?: string[]) => {
    if (values && values.length) {
      lines.push(`${label}\n${values.map((item) => `- ${item}`).join("\n")}\n`);
    }
  };
  add("Giới thiệu", sections.introduction);
  add("Mô tả công việc", sections.description);
  addList("Trách nhiệm chính", sections.responsibilities);
  addList("Yêu cầu", sections.requirements);
  addList("Kỹ năng bắt buộc", sections.requiredSkills);
  addList("Kỹ năng ưu tiên", sections.preferredSkills);
  addList("Quyền lợi", sections.benefits);
  add("Thời gian làm việc", sections.workingTime);
  add("Quy trình ứng tuyển", sections.applicationProcess);
  return lines.join("\n");
}

function JobDescriptionContent() {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [negotiable, setNegotiable] = useState(false);
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState(WORK_MODES[0]);
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [benefits, setBenefits] = useState("");
  const [level, setLevel] = useState(LEVELS[1]);
  const [tone, setTone] = useState(TONES[0]);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<JobDescriptionResult | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const skills = skillsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const res = await api.post<JobDescriptionResult>(
        "/recruiter/tools/job-description",
        {
          title: title.trim(),
          department: department.trim() || undefined,
          quantity,
          salaryMin: salaryMin ? Number(salaryMin) * 1_000_000 : undefined,
          salaryMax: salaryMax ? Number(salaryMax) * 1_000_000 : undefined,
          negotiable,
          location: location.trim() || undefined,
          workMode: workMode || undefined,
          experience: experience.trim() || undefined,
          education: education.trim() || undefined,
          skills: skills.length ? skills : undefined,
          benefits: benefits.trim() || undefined,
          level,
          tone,
          language,
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Đã tạo bản nháp tin tuyển dụng.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo tin tuyển dụng lúc này."),
      );
    },
  });

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(sectionText(result.sections));
      toast.success("Đã sao chép nội dung tin tuyển dụng.");
    } catch {
      toast.error("Trình duyệt không cho phép sao chép tự động.");
    }
  };

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI cho nhà tuyển dụng"
        title="AI Job Description Generator"
        description="Tạo bản nháp tin tuyển dụng rõ ràng, hấp dẫn và không phân biệt đối xử. Nội dung chỉ là bản nháp để bạn kiểm tra trước khi đăng."
        icon={Briefcase}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="cl-card h-fit space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="jd-title" className="cl-label">
              Tên vị trí <span className="text-rose-500">*</span>
            </label>
            <input
              id="jd-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ví dụ: Senior Backend Engineer"
              maxLength={200}
              className="cl-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="jd-department" className="cl-label">
                Phòng ban
              </label>
              <input
                id="jd-department"
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                placeholder="Ví dụ: Công nghệ"
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="jd-quantity" className="cl-label">
                Số lượng
              </label>
              <input
                id="jd-quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.max(1, Number(event.target.value) || 1))
                }
                className="cl-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="jd-level" className="cl-label">
                Cấp bậc
              </label>
              <select
                id="jd-level"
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
              <label htmlFor="jd-mode" className="cl-label">
                Hình thức
              </label>
              <select
                id="jd-mode"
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
          </div>

          <div>
            <label htmlFor="jd-location" className="cl-label">
              Địa điểm
            </label>
            <input
              id="jd-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Ví dụ: Hồ Chí Minh"
              className="cl-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="jd-salary-min" className="cl-label">
                Lương từ (triệu)
              </label>
              <input
                id="jd-salary-min"
                type="number"
                min={0}
                value={salaryMin}
                onChange={(event) => setSalaryMin(event.target.value)}
                placeholder="Ví dụ: 20"
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="jd-salary-max" className="cl-label">
                Đến (triệu)
              </label>
              <input
                id="jd-salary-max"
                type="number"
                min={0}
                value={salaryMax}
                onChange={(event) => setSalaryMax(event.target.value)}
                placeholder="Ví dụ: 35"
                className="cl-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-ink-soft">
            <input
              type="checkbox"
              checked={negotiable}
              onChange={(event) => setNegotiable(event.target.checked)}
              className="h-4 w-4 rounded border-line text-brand"
            />
            Lương thỏa thuận
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="jd-experience" className="cl-label">
                Kinh nghiệm
              </label>
              <input
                id="jd-experience"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                placeholder="Ví dụ: 2 năm"
                className="cl-input"
              />
            </div>
            <div>
              <label htmlFor="jd-education" className="cl-label">
                Học vấn
              </label>
              <input
                id="jd-education"
                value={education}
                onChange={(event) => setEducation(event.target.value)}
                placeholder="Ví dụ: Đại học"
                className="cl-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="jd-skills" className="cl-label">
              Kỹ năng chính
            </label>
            <textarea
              id="jd-skills"
              rows={2}
              value={skillsInput}
              onChange={(event) => setSkillsInput(event.target.value)}
              placeholder="Ví dụ: Java, Spring Boot, PostgreSQL"
              className="cl-input resize-y"
            />
          </div>

          <div>
            <label htmlFor="jd-benefits" className="cl-label">
              Quyền lợi bổ sung
            </label>
            <textarea
              id="jd-benefits"
              rows={2}
              value={benefits}
              onChange={(event) => setBenefits(event.target.value)}
              placeholder="Ví dụ: bảo hiểm sức khỏe, 15 ngày phép, du lịch công ty"
              className="cl-input resize-y"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="jd-tone" className="cl-label">
                Giọng văn
              </label>
              <select
                id="jd-tone"
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="cl-input"
              >
                {TONES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="jd-language" className="cl-label">
                Ngôn ngữ
              </label>
              <select
                id="jd-language"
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
            disabled={!title.trim() || mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tạo bản nháp tin tuyển dụng
          </button>
        </div>

        <div className="space-y-4">
          {!result && (
            <div className="cl-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
                <Briefcase className="h-8 w-8" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">
                Bản nháp tin tuyển dụng sẽ hiển thị ở đây
              </p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Điền thông tin càng đầy đủ, tin tuyển dụng càng sát thực tế và ít
                cảnh báo chất lượng.
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="cl-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-ink">
                      {result.title}
                    </p>
                    <p className="text-xs text-muted">
                      Bản nháp do AI tạo — hãy kiểm tra trước khi đăng.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
                  >
                    <ClipboardCopy className="h-3.5 w-3.5" />
                    Sao chép
                  </button>
                </div>

                {result.qualityWarnings.length > 0 && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                      <AlertTriangle className="h-4 w-4" /> Cần bổ sung
                    </p>
                    <ul className="space-y-1 text-xs text-amber-800">
                      {result.qualityWarnings.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="cl-card space-y-4 p-5 sm:p-6">
                {result.sections.introduction && (
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {result.sections.introduction}
                  </p>
                )}
                {result.sections.description && (
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Mô tả công việc
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                      {result.sections.description}
                    </p>
                  </div>
                )}
                {[
                  ["Trách nhiệm chính", result.sections.responsibilities],
                  ["Yêu cầu", result.sections.requirements],
                  ["Kỹ năng bắt buộc", result.sections.requiredSkills],
                  ["Kỹ năng ưu tiên", result.sections.preferredSkills],
                  ["Quyền lợi", result.sections.benefits],
                ]
                  .filter(([, items]) => (items as string[]).length > 0)
                  .map(([label, items]) => (
                    <div key={String(label)}>
                      <p className="text-sm font-bold text-ink">{label}</p>
                      <ul className="mt-1 space-y-1 text-sm text-ink-soft">
                        {(items as string[]).map((item) => (
                          <li key={item} className="flex gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                {result.sections.workingTime && (
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Thời gian làm việc
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {result.sections.workingTime}
                    </p>
                  </div>
                )}
                {result.sections.applicationProcess && (
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Quy trình ứng tuyển
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">
                      {result.sections.applicationProcess}
                    </p>
                  </div>
                )}
              </div>

              <p className="text-center text-xs text-muted">
                Dùng bản nháp này để{" "}
                <Link
                  href="/recruiter/jobs/create"
                  className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
                >
                  đăng tin tuyển dụng <ArrowRight className="h-3 w-3" />
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AiJobDescriptionPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <JobDescriptionContent />
    </RoleGuard>
  );
}
