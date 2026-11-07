"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  CV_ACCENT_COLORS,
  CV_CATEGORIES,
  CV_FONTS,
  cvCompletion,
  downloadCvPdf,
  formatCvDateTime,
  mergeSkills,
  splitSkillInput,
  toCvRequest,
} from "@/lib/cv";
import type {
  Cv,
  CvDraft,
  CvEducationItem,
  CvExperienceItem,
  CvPersonalInfo,
  CvProjectItem,
  CvTemplate,
  CvVersion,
} from "@/types/cv";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CvPreview } from "@/components/cv/CvPreview";
import { CvAiPanel } from "@/components/cv/CvAiPanel";
import { TextArea, TextInput, SelectInput } from "@/components/cv/form-controls";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  FolderGit2,
  GraduationCap,
  Layers,
  Loader2,
  Palette,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
  User,
  Wand2,
  AlertTriangle,
  History,
  ShieldCheck,
  FileSearch,
  Mail,
} from "lucide-react";

const STEPS = [
  { id: "target", label: "Mục tiêu", icon: Target },
  { id: "personal", label: "Thông tin cá nhân", icon: User },
  { id: "experience", label: "Kinh nghiệm", icon: Briefcase },
  { id: "education", label: "Học vấn", icon: GraduationCap },
  { id: "projects", label: "Dự án", icon: FolderGit2 },
  { id: "skills", label: "Kỹ năng", icon: Sparkles },
  { id: "template", label: "Mẫu CV", icon: Palette },
  { id: "finish", label: "Hoàn tất", icon: Download },
] as const;

type StepId = (typeof STEPS)[number]["id"];
type MobileTab = "form" | "preview" | "ai";

const STEP_HINTS: Record<StepId, string> = {
  target: "Đặt tên và chọn vị trí bạn muốn ứng tuyển.",
  personal: "Thông tin liên hệ và giới thiệu ngắn gọn.",
  experience: "Liệt kê kinh nghiệm gần nhất trước.",
  education: "Trường, bằng cấp và chuyên ngành.",
  projects: "Dự án chứng minh năng lực của bạn.",
  skills: "Kỹ năng chuyên môn và kỹ năng mềm.",
  template: "Chọn mẫu, màu và font cho CV.",
  finish: "Kiểm tra, lưu và xuất PDF.",
};

interface CvBuilderProps {
  initialDraft: CvDraft;
  cvId?: string;
}

