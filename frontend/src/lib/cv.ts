import api from "@/lib/axios";
import { getCvTemplate } from "@/lib/cv-templates";
import type { SeekerProfile } from "@/types/candidate";
import type {
  Cv,
  CvDraft,
  CvPersonalInfo,
  CvSkillCategory,
  CvSkillItem,
} from "@/types/cv";

export const EMPTY_PERSONAL_INFO: CvPersonalInfo = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  avatarUrl: "",
  linkedin: "",
  website: "",
  desiredPosition: "",
  summary: "",
};

export const CV_ACCENT_COLORS = [
  "#0069DB",
  "#00133F",
  "#0F766E",
  "#7C3AED",
  "#B45309",
  "#BE123C",
  "#047857",
  "#475569",
  "#E07B39",
  "#1D4ED8",
  "#9F1239",
  "#111827",
];

export const CV_FONTS = [
  "Nunito Sans",
  "Inter",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Tahoma",
];

export const CV_CATEGORIES = [
  "Công nghệ thông tin",
  "Kinh doanh / Bán hàng",
  "Marketing / Truyền thông",
  "Tài chính / Kế toán",
  "Hành chính / Nhân sự",
  "Kỹ thuật / Cơ khí",
  "Xây dựng / Kiến trúc",
  "Giáo dục / Đào tạo",
  "Y tế / Dược",
  "Du lịch / Khách sạn",
  "Logistics / Xuất nhập khẩu",
  "Thiết kế / Sáng tạo",
  "Khác",
];

const VALID_SKILL_CATEGORIES = new Set<CvSkillCategory>([
  "technical",
  "soft",
  "certificate",
  "award",
  "activity",
  "interest",
  "reference",
]);

export function normalizeSkillCategory(value?: string | null): CvSkillCategory {
  if (!value) return "technical";
  const lower = value.trim().toLowerCase() as CvSkillCategory;
  if (lower === ("language" as CvSkillCategory)) return "certificate";
  return VALID_SKILL_CATEGORIES.has(lower) ? lower : "technical";
}

function cleanBrandText(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(
      /Trung tâm Đào tạo Nghề nghiệp TopCV/gi,
      "Học viện Phát triển Nghề nghiệp FindWork",
    )
    .replace(/TopCV Vocational Training Center/gi, "FindWork Career Academy")
    .replace(/\bTopCV\b/gi, "FindWork");
}

export function emptyDraft(): CvDraft {
  return {
    name: "CV của tôi",
    templateCode: "default_v2",
    accentColor: "#0069DB",
    fontFamily: "Nunito Sans",
    targetPosition: "",
    targetCategory: "",
    language: "vi",
    personalInfo: { ...EMPTY_PERSONAL_INFO },
    experiences: [],
    educations: [],
    projects: [],
    skills: [],
  };
}

export function toDraft(cv: Cv): CvDraft {
  const info = cv.personalInfo;
  return {
    name: cleanBrandText(cv.name) || "CV của tôi",
    templateCode: cv.templateCode || "default_v2",
    accentColor: cv.accentColor || "#0069DB",
    fontFamily: cv.fontFamily || "Nunito Sans",
    targetPosition: cv.targetPosition || "",
    targetCategory: cv.targetCategory || "",
    language: cv.language || "vi",
    personalInfo: {
      fullName: info?.fullName ?? "",
      email: info?.email ?? "",
      phone: info?.phone ?? "",
      address: info?.address ?? "",
      avatarUrl: info?.avatarUrl ?? "",
      linkedin: info?.linkedin ?? "",
      website: info?.website ?? "",
      desiredPosition: info?.desiredPosition ?? "",
      summary: cleanBrandText(info?.summary),
    },
    experiences: (cv.experiences ?? []).map((item, index) => ({
      id: item.id,
      company: cleanBrandText(item.company),
      position: item.position ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      current: Boolean(item.current),
      description: cleanBrandText(item.description),
      orderIndex: item.orderIndex ?? index,
    })),
    educations: (cv.educations ?? []).map((item, index) => ({
      id: item.id,
      school: cleanBrandText(item.school),
      degree: item.degree ?? "",
      major: item.major ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      description: cleanBrandText(item.description),
      orderIndex: item.orderIndex ?? index,
    })),
    projects: (cv.projects ?? []).map((item, index) => ({
      id: item.id,
      name: cleanBrandText(item.name),
      role: item.role ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      description: cleanBrandText(item.description),
      technologies: item.technologies ?? "",
      link: item.link ?? "",
      orderIndex: item.orderIndex ?? index,
    })),
    skills: (cv.skills ?? []).map((item, index) => ({
      id: item.id,
      name: cleanBrandText(item.name),
      level: cleanBrandText(item.level),
      category: normalizeSkillCategory(item.category),
      orderIndex: item.orderIndex ?? index,
    })),
  };
}

