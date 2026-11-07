import api from "@/lib/axios";
import type {
  Cv,
  CvDraft,
  CvPersonalInfo,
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
];

export const CV_FONTS = [
  "Nunito Sans",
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

export function emptyDraft(): CvDraft {
  return {
    name: "CV của tôi",
    templateCode: "modern",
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
    name: cv.name || "CV của tôi",
    templateCode: cv.templateCode || "modern",
    accentColor: cv.accentColor || "#0069DB",
    fontFamily: cv.fontFamily || "Nunito Sans",
    targetPosition: cv.targetPosition || "",
    targetCategory: cv.targetCategory || "",
    language: cv.language || "vi",
    // Backend trả null cho các trường chưa nhập, cần đưa về chuỗi rỗng
    // để các thao tác trim()/hiển thị ở form không bị lỗi.
    personalInfo: {
      fullName: info?.fullName ?? "",
      email: info?.email ?? "",
      phone: info?.phone ?? "",
      address: info?.address ?? "",
      avatarUrl: info?.avatarUrl ?? "",
      linkedin: info?.linkedin ?? "",
      website: info?.website ?? "",
      desiredPosition: info?.desiredPosition ?? "",
      summary: info?.summary ?? "",
    },
    experiences: (cv.experiences ?? []).map((item, index) => ({
      id: item.id,
      company: item.company ?? "",
      position: item.position ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      current: Boolean(item.current),
      description: item.description ?? "",
      orderIndex: item.orderIndex ?? index,
    })),
    educations: (cv.educations ?? []).map((item, index) => ({
      id: item.id,
      school: item.school ?? "",
      degree: item.degree ?? "",
      major: item.major ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      description: item.description ?? "",
      orderIndex: item.orderIndex ?? index,
    })),
    projects: (cv.projects ?? []).map((item, index) => ({
      id: item.id,
      name: item.name ?? "",
      role: item.role ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      description: item.description ?? "",
      technologies: item.technologies ?? "",
      link: item.link ?? "",
      orderIndex: item.orderIndex ?? index,
    })),
    skills: (cv.skills ?? []).map((item, index) => ({
      id: item.id,
      name: item.name ?? "",
      level: item.level ?? "",
      category: item.category === "soft" ? "soft" : "technical",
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
        name: item.name.trim(),
        level: item.level.trim(),
        category: item.category,
        orderIndex: index,
      })),
  };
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
  category: "technical" | "soft" = "technical",
): CvSkillItem[] {
  const next = [...current];
  names.forEach((name) => {
    if (
      !next.some((item) => item.name.toLowerCase() === name.toLowerCase())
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
  switch (templateCode) {
    case "student":
      return ["summary", "education", "experience", "projects", "skills"];
    case "it":
      return ["summary", "skills", "experience", "projects", "education"];
    case "business":
      return ["summary", "experience", "skills", "education", "projects"];
    default:
      return ["summary", "experience", "education", "projects", "skills"];
  }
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
  checks: { label: string; done: boolean }[];
} {
  const checks = [
    { label: "Họ và tên", done: draft.personalInfo.fullName.trim().length >= 2 },
    {
      label: "Email liên hệ",
      done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.personalInfo.email.trim()),
    },
    {
      label: "Số điện thoại",
      done: draft.personalInfo.phone.trim().length >= 8,
    },
    {
      label: "Vị trí ứng tuyển",
      done: Boolean(draft.targetPosition.trim()),
    },
    {
      label: "Giới thiệu bản thân",
      done: draft.personalInfo.summary.trim().length >= 40,
    },
    { label: "Kinh nghiệm làm việc", done: draft.experiences.length > 0 },
    { label: "Học vấn", done: draft.educations.length > 0 },
    { label: "Kỹ năng", done: draft.skills.length >= 3 },
  ];
  const done = checks.filter((item) => item.done).length;
  return {
    checks,
    percent: Math.round((done / checks.length) * 100),
  };
}
