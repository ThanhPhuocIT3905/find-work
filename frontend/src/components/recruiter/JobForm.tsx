"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Job, JobStatus, JobType } from "@/types/job";
import { JOB_TYPE_LABELS, toDateInputValue } from "@/lib/format";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  X,
  Loader2,
  Save,
  Send,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

export interface JobFormPayload {
  title: string;
  description: string;
  requirements: string;
  benefits: string;
  experience: string;
  level: string;
  education: string;
  quantity: number | null;
  workMode: string;
  location: string;
  category: string;
  salaryMin: number | null;
  salaryMax: number | null;
  isNegotiable: boolean;
  currency: string;
  jobType: JobType;
  status: JobStatus;
  skills: string[];
  deadline: string | null;
}

interface JobFormProps {
  initialJob?: Job;
  submitting?: boolean;
  onSubmit: (payload: JobFormPayload) => void;
  cancelHref?: string;
}

type FieldErrors = Partial<
  Record<
    | "title"
    | "description"
    | "requirements"
    | "benefits"
    | "quantity"
    | "location"
    | "salary"
    | "deadline",
    string
  >
>;

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 10000;
const MAX_REQUIREMENTS = 5000;
const MAX_LOCATION = 200;

function splitSkills(input: string): string[] {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function JobForm({
  initialJob,
  submitting = false,
  onSubmit,
  cancelHref = "/recruiter/jobs",
}: JobFormProps) {
  const [title, setTitle] = useState(initialJob?.title ?? "");
  const [description, setDescription] = useState(initialJob?.description ?? "");
  const [requirements, setRequirements] = useState(
    initialJob?.requirements ?? "",
  );
  const [benefits, setBenefits] = useState(initialJob?.benefits ?? "");
  const [experience, setExperience] = useState(initialJob?.experience ?? "");
  const [level, setLevel] = useState(initialJob?.level ?? "");
  const [education, setEducation] = useState(initialJob?.education ?? "");
  const [quantity, setQuantity] = useState<number | "">(
    initialJob?.quantity ?? "",
  );
  const [workMode, setWorkMode] = useState(initialJob?.workMode ?? "");
  const [location, setLocation] = useState(initialJob?.location ?? "");
  const [category, setCategory] = useState(initialJob?.category ?? "");
  const [jobType, setJobType] = useState<JobType>(
    initialJob?.jobType ?? "FULL_TIME",
  );
  const [salaryMin, setSalaryMin] = useState<number | "">(
    initialJob?.salaryMin ?? "",
  );
  const [salaryMax, setSalaryMax] = useState<number | "">(
    initialJob?.salaryMax ?? "",
  );
  const [isNegotiable, setIsNegotiable] = useState(
    initialJob?.isNegotiable ?? false,
  );
  const [deadline, setDeadline] = useState(
    toDateInputValue(initialJob?.deadline),
  );
  const [skills, setSkills] = useState<string[]>(initialJob?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  const mergedSkills = useMemo(() => {
    const extra = splitSkills(skillInput).filter(
      (item) =>
        !skills.some((skill) => skill.toLowerCase() === item.toLowerCase()),
    );
    return [...skills, ...extra];
  }, [skills, skillInput]);

  const today = toDateInputValue(new Date().toISOString());

  const addSkill = (raw: string) => {
    const values = splitSkills(raw);
    if (values.length === 0) return;
    setSkills((current) => {
      const next = [...current];
      values.forEach((value) => {
        if (
          !next.some((skill) => skill.toLowerCase() === value.toLowerCase())
        ) {
          next.push(value);
        }
      });
      return next;
    });
    setSkillInput("");
  };

  const handleSkillKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    addSkill(skillInput);
  };

  const buildPayload = (status: JobStatus): JobFormPayload => {
    const min = !isNegotiable && salaryMin !== "" ? Number(salaryMin) : null;
    const max = !isNegotiable && salaryMax !== "" ? Number(salaryMax) : null;
    const endOfDay = deadline
      ? new Date(`${deadline}T23:59:59`).toISOString()
      : null;

    return {
      title: title.trim(),
      description: description.trim(),
      requirements: requirements.trim(),
      benefits: benefits.trim(),
      experience: experience.trim(),
      level: level.trim(),
      education: education.trim(),
      quantity: quantity === "" ? null : Number(quantity),
      workMode: workMode.trim(),
      location: location.trim(),
      category,
      salaryMin: min,
      salaryMax: max,
      isNegotiable,
      currency: "VND",
      jobType,
      status,
      skills: mergedSkills,
      deadline: endOfDay,
    };
  };

  const validate = (payload: JobFormPayload): FieldErrors => {
    const next: FieldErrors = {};
    if (!payload.title) next.title = "Vui lòng nhập tiêu đề công việc.";
    else if (payload.title.length > MAX_TITLE)
      next.title = `Tiêu đề tối đa ${MAX_TITLE} ký tự.`;

    if (!payload.description)
      next.description = "Vui lòng nhập mô tả công việc.";
    else if (payload.description.length > MAX_DESCRIPTION)
      next.description = `Mô tả tối đa ${MAX_DESCRIPTION} ký tự.`;

    if (payload.requirements.length > MAX_REQUIREMENTS)
      next.requirements = `Yêu cầu tối đa ${MAX_REQUIREMENTS} ký tự.`;

    if (payload.benefits.length > MAX_REQUIREMENTS)
      next.benefits = `Quyền lợi tối đa ${MAX_REQUIREMENTS} ký tự.`;

    if (payload.quantity !== null && payload.quantity <= 0)
      next.quantity = "Số lượng tuyển phải lớn hơn 0.";

    if (payload.location.length > MAX_LOCATION)
      next.location = `Địa điểm tối đa ${MAX_LOCATION} ký tự.`;

    if (!payload.isNegotiable) {
      if (payload.salaryMin !== null && payload.salaryMin < 0) {
        next.salary = "Mức lương không được âm.";
      } else if (payload.salaryMax !== null && payload.salaryMax < 0) {
        next.salary = "Mức lương không được âm.";
      } else if (
        payload.salaryMin !== null &&
        payload.salaryMax !== null &&
        payload.salaryMin > payload.salaryMax
      ) {
        next.salary = "Lương tối thiểu không được lớn hơn lương tối đa.";
      }
    }

    if (payload.deadline) {
      if (new Date(payload.deadline).getTime() <= Date.now()) {
        next.deadline = "Hạn nộp phải là một ngày trong tương lai.";
      }
    }

    return next;
  };

  const submit = (status: JobStatus) => {
    const payload = buildPayload(status);
    const nextErrors = validate(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(payload);
  };

  const inputClass = (invalid?: boolean) =>
    `w-full rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
      invalid ? "border-rose-400 bg-rose-50/40" : "border-line"
    }`;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(
          initialJob
            ? initialJob.status === "DRAFT"
              ? "DRAFT"
              : "ACTIVE"
            : "ACTIVE",
        );
      }}
      className="space-y-6"
    >
      <div className="space-y-5 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
        <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
          <Briefcase className="h-5 w-5 text-brand" />
          Thông tin cơ bản
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="job-title"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Tiêu đề công việc <span className="text-rose-500">*</span>
            </label>
            <input
              id="job-title"
              type="text"
              value={title}
              maxLength={MAX_TITLE}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title)
                  setErrors((c) => ({ ...c, title: undefined }));
              }}
              placeholder="Ví dụ: Senior Java Backend Engineer (Spring Boot / AWS)"
              aria-invalid={!!errors.title}
              className={inputClass(!!errors.title)}
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.title ? (
                <p className="text-xs font-medium text-rose-600">
                  {errors.title}
                </p>
              ) : (
                <span className="text-[11px] text-muted">
                  Tiêu đề rõ ràng giúp tin tiếp cận đúng ứng viên.
                </span>
              )}
              <span className="text-[11px] text-muted">
                {title.length}/{MAX_TITLE}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="job-type"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Hình thức làm việc <span className="text-rose-500">*</span>
            </label>
            <select
              id="job-type"
              value={jobType}
              onChange={(event) => setJobType(event.target.value as JobType)}
              className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none"
            >
              {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="job-location"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Địa điểm làm việc
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
              <input
                id="job-location"
                type="text"
                value={location}
                maxLength={MAX_LOCATION}
                onChange={(event) => {
                  setLocation(event.target.value);
                  if (errors.location)
                    setErrors((c) => ({ ...c, location: undefined }));
                }}
                placeholder="Ví dụ: Cầu Giấy, Hà Nội hoặc Remote"
                aria-invalid={!!errors.location}
                className={`${inputClass(!!errors.location)} pl-10`}
              />
            </div>
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.location}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-category"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Ngành nghề
            </label>
            <select
              id="job-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none"
            >
              <option value="">Chọn ngành nghề phù hợp</option>
              {JOB_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted">
              Giúp ứng viên tìm thấy tin của bạn khi lọc theo ngành nghề.
            </p>
          </div>

          <div>
            <label
              htmlFor="job-experience"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Kinh nghiệm
            </label>
            <input
              id="job-experience"
              type="text"
              value={experience}
              maxLength={50}
              onChange={(event) => setExperience(event.target.value)}
              placeholder="Ví dụ: 1-2 năm, Không yêu cầu"
              className={inputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="job-level"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Cấp bậc
            </label>
            <input
              id="job-level"
              type="text"
              value={level}
              maxLength={50}
              onChange={(event) => setLevel(event.target.value)}
              placeholder="Ví dụ: Nhân viên, Trưởng phòng"
              className={inputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="job-education"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Học vấn
            </label>
            <input
              id="job-education"
              type="text"
              value={education}
              maxLength={100}
              onChange={(event) => setEducation(event.target.value)}
              placeholder="Ví dụ: Cao Đẳng trở lên"
              className={inputClass()}
            />
          </div>

          <div>
            <label
              htmlFor="job-quantity"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Số lượng tuyển
            </label>
            <input
              id="job-quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => {
                setQuantity(
                  event.target.value === "" ? "" : Number(event.target.value),
                );
                if (errors.quantity)
                  setErrors((c) => ({ ...c, quantity: undefined }));
              }}
              placeholder="Ví dụ: 3"
              aria-invalid={!!errors.quantity}
              className={inputClass(!!errors.quantity)}
            />
            {errors.quantity && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.quantity}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-work-mode"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Hình thức làm việc
            </label>
            <input
              id="job-work-mode"
              type="text"
              value={workMode}
              maxLength={50}
              onChange={(event) => setWorkMode(event.target.value)}
              placeholder="Ví dụ: Làm việc tại văn phòng / Onsite, Remote, Hybrid"
              className={inputClass()}
            />
          </div>

          {/* Lương */}
          <div className="space-y-3 rounded-lg bg-sky p-4 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <DollarSign className="h-4 w-4 text-emerald-600" />
                Mức lương (VNĐ)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={isNegotiable}
                  onChange={(event) => {
                    setIsNegotiable(event.target.checked);
                    if (event.target.checked)
                      setErrors((c) => ({ ...c, salary: undefined }));
                  }}
                  className="h-4 w-4 rounded text-brand focus:ring-brand"
                />
                <span>Lương thỏa thuận</span>
              </label>
            </div>

            {!isNegotiable && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block text-xs text-muted">
                    Mức tối thiểu (Min)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100000}
                    value={salaryMin}
                    onChange={(event) => {
                      setSalaryMin(
                        event.target.value ? Number(event.target.value) : "",
                      );
                      if (errors.salary)
                        setErrors((c) => ({ ...c, salary: undefined }));
                    }}
                    placeholder="Ví dụ: 15000000"
                    aria-invalid={!!errors.salary}
                    className={inputClass(!!errors.salary)}
                  />
                </div>
                <div>
                  <span className="mb-1 block text-xs text-muted">
                    Mức tối đa (Max)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100000}
                    value={salaryMax}
                    onChange={(event) => {
                      setSalaryMax(
                        event.target.value ? Number(event.target.value) : "",
                      );
                      if (errors.salary)
                        setErrors((c) => ({ ...c, salary: undefined }));
                    }}
                    placeholder="Ví dụ: 30000000"
                    aria-invalid={!!errors.salary}
                    className={inputClass(!!errors.salary)}
                  />
                </div>
              </div>
            )}
            {errors.salary && (
              <p className="text-xs font-medium text-rose-600">
                {errors.salary}
              </p>
            )}
          </div>

          {/* Hạn nộp */}
          <div className="sm:col-span-2">
            <label
              htmlFor="job-deadline"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Hạn nộp hồ sơ
            </label>
            <div className="relative max-w-sm">
              <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
              <input
                id="job-deadline"
                type="date"
                min={today}
                value={deadline}
                onChange={(event) => {
                  setDeadline(event.target.value);
                  if (errors.deadline)
                    setErrors((c) => ({ ...c, deadline: undefined }));
                }}
                aria-invalid={!!errors.deadline}
                className={`${inputClass(!!errors.deadline)} pl-10`}
              />
            </div>
            {errors.deadline ? (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.deadline}
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-muted">
                Để trống nếu muốn tuyển liên tục. Hạn nộp có hiệu lực đến hết
                ngày đã chọn.
              </p>
            )}
          </div>

          {/* Kỹ năng */}
          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor="job-skills"
              className="block text-sm font-medium text-ink-soft"
            >
              Kỹ năng yêu cầu{" "}
              <span className="text-xs font-normal text-muted">
                (nhấn Enter hoặc dấu phẩy để thêm)
              </span>
            </label>
            <div className="relative">
              <Sparkles className="absolute left-3 top-3.5 h-4 w-4 text-amber-500" />
              <input
                id="job-skills"
                type="text"
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={handleSkillKeyDown}
                onBlur={() => addSkill(skillInput)}
                placeholder="Java, Spring Boot, PostgreSQL, Docker..."
                className={`${inputClass()} pl-10`}
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {mergedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sky px-3 py-1 text-xs font-medium text-brand"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() =>
                      setSkills((current) =>
                        current.filter((item) => item !== skill),
                      )
                    }
                    className="rounded-full p-0.5 transition hover:bg-line hover:text-rose-600"
                    aria-label={`Xóa kỹ năng ${skill}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {mergedSkills.length === 0 && (
                <p className="text-xs italic text-muted">
                  Chưa có kỹ năng nào được thêm.
                </p>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-description"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Mô tả công việc <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="job-description"
              rows={7}
              value={description}
              maxLength={MAX_DESCRIPTION}
              onChange={(event) => {
                setDescription(event.target.value);
                if (errors.description)
                  setErrors((c) => ({ ...c, description: undefined }));
              }}
              placeholder="Mô tả chi tiết các đầu việc, trách nhiệm công việc hàng ngày..."
              aria-invalid={!!errors.description}
              className={`${inputClass(!!errors.description)} resize-y`}
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.description ? (
                <p className="text-xs font-medium text-rose-600">
                  {errors.description}
                </p>
              ) : (
                <span className="text-[11px] text-muted">
                  Nêu rõ trách nhiệm, quyền lợi và môi trường làm việc.
                </span>
              )}
              <span className="text-[11px] text-muted">
                {description.length}/{MAX_DESCRIPTION}
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="job-requirements"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Yêu cầu ứng viên
            </label>
            <textarea
              id="job-requirements"
              rows={5}
              value={requirements}
              maxLength={MAX_REQUIREMENTS}
              onChange={(event) => {
                setRequirements(event.target.value);
                if (errors.requirements)
                  setErrors((c) => ({ ...c, requirements: undefined }));
              }}
              placeholder="Yêu cầu về số năm kinh nghiệm, học vấn, kỹ năng mềm..."
              aria-invalid={!!errors.requirements}
              className={`${inputClass(!!errors.requirements)} resize-y`}
            />
            {errors.requirements && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.requirements}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="job-benefits"
              className="mb-1 block text-sm font-medium text-ink-soft"
            >
              Quyền lợi ứng viên
            </label>
            <textarea
              id="job-benefits"
              rows={5}
              value={benefits}
              maxLength={MAX_REQUIREMENTS}
              onChange={(event) => {
                setBenefits(event.target.value);
                if (errors.benefits)
                  setErrors((c) => ({ ...c, benefits: undefined }));
              }}
              placeholder="Lương thưởng, bảo hiểm, nghỉ phép, đào tạo, du lịch, phúc lợi khác..."
              aria-invalid={!!errors.benefits}
              className={`${inputClass(!!errors.benefits)} resize-y`}
            />
            {errors.benefits && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.benefits}
              </p>
            )}
          </div>
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Vui lòng kiểm tra lại các trường được đánh dấu trước khi lưu tin.
        </div>
      )}

      <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
        <Link
          href={cancelHref}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-sky"
        >
          Hủy bỏ
        </Link>
        <button
          type="button"
          onClick={() => submit("DRAFT")}
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-sky disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Lưu nháp
        </button>
        <button
          type="button"
          onClick={() => submit("ACTIVE")}
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {!initialJob || initialJob.status === "DRAFT"
            ? "Đăng tin ngay"
            : "Cập nhật tin"}
        </button>
      </div>
    </form>
  );
}