export function toCvRequest(draft: CvDraft) {
  return {
    name: draft.name.trim() || "CV của tôi",
    templateCode: draft.templateCode,
    accentColor: draft.accentColor,
    fontFamily: draft.fontFamily,
    targetPosition: draft.targetPosition.trim(),
    targetCategory: draft.targetCategory.trim(),
    language: draft.language,
    personalInfo: {
      ...draft.personalInfo,
      fullName: draft.personalInfo.fullName.trim(),
      email: draft.personalInfo.email.trim(),
      phone: draft.personalInfo.phone.trim(),
      address: draft.personalInfo.address.trim(),
      avatarUrl: draft.personalInfo.avatarUrl.trim(),
      linkedin: draft.personalInfo.linkedin.trim(),
      website: draft.personalInfo.website.trim(),
      desiredPosition: draft.personalInfo.desiredPosition.trim(),
      summary: draft.personalInfo.summary.trim(),
    },
    experiences: draft.experiences.map((item, index) => ({
      company: item.company.trim(),
      position: item.position.trim(),
      startDate: item.startDate.trim(),
      endDate: item.endDate.trim(),
      current: item.current,
      description: item.description.trim(),
      orderIndex: index,
    })),
    educations: draft.educations.map((item, index) => ({
      school: item.school.trim(),
      degree: item.degree.trim(),
      major: item.major.trim(),
      startDate: item.startDate.trim(),
      endDate: item.endDate.trim(),
      description: item.description.trim(),
      orderIndex: index,
    })),
    projects: draft.projects.map((item, index) => ({
      name: item.name.trim(),
      role: item.role.trim(),
      startDate: item.startDate.trim(),
      endDate: item.endDate.trim(),
      description: item.description.trim(),
      technologies: item.technologies.trim(),
      link: item.link.trim(),
      orderIndex: index,
    })),
    skills: draft.skills
      .filter((item) => item.name.trim())
      .map((item, index) => ({
        name: item.name.trim().slice(0, 255),
        level: item.level.trim().slice(0, 255),
        category: item.category,
        orderIndex: index,
      })),
  };
}

/**
 * Đồng bộ toàn bộ 5 mục từ Hồ sơ ứng viên FindWork (/candidate/profile)
 * sang bản nháp CV hiện tại.
 */
export function syncDraftWithCandidateProfile(
  baseDraft: CvDraft,
  profile?: SeekerProfile | null,
  user?: { fullName?: string | null; email?: string | null; phone?: string | null; avatarUrl?: string | null } | null,
): CvDraft {
  const next: CvDraft = {
    ...baseDraft,
    personalInfo: { ...baseDraft.personalInfo },
    experiences: [...baseDraft.experiences],
    educations: [...baseDraft.educations],
    projects: [...baseDraft.projects],
    skills: [...baseDraft.skills],
  };

  const fullName = profile?.fullName?.trim() || user?.fullName?.trim() || next.personalInfo.fullName;
  const email = user?.email?.trim() || next.personalInfo.email;
  const phone = profile?.phone?.trim() || user?.phone?.trim() || next.personalInfo.phone;
  const address = profile?.location?.trim() || next.personalInfo.address;
  const desiredPosition =
    profile?.desiredPosition?.trim() ||
    profile?.title?.trim() ||
    next.personalInfo.desiredPosition;
  const summary = profile?.bio?.trim() || next.personalInfo.summary;

  next.personalInfo = {
    ...next.personalInfo,
    fullName,
    email,
    phone,
    address,
    desiredPosition,
    summary,
    avatarUrl: next.personalInfo.avatarUrl || user?.avatarUrl || "",
  };

  if (desiredPosition && !next.targetPosition.trim()) {
    next.targetPosition = desiredPosition;
  }
  if (profile?.jobCategory?.trim() && !next.targetCategory.trim()) {
    next.targetCategory = profile.jobCategory.trim();
  }

  // Học vấn từ Hồ sơ ứng viên
  if (profile?.university?.trim() || profile?.major?.trim()) {
    const gradYear = profile?.graduationYear ? String(profile.graduationYear) : "";
    const gpaDesc = profile?.gpa?.trim() ? `GPA: ${profile.gpa.trim()}` : "";
    const existingEdu = next.educations.some(
      (e) => e.school.toLowerCase() === (profile.university ?? "").trim().toLowerCase(),
    );
    if (!existingEdu) {
      next.educations = [
        {
          school: profile.university?.trim() || "",
          degree: "Cử nhân / Kỹ sư",
          major: profile.major?.trim() || "",
          startDate: "",
          endDate: gradYear,
          description: gpaDesc,
        },
        ...next.educations,
      ];
    }
  }

  // Kinh nghiệm từ Hồ sơ ứng viên
  if (profile?.experiences && profile.experiences.length > 0 && next.experiences.length === 0) {
    next.experiences = profile.experiences.map((exp, idx) => ({
      company: exp.company || "",
      position: exp.position || "",
      startDate: exp.startDate || "",
      endDate: exp.endDate || "",
      current: Boolean(exp.current),
      description: exp.description || "",
      orderIndex: idx,
    }));
  }

  // Dự án từ Hồ sơ ứng viên
  if (profile?.projects && profile.projects.length > 0 && next.projects.length === 0) {
    next.projects = profile.projects.map((prj, idx) => ({
      name: prj.name || "",
      role: prj.role || "",
      startDate: "",
      endDate: "",
      technologies: prj.technologies || "",
      link: prj.link || "",
      description: prj.description || "",
      orderIndex: idx,
    }));
  }

  // Kỹ năng chuyên môn
  if (profile?.skills && profile.skills.length > 0) {
    next.skills = mergeSkills(next.skills, profile.skills, "technical");
  }

  // Ngoại ngữ & Chứng chỉ từ Hồ sơ ứng viên
  const certItems: { name: string; level: string }[] = [];
  if (profile?.englishCert?.trim() && profile.englishCert !== "Không có") {
    certItems.push({
      name: `Tiếng Anh — ${profile.englishCert.trim()}`,
      level: "Chứng chỉ ngoại ngữ",
    });
  }
  if (profile?.koreanCert?.trim() && profile.koreanCert !== "Không có") {
    certItems.push({
      name: `Tiếng Hàn — ${profile.koreanCert.trim()}`,
      level: "Chứng chỉ ngoại ngữ",
    });
  }
  if (profile?.otherLanguages && profile.otherLanguages.length > 0) {
    for (const lang of profile.otherLanguages) {
      if (lang.language?.trim()) {
        certItems.push({
          name: lang.certificate?.trim()
            ? `${lang.language.trim()} — ${lang.certificate.trim()}`
            : lang.language.trim(),
          level: "Ngoại ngữ",
        });
      }
    }
  }
  for (const cert of certItems) {
    const exists = next.skills.some(
      (s) =>
        s.category === "certificate" &&
        s.name.toLowerCase() === cert.name.toLowerCase(),
    );
    if (!exists) {
      next.skills.push({
        name: cert.name,
        level: cert.level,
        category: "certificate",
      });
    }
  }

  return next;
}