export function CvBuilder({ initialDraft, cvId }: CvBuilderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<CvDraft>(initialDraft);
  const [id, setId] = useState<string | undefined>(cvId);
  const [step, setStep] = useState<StepId>("target");
  const [mobileTab, setMobileTab] = useState<MobileTab>("form");
  const [overflow, setOverflow] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState("");
  const [skillCategory, setSkillCategory] = useState<"technical" | "soft">(
    "technical",
  );

  const completion = cvCompletion(draft);

  const stepDone: Record<StepId, boolean> = {
    target: Boolean(draft.name.trim() && draft.targetPosition.trim()),
    personal: Boolean(
      draft.personalInfo.fullName.trim() &&
        (draft.personalInfo.email.trim() || draft.personalInfo.phone.trim()),
    ),
    experience: draft.experiences.some(
      (item) => item.position.trim() || item.company.trim(),
    ),
    education: draft.educations.some((item) => item.school.trim()),
    projects: draft.projects.some((item) => item.name.trim()),
    skills: draft.skills.some((item) => item.name.trim()),
    template: Boolean(draft.templateCode),
    finish: Boolean(id),
  };

  const templatesQuery = useQuery<CvTemplate[]>({
    queryKey: ["cv-templates"],
    queryFn: async () => {
      const res = await api.get<CvTemplate[]>("/cv/templates");
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const versionsQuery = useQuery<CvVersion[]>({
    queryKey: ["cv-versions", id],
    queryFn: async () => {
      const res = await api.get<CvVersion[]>(`/cv/${id}/versions`);
      return res.data;
    },
    enabled: Boolean(id),
    retry: false,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = toCvRequest(draft);
      if (id) {
        const res = await api.put<Cv>(`/cv/${id}`, payload);
        return res.data;
      }
      const res = await api.post<Cv>("/cv", payload);
      return res.data;
    },
    onSuccess: (data) => {
      setSavedAt(new Date().toISOString());
      if (!id) {
        setId(data.id);
        router.replace(`/cv/${data.id}/edit`);
      }
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      queryClient.invalidateQueries({ queryKey: ["cv", data.id] });
      queryClient.invalidateQueries({ queryKey: ["cv-versions", data.id] });
      toast.success("Đã lưu CV thành công.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể lưu CV. Vui lòng kiểm tra lại thông tin.",
        ),
      );
    },
  });

  const [exporting, setExporting] = useState(false);

  const validate = (): boolean => {
    if (!draft.name.trim()) {
      toast.error("Vui lòng đặt tên cho CV.");
      setStep("target");
      return false;
    }
    const email = draft.personalInfo.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Email liên hệ không hợp lệ.");
      setStep("personal");
      return false;
    }
    if (!draft.personalInfo.fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên trong phần thông tin cá nhân.");
      setStep("personal");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    saveMutation.mutate();
  };

  const handleExport = async () => {
    if (!validate()) return;
    setExporting(true);
    try {
      let targetId = id;
      if (!targetId) {
        const created = await saveMutation.mutateAsync();
        targetId = created.id;
      }
      await downloadCvPdf(targetId, draft.name);
      toast.success("Đã xuất CV ra PDF.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể xuất PDF. Vui lòng thử lại."),
      );
    } finally {
      setExporting(false);
    }
  };

  const updateDraft = <K extends keyof CvDraft>(key: K, value: CvDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const updatePersonal = <K extends keyof CvPersonalInfo>(
    key: K,
    value: CvPersonalInfo[K],
  ) => {
    setDraft((current) => ({
      ...current,
      personalInfo: { ...current.personalInfo, [key]: value },
    }));
  };

  const addExperience = () => {
    setDraft((current) => ({
      ...current,
      experiences: [
        ...current.experiences,
        {
          company: "",
          position: "",
          startDate: "",
          endDate: "",
          current: false,
          description: "",
        },
      ],
    }));
  };

  const patchExperience = (
    index: number,
    patch: Partial<CvExperienceItem>,
  ) => {
    setDraft((current) => ({
      ...current,
      experiences: current.experiences.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const removeExperience = (index: number) => {
    setDraft((current) => ({
      ...current,
      experiences: current.experiences.filter(
        (_item, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const addEducation = () => {
    setDraft((current) => ({
      ...current,
      educations: [
        ...current.educations,
        {
          school: "",
          degree: "",
          major: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
  };

  const patchEducation = (index: number, patch: Partial<CvEducationItem>) => {
    setDraft((current) => ({
      ...current,
      educations: current.educations.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const removeEducation = (index: number) => {
    setDraft((current) => ({
      ...current,
      educations: current.educations.filter(
        (_item, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const addProject = () => {
    setDraft((current) => ({
      ...current,
      projects: [
        ...current.projects,
        {
          name: "",
          role: "",
          startDate: "",
          endDate: "",
          description: "",
          technologies: "",
          link: "",
        },
      ],
    }));
  };

  const patchProject = (index: number, patch: Partial<CvProjectItem>) => {
    setDraft((current) => ({
      ...current,
      projects: current.projects.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const removeProject = (index: number) => {
    setDraft((current) => ({
      ...current,
      projects: current.projects.filter(
        (_item, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const addSkills = (
    names: string[],
    category: "technical" | "soft" = skillCategory,
  ) => {
    if (names.length === 0) return;
    setDraft((current) => ({
      ...current,
      skills: mergeSkills(current.skills, names, category),
    }));
  };

  const removeSkill = (index: number) => {
    setDraft((current) => ({
      ...current,
      skills: current.skills.filter(
        (_item, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const applySummary = (text: string) => updatePersonal("summary", text);

  const applyExperience = (text: string) => {
    setDraft((current) => {
      if (current.experiences.length === 0) {
        return {
          ...current,
          experiences: [
            {
              company: "",
              position: current.targetPosition || "",
              startDate: "",
              endDate: "",
              current: false,
              description: text,
            },
          ],
        };
      }
      return {
        ...current,
        experiences: current.experiences.map((item, index) =>
          index === 0 ? { ...item, description: text } : item,
        ),
      };
    });
  };

  const applyProject = (text: string) => {
    setDraft((current) => {
      if (current.projects.length === 0) {
        return {
          ...current,
          projects: [
            {
              name: "",
              role: "",
              startDate: "",
              endDate: "",
              description: text,
              technologies: "",
              link: "",
            },
          ],
        };
      }
      return {
        ...current,
        projects: current.projects.map((item, index) =>
          index === 0 ? { ...item, description: text } : item,
        ),
      };
    });
  };

  const applySkills = (names: string[]) => addSkills(names);

  const activeIndex = STEPS.findIndex((item) => item.id === step);

  const goNext = () => {
    const next = STEPS[Math.min(activeIndex + 1, STEPS.length - 1)];
    setStep(next.id);
    setMobileTab("form");
  };

  const goPrev = () => {
    const previous = STEPS[Math.max(activeIndex - 1, 0)];
    setStep(previous.id);
    setMobileTab("form");
  };

  const renderStep = () => {
    switch (step) {
      case "target":
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-brand/15 bg-sky p-4 text-xs leading-relaxed text-ink-soft">
              <p className="flex items-center gap-1.5 font-bold text-brand-strong">
                <Target className="h-4 w-4" /> Bắt đầu từ mục tiêu nghề nghiệp
              </p>
              <p className="mt-1">
                Chọn ngành nghề và vị trí bạn muốn ứng tuyển. Bạn có thể tạo
                nhiều CV khác nhau cho từng vị trí.
              </p>
            </div>

            <TextInput
              id="cv-name"
              label="Tên CV"
              required
              value={draft.name}
              onChange={(value) => updateDraft("name", value)}
              placeholder="Ví dụ: CV Frontend Developer 2026"
              maxLength={150}
              hint="Đặt tên dễ nhớ để chọn khi ứng tuyển."
            />

            <SelectInput
              id="target-category"
              label="Ngành nghề"
              value={draft.targetCategory}
              onChange={(value) => updateDraft("targetCategory", value)}
              options={CV_CATEGORIES.map((item) => ({
                value: item,
                label: item,
              }))}
              placeholder="Chọn ngành nghề"
            />

            <TextInput
              id="target-position"
              label="Vị trí muốn ứng tuyển"
              value={draft.targetPosition}
              onChange={(value) => updateDraft("targetPosition", value)}
              placeholder="Ví dụ: Frontend Developer, Marketing Executive..."
              maxLength={150}
            />

            <SelectInput
              id="cv-language"
              label="Ngôn ngữ CV"
              value={draft.language}
              onChange={(value) => updateDraft("language", value)}
              options={[
                { value: "vi", label: "Tiếng Việt" },
                { value: "en", label: "English" },
              ]}
            />
          </div>
        );

      case "personal":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextInput
                id="full-name"
                label="Họ và tên"
                required
                value={draft.personalInfo.fullName}
                onChange={(value) => updatePersonal("fullName", value)}
                placeholder="Nguyễn Văn A"
                maxLength={150}
              />
              <TextInput
                id="email"
                label="Email"
                type="email"
                value={draft.personalInfo.email}
                onChange={(value) => updatePersonal("email", value)}
                placeholder="ban@example.com"
                maxLength={150}
              />
              <TextInput
                id="phone"
                label="Số điện thoại"
                type="tel"
                value={draft.personalInfo.phone}
                onChange={(value) => updatePersonal("phone", value)}
                placeholder="0912 345 678"
                maxLength={30}
              />
              <TextInput
                id="address"
                label="Địa chỉ"
                value={draft.personalInfo.address}
                onChange={(value) => updatePersonal("address", value)}
                placeholder="Hà Nội"
                maxLength={500}
              />
              <TextInput
                id="desired-position"
                label="Vị trí mong muốn"
                value={draft.personalInfo.desiredPosition}
                onChange={(value) => updatePersonal("desiredPosition", value)}
                placeholder="Frontend Developer"
                maxLength={150}
              />
              <TextInput
                id="linkedin"
                label="LinkedIn"
                value={draft.personalInfo.linkedin}
                onChange={(value) => updatePersonal("linkedin", value)}
                placeholder="linkedin.com/in/ban"
                maxLength={255}
              />
              <TextInput
                id="website"
                label="Website / Portfolio"
                value={draft.personalInfo.website}
                onChange={(value) => updatePersonal("website", value)}
                placeholder="https://portfolio-cua-ban.com"
                maxLength={255}
              />
              <TextInput
                id="avatar-url"
                label="Ảnh đại diện (URL)"
                value={draft.personalInfo.avatarUrl}
                onChange={(value) => updatePersonal("avatarUrl", value)}
                placeholder="https://.../avatar.jpg"
                maxLength={500}
              />
            </div>

            <TextArea
              id="summary"
              label="Giới thiệu bản thân"
              value={draft.personalInfo.summary}
              onChange={(value) => updatePersonal("summary", value)}
              placeholder="Mô tả ngắn gọn kinh nghiệm, thế mạnh và định hướng nghề nghiệp..."
              rows={5}
              maxLength={3000}
              hint="Bạn có thể tự viết hoặc nhờ AI ở cột bên phải."
            />
          </div>
        );

      case "experience":
        return (
          <div className="space-y-3">
            {draft.experiences.length === 0 && (
              <EmptyBlock
                icon={Briefcase}
                title="Chưa có kinh nghiệm làm việc"
                description="Thêm kinh nghiệm gần nhất trước. Nếu bạn mới ra trường, hãy tập trung vào dự án và học vấn."
              />
            )}

            {draft.experiences.map((item, index) => (
              <div
                key={item.id ?? index}
                className="rounded-xl border border-line bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold text-ink">
                    Kinh nghiệm {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Xóa kinh nghiệm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <TextInput
                    id={`exp-position-${index}`}
                    label="Chức danh"
                    value={item.position}
                    onChange={(value) =>
                      patchExperience(index, { position: value })
                    }
                    placeholder="Frontend Developer"
                    maxLength={150}
                  />
                  <TextInput
                    id={`exp-company-${index}`}
                    label="Công ty"
                    value={item.company}
                    onChange={(value) =>
                      patchExperience(index, { company: value })
                    }
                    placeholder="Công ty ABC"
                    maxLength={150}
                  />
                  <TextInput
                    id={`exp-start-${index}`}
                    label="Bắt đầu"
                    value={item.startDate}
                    onChange={(value) =>
                      patchExperience(index, { startDate: value })
                    }
                    placeholder="01/2022"
                    maxLength={30}
                  />
                  <TextInput
                    id={`exp-end-${index}`}
                    label="Kết thúc"
                    value={item.endDate}
                    onChange={(value) =>
                      patchExperience(index, { endDate: value })
                    }
                    placeholder="12/2024"
                    maxLength={30}
                  />
                </div>
                <label className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
                  <input
                    type="checkbox"
                    checked={item.current}
                    onChange={(event) =>
                      patchExperience(index, { current: event.target.checked })
                    }
                    className="h-4 w-4 rounded border-line text-brand"
                  />
                  Đang làm việc tại đây
                </label>
                <div className="mt-3">
                  <TextArea
                    id={`exp-desc-${index}`}
                    label="Mô tả công việc"
                    value={item.description}
                    onChange={(value) =>
                      patchExperience(index, { description: value })
                    }
                    placeholder="- Phát triển giao diện web bằng React/Next.js&#10;- Tối ưu tốc độ tải trang 40%..."
                    rows={4}
                    maxLength={4000}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addExperience}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand/40 px-3 py-2.5 text-xs font-semibold text-brand transition hover:border-brand hover:bg-sky"
            >
              <Plus className="h-4 w-4" /> Thêm kinh nghiệm
            </button>
          </div>
        );

      case "education":
        return (
          <div className="space-y-3">
            {draft.educations.length === 0 && (
              <EmptyBlock
                icon={GraduationCap}
                title="Chưa có học vấn"
                description="Thêm trường, bằng cấp và chuyên ngành của bạn."
              />
            )}

            {draft.educations.map((item, index) => (
              <div
                key={item.id ?? index}
                className="rounded-xl border border-line bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold text-ink">
                    Học vấn {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Xóa học vấn"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <TextInput
                    id={`edu-school-${index}`}
                    label="Trường"
                    value={item.school}
                    onChange={(value) =>
                      patchEducation(index, { school: value })
                    }
                    placeholder="Đại học Bách khoa Hà Nội"
                    maxLength={200}
                  />
                  <TextInput
                    id={`edu-degree-${index}`}
                    label="Bằng cấp"
                    value={item.degree}
                    onChange={(value) =>
                      patchEducation(index, { degree: value })
                    }
                    placeholder="Cử nhân"
                    maxLength={150}
                  />
                  <TextInput
                    id={`edu-major-${index}`}
                    label="Chuyên ngành"
                    value={item.major}
                    onChange={(value) =>
                      patchEducation(index, { major: value })
                    }
                    placeholder="Công nghệ thông tin"
                    maxLength={150}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <TextInput
                      id={`edu-start-${index}`}
                      label="Bắt đầu"
                      value={item.startDate}
                      onChange={(value) =>
                        patchEducation(index, { startDate: value })
                      }
                      placeholder="2018"
                      maxLength={30}
                    />
                    <TextInput
                      id={`edu-end-${index}`}
                      label="Kết thúc"
                      value={item.endDate}
                      onChange={(value) =>
                        patchEducation(index, { endDate: value })
                      }
                      placeholder="2022"
                      maxLength={30}
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <TextArea
                    id={`edu-desc-${index}`}
                    label="Thành tích / mô tả"
                    value={item.description}
                    onChange={(value) =>
                      patchEducation(index, { description: value })
                    }
                    placeholder="GPA 3.6/4.0, học bổng..."
                    rows={3}
                    maxLength={2000}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addEducation}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand/40 px-3 py-2.5 text-xs font-semibold text-brand transition hover:border-brand hover:bg-sky"
            >
              <Plus className="h-4 w-4" /> Thêm học vấn
            </button>
          </div>
        );

      case "projects":
        return (
          <div className="space-y-3">
            {draft.projects.length === 0 && (
              <EmptyBlock
                icon={FolderGit2}
                title="Chưa có dự án"
                description="Dự án là điểm mạnh lớn với ứng viên IT, thiết kế và marketing."
              />
            )}

            {draft.projects.map((item, index) => (
              <div
                key={item.id ?? index}
                className="rounded-xl border border-line bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold text-ink">
                    Dự án {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeProject(index)}
                    className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Xóa dự án"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <TextInput
                    id={`proj-name-${index}`}
                    label="Tên dự án"
                    value={item.name}
                    onChange={(value) => patchProject(index, { name: value })}
                    placeholder="Website bán hàng"
                    maxLength={200}
                  />
                  <TextInput
                    id={`proj-role-${index}`}
                    label="Vai trò"
                    value={item.role}
                    onChange={(value) => patchProject(index, { role: value })}
                    placeholder="Frontend Developer"
                    maxLength={150}
                  />
                  <TextInput
                    id={`proj-start-${index}`}
                    label="Bắt đầu"
                    value={item.startDate}
                    onChange={(value) =>
                      patchProject(index, { startDate: value })
                    }
                    placeholder="01/2024"
                    maxLength={30}
                  />
                  <TextInput
                    id={`proj-end-${index}`}
                    label="Kết thúc"
                    value={item.endDate}
                    onChange={(value) =>
                      patchProject(index, { endDate: value })
                    }
                    placeholder="06/2024"
                    maxLength={30}
                  />
                  <TextInput
                    id={`proj-tech-${index}`}
                    label="Công nghệ sử dụng"
                    value={item.technologies}
                    onChange={(value) =>
                      patchProject(index, { technologies: value })
                    }
                    placeholder="React, Next.js, Tailwind"
                    maxLength={500}
                  />
                  <TextInput
                    id={`proj-link-${index}`}
                    label="Liên kết"
                    value={item.link}
                    onChange={(value) => patchProject(index, { link: value })}
                    placeholder="https://github.com/..."
                    maxLength={500}
                  />
                </div>
                <div className="mt-3">
                  <TextArea
                    id={`proj-desc-${index}`}
                    label="Mô tả dự án"
                    value={item.description}
                    onChange={(value) =>
                      patchProject(index, { description: value })
                    }
                    placeholder="- Xây dựng giao diện...&#10;- Kết quả đạt được..."
                    rows={4}
                    maxLength={4000}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addProject}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand/40 px-3 py-2.5 text-xs font-semibold text-brand transition hover:border-brand hover:bg-sky"
            >
              <Plus className="h-4 w-4" /> Thêm dự án
            </button>
          </div>
        );

      case "skills":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
              <TextInput
                id="skill-input"
                label="Thêm kỹ năng"
                value={skillInput}
                onChange={setSkillInput}
                placeholder="Nhập kỹ năng rồi nhấn Enter hoặc dấu phẩy"
                hint="Ví dụ: React, Java, Giao tiếp, Làm việc nhóm..."
              />
              <SelectInput
                id="skill-category"
                label="Nhóm kỹ năng"
                value={skillCategory}
                onChange={(value) =>
                  setSkillCategory(value === "soft" ? "soft" : "technical")
                }
                options={[
                  { value: "technical", label: "Chuyên môn" },
                  { value: "soft", label: "Kỹ năng mềm" },
                ]}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  addSkills(splitSkillInput(skillInput));
                  setSkillInput("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm kỹ năng
              </button>
            </div>

            {(["technical", "soft"] as const).map((category) => {
              const skills = draft.skills
                .map((item, index) => ({ item, index }))
                .filter(({ item }) => item.category === category);
              return (
                <div key={category}>
                  <p className="mb-2 text-xs font-bold text-ink">
                    {category === "technical" ? "Kỹ năng chuyên môn" : "Kỹ năng mềm"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.length === 0 && (
                      <p className="text-[11px] italic text-muted">
                        Chưa có kỹ năng nào.
                      </p>
                    )}
                    {skills.map(({ item, index }) => (
                      <span
                        key={`${item.name}-${index}`}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-sky px-2.5 py-1 text-xs font-medium text-brand"
                      >
                        {item.name}
                        <button
                          type="button"
                          onClick={() => removeSkill(index)}
                          className="rounded-full p-0.5 transition hover:bg-white hover:text-rose-600"
                          aria-label={`Xóa kỹ năng ${item.name}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl border border-brand/15 bg-sky p-4 text-xs text-ink-soft">
              <p className="flex items-center gap-1.5 font-bold text-brand-strong">
                <Wand2 className="h-4 w-4" /> Gợi ý từ AI
              </p>
              <p className="mt-1">
                Mở tab Trợ lý AI, chọn “Kỹ năng” và bấm Tạo nội dung để AI gợi
                ý kỹ năng phù hợp với vị trí ứng tuyển.
              </p>
            </div>
          </div>
        );

      case "template":
        return (
          <div className="space-y-4">
            <div>
              <p className="cl-label">Chọn mẫu CV</p>
              <div className="grid grid-cols-2 gap-2">
                {(templatesQuery.data ?? []).map((template) => (
                  <button
                    key={template.code}
                    type="button"
                    onClick={() => {
                      updateDraft("templateCode", template.code);
                      if (!draft.accentColor) {
                        updateDraft("accentColor", template.accentColor);
                      }
                    }}
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition",
                      draft.templateCode === template.code
                        ? "border-brand bg-sky ring-1 ring-brand/20"
                        : "border-line bg-white hover:border-brand/50 hover:shadow-sm",
                    )}
                  >
                    <TemplateThumb
                      code={template.code}
                      accent={template.accentColor}
                    />
                    <p className="mt-1.5 text-xs font-bold text-ink">
                      {template.name}
                    </p>
                    <p className="text-[10px] leading-snug text-muted">
                      {template.description}
                    </p>
                  </button>
                ))}
                {templatesQuery.isLoading && (
                  <p className="col-span-2 text-xs text-muted">
                    Đang tải mẫu CV...
                  </p>
                )}
              </div>
            </div>

            <div>
              <p className="cl-label">Màu chủ đạo</p>
              <div className="flex flex-wrap gap-2">
                {CV_ACCENT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => updateDraft("accentColor", color)}
                    aria-label={`Chọn màu ${color}`}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition",
                      draft.accentColor === color
                        ? "border-ink"
                        : "border-white ring-1 ring-line",
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <SelectInput
              id="cv-font"
              label="Font chữ"
              value={draft.fontFamily}
              onChange={(value) => updateDraft("fontFamily", value)}
              options={CV_FONTS.map((font) => ({ value: font, label: font }))}
              hint="Bản PDF sử dụng font Noto Sans để hiển thị tiếng Việt chuẩn."
            />
          </div>
        );

      case "finish":
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-ink">
                  Mức độ hoàn thiện CV
                </p>
                <span className="text-sm font-bold text-brand">
                  {completion.percent}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {completion.checks.map((check) => (
                  <li
                    key={check.label}
                    className="flex items-center gap-2 text-xs"
                  >
                    {check.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <span className="h-4 w-4 shrink-0 rounded-full border-2 border-line" />
                    )}
                    <span
                      className={
                        check.done ? "text-muted line-through" : "text-ink-soft"
                      }
                    >
                      {check.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Lưu CV
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || saveMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand bg-white px-4 py-3 text-sm font-semibold text-brand transition hover:bg-sky disabled:opacity-60"
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Xuất PDF
              </button>
            </div>

            {savedAt && (
              <p className="text-[11px] text-muted">
                Đã lưu lúc {formatCvDateTime(savedAt)}.
              </p>
            )}

            <div className="rounded-xl border border-line bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <History className="h-4 w-4 text-muted" /> Phiên bản đã lưu
              </p>
              {!id && (
                <p className="mt-1 text-[11px] text-muted">
                  Lưu CV lần đầu để bắt đầu tạo phiên bản.
                </p>
              )}
              {id && versionsQuery.data?.length === 0 && (
                <p className="mt-1 text-[11px] text-muted">
                  Chưa có phiên bản nào. Mỗi lần cập nhật, hệ thống tự lưu một
                  bản trước khi thay đổi.
                </p>
              )}
              <ul className="mt-2 space-y-1">
                {(versionsQuery.data ?? []).slice(0, 5).map((version) => (
                  <li
                    key={version.id}
                    className="flex items-center justify-between text-[11px] text-ink-soft"
                  >
                    <span>{version.name}</span>
                    <span className="text-muted">
                      {formatCvDateTime(version.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs font-bold text-ink">Bước tiếp theo</p>
              <div className="mt-2 space-y-1.5">
                <ToolLink
                  href="/tools/cv-matching"
                  icon={FileSearch}
                  label="So khớp CV với việc làm"
                />
                <ToolLink
                  href="/tools/ats-check"
                  icon={ShieldCheck}
                  label="Kiểm tra CV chuẩn ATS"
                />
                <ToolLink
                  href="/tools/cover-letter"
                  icon={Mail}
                  label="AI viết thư xin việc"
                />
                <ToolLink
                  href="/jobs"
                  icon={Briefcase}
                  label="Tìm việc và ứng tuyển bằng CV này"
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-4 sm:px-6">
      {/* Thanh công cụ */}
      <div className="sticky top-[58px] z-30 -mx-4 border-b border-line bg-white/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/cv"
            aria-label="Về danh sách CV"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">CV của tôi</span>
          </Link>
          <div className="hidden h-8 w-px bg-line sm:block" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <input
                value={draft.name}
                onChange={(event) => updateDraft("name", event.target.value)}
                maxLength={150}
                aria-label="Tên CV"
                className="w-full min-w-0 truncate rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-base font-bold text-ink outline-none transition hover:border-line focus:border-brand focus:bg-white"
              />
              <span
                className={cn(
                  "hidden shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-flex",
                  id
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    id ? "bg-emerald-500" : "bg-amber-500",
                  )}
                />
                {id ? "Đã lưu" : "Chưa lưu"}
              </span>
            </div>
            <p className="truncate px-1.5 text-[11px] text-muted">
              {draft.targetPosition || "Chưa chọn vị trí ứng tuyển"}
              {savedAt ? ` · Lưu lúc ${formatCvDateTime(savedAt)}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60 sm:px-4"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Lưu CV</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || saveMutation.isPending}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-brand bg-white px-3 py-2 text-xs font-semibold text-brand transition hover:bg-sky disabled:opacity-60 sm:px-4"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Xuất PDF</span>
          </button>
        </div>
      </div>

      {/* Tab mobile */}
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)] xl:hidden">
        {(
          [
            { id: "form", label: "Nội dung", icon: Layers },
            { id: "preview", label: "Xem trước", icon: Eye },
            { id: "ai", label: "Trợ lý AI", icon: Sparkles },
          ] as { id: MobileTab; label: string; icon: typeof Layers }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition",
              mobileTab === tab.id
                ? "bg-brand text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)]"
                : "text-ink-soft hover:bg-sky",
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[300px_minmax(0,1fr)_320px]">
        {/* Cột trái: các bước + form */}
        <div
          className={cn(
            "min-w-0 space-y-4",
            mobileTab !== "form" && "hidden xl:block",
          )}
        >
          <div className="cl-card overflow-hidden">
            <div className="border-b border-line bg-canvas/60 px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Tiến độ CV
                </p>
                <span className="text-xs font-bold text-brand">
                  {completion.percent}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
            </div>

            <div className="flex gap-1 overflow-x-auto p-2 xl:hidden">
              {STEPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                    step === item.id
                      ? "bg-brand text-white"
                      : "bg-white text-ink-soft hover:bg-sky",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              ))}
            </div>

            <nav className="hidden p-2 xl:block">
              {STEPS.map((item, index) => {
                const done = stepDone[item.id];
                const active = step === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStep(item.id)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition",
                      active
                        ? "bg-sky text-brand-strong"
                        : "text-ink-soft hover:bg-slate-50",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                        active
                          ? "bg-brand text-white"
                          : done
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-slate-500",
                      )}
                    >
                      {done && !active ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <item.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-brand" : "text-slate-400",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="cl-card overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              {(() => {
                const current = STEPS.find((item) => item.id === step);
                const Icon = current?.icon ?? Target;
                return (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
                    <Icon className="h-4 w-4" />
                  </span>
                );
              })()}
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-ink">
                  {STEPS.find((item) => item.id === step)?.label}
                </h2>
                <p className="truncate text-[11px] text-muted">
                  {STEP_HINTS[step]}
                </p>
              </div>
            </div>

            <div className="p-4">{renderStep()}</div>

            <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/40 px-4 py-3">
              <button
                type="button"
                onClick={goPrev}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Trước
              </button>
              <span className="text-[11px] font-medium text-muted">
                {activeIndex + 1}/{STEPS.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={activeIndex === STEPS.length - 1}
                className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-40"
              >
                Tiếp <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Cột giữa: xem trước */}
        <div
          className={cn(
            "min-w-0",
            mobileTab !== "preview" && "hidden xl:block",
          )}
        >
          <div className="xl:sticky xl:top-[140px]">
            <div className="cl-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-brand" />
                  <p className="text-sm font-bold text-ink">
                    Xem trước trực tiếp
                  </p>
                  <span className="rounded-full bg-sky px-2 py-0.5 text-[10px] font-bold text-brand-strong">
                    A4
                  </span>
                </div>
                <span className="max-w-[45%] truncate rounded-full border border-line bg-white px-2.5 py-0.5 text-[10px] font-semibold text-ink-soft">
                  {templatesQuery.data?.find(
                    (item) => item.code === draft.templateCode,
                  )?.name ?? draft.templateCode}
                </span>
              </div>
              <div className="bg-canvas p-3 sm:p-5">
                <CvPreview
                  draft={draft}
                  onOverflowChange={setOverflow}
                  className="max-w-[640px] shadow-[0_10px_40px_rgba(15,23,42,0.10)]"
                />
                {overflow && (
                  <p className="mx-auto mt-3 flex max-w-[640px] items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Nội dung có thể vượt quá một trang A4. Hãy rút gọn mô tả hoặc
                    bớt mục để CV gọn hơn.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải: AI */}
        <div
          className={cn(
            "min-w-0",
            mobileTab !== "ai" && "hidden xl:block",
          )}
        >
          <div className="xl:sticky xl:top-[140px]">
            <CvAiPanel
              draft={draft}
              cvId={id}
              onApplySummary={applySummary}
              onApplyExperience={applyExperience}
              onApplyProject={applyProject}
              onApplySkills={applySkills}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyBlock({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Briefcase;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-canvas px-4 py-8 text-center">
      <Icon className="mx-auto h-9 w-9 text-brand/60" />
      <p className="mt-2 text-sm font-bold text-ink">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
    </div>
  );
}

function ToolLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Briefcase;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:text-brand"
    >
      <Icon className="h-3.5 w-3.5 text-brand" />
      {label}
      <ArrowRight className="ml-auto h-3.5 w-3.5" />
    </Link>
  );
}

function TemplateThumb({ code, accent }: { code: string; accent: string }) {
  const colored = code === "modern" || code === "it";
  return (
    <div className="overflow-hidden rounded border border-line bg-white">
      <div
        className="h-8 px-2 py-1.5"
        style={
          colored
            ? { backgroundColor: accent }
            : code === "professional"
              ? { borderLeft: `4px solid ${accent}`, backgroundColor: "#fff" }
              : code === "business"
                ? {
                    backgroundColor: "#fff8f1",
                    borderBottom: `2px solid ${accent}`,
                  }
                : code === "student"
                  ? { borderTop: `5px solid ${accent}`, backgroundColor: "#fff" }
                  : { borderBottom: "1px solid #e5e7eb" }
        }
      >
        <div
          className={cn(
            "h-1.5 w-12 rounded-full",
            colored ? "bg-white/80" : "bg-slate-300",
          )}
        />
        <div
          className={cn(
            "mt-1 h-1 w-20 rounded-full",
            colored ? "bg-white/50" : "bg-slate-200",
          )}
        />
      </div>
      <div className="space-y-1 p-1.5">
        <div className="h-1 w-full rounded-full bg-slate-200" />
        <div className="h-1 w-4/5 rounded-full bg-slate-200" />
        <div className="h-1 w-11/12 rounded-full bg-slate-200" />
        <div
          className="mt-1 h-1 w-1/3 rounded-full"
          style={{ backgroundColor: `${accent}66` }}
        />
      </div>
    </div>
  );
}