export function splitSkillInput(input: string): string[] {
  return input
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function mergeSkills(
  current: CvSkillItem[],
  names: string[],
  category: CvSkillCategory = "technical",
): CvSkillItem[] {
  const next = [...current];
  names.forEach((name) => {
    if (
      !next.some(
        (item) =>
          item.category === category &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      next.push({ name, level: "", category });
    }
  });
  return next;
}

export function formatCvDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatCvDateTime(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function cvSectionOrder(templateCode: string): string[] {
  return [...getCvTemplate(templateCode).sectionOrder];
}

export function sanitizeFileName(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_ ]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || "CV"
  );
}

export async function downloadCvPdf(id: string, name: string): Promise<void> {
  const res = await api.get<Blob>(`/cv/${id}/export`, {
    responseType: "blob",
    timeout: 60000,
  });
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sanitizeFileName(name)}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function cvCompletion(draft: CvDraft): {
  percent: number;
  checks: {
    label: string;
    done: boolean;
    section:
      | "personal"
      | "summary"
      | "experience"
      | "education"
      | "projects"
      | "skills"
      | "certifications";
  }[];
} {
  const coreSkillCount = draft.skills.filter(
    (s) => s.category === "technical" || s.category === "soft",
  ).length;
  const checks = [
    {
      label: "Họ và tên",
      done: draft.personalInfo.fullName.trim().length >= 2,
      section: "personal" as const,
    },
    {
      label: "Email liên hệ",
      done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.personalInfo.email.trim()),
      section: "personal" as const,
    },
    {
      label: "Số điện thoại",
      done: draft.personalInfo.phone.trim().length >= 8,
      section: "personal" as const,
    },
    {
      label: "Vị trí ứng tuyển",
      done: Boolean(
        draft.personalInfo.desiredPosition.trim() || draft.targetPosition.trim(),
      ),
      section: "personal" as const,
    },
    {
      label: "Mục tiêu nghề nghiệp",
      done: draft.personalInfo.summary.trim().length >= 40,
      section: "summary" as const,
    },
    {
      label: "Kinh nghiệm làm việc",
      done: draft.experiences.length > 0,
      section: "experience" as const,
    },
    {
      label: "Học vấn",
      done: draft.educations.length > 0,
      section: "education" as const,
    },
    {
      label: "Kỹ năng (≥ 3)",
      done: coreSkillCount >= 3,
      section: "skills" as const,
    },
  ];
  const done = checks.filter((item) => item.done).length;
  return {
    checks,
    percent: Math.round((done / checks.length) * 100),
  };
}
