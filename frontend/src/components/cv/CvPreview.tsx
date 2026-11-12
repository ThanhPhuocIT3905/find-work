"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  Globe,
  Link2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { CvDraft, CvSkillCategory, CvSkillItem } from "@/types/cv";
import {
  getCvTemplate,
  type CvDesign,
  type CvHeadingStyle,
  type CvSectionKey,
  type CvSkillStyle,
} from "@/lib/cv-templates";
import { cn } from "@/lib/utils";

export type CvPreviewSection = "personal" | CvSectionKey;

/**
 * Kích thước thiết kế của một trang A4 tại 96 DPI (210 × 297 mm).
 * Toàn bộ CV luôn được dàn trang ở đúng kích thước này rồi thu phóng
 * đồng nhất để vừa khung xem — nhờ vậy bản xem trước luôn đúng tỉ lệ A4
 * và không bị cắt nội dung ở các khung có kích thước khác nhau.
 */
export const CV_PAGE_WIDTH = 794;
export const CV_PAGE_HEIGHT = 1123;

interface CvPreviewProps {
  draft: CvDraft;
  className?: string;
  frame?: boolean;
  /**
   * Cách CV co giãn theo khung chứa:
   * - "width": vừa chiều rộng (mặc định, dùng cho thumbnail/trang mẫu).
   * - "contain": vừa cả chiều rộng lẫn chiều cao (dùng cho hộp thoại xem trước).
   * - "none": giữ nguyên kích thước A4 (dùng cho trình soạn CV có zoom riêng).
   */
  fit?: "width" | "contain" | "none";
  onOverflowChange?: (overflow: boolean) => void;
  /** Trình soạn CV truyền vào để hiện thanh công cụ trên từng mục. */
  editorActions?: (section: CvPreviewSection) => React.ReactNode;
  editorSelected?: CvPreviewSection | null;
  onSectionClick?: (section: CvPreviewSection) => void;
}

const SECTION_TITLES: Record<CvSectionKey, string> = {
  summary: "Mục tiêu nghề nghiệp",
  experience: "Kinh nghiệm làm việc",
  education: "Học vấn",
  projects: "Dự án",
  skills: "Kỹ năng",
  certifications: "Chứng chỉ & Ngoại ngữ",
  awards: "Giải thưởng & Danh hiệu",
  activities: "Hoạt động & Tình nguyện",
  interests: "Sở thích",
  references: "Người tham chiếu",
};

type CvLang = "vi" | "en";

/** Nhãn giao diện của CV. Nội dung do người dùng nhập không bị dịch. */
const COPY: Record<
  CvLang,
  {
    sections: Record<CvSectionKey, string>;
    personal: string;
    present: string;
    technologies: string;
    fullName: string;
    targetPosition: string;
    jobTitle: string;
    companyName: string;
    schoolName: string;
    projectName: string;
    empty: string;
    phone: string;
    address: string;
  }
> = {
  vi: {
    sections: SECTION_TITLES,
    personal: "Thông tin cá nhân",
    present: "Hiện tại",
    technologies: "Công nghệ",
    fullName: "Họ và tên của bạn",
    targetPosition: "Vị trí ứng tuyển",
    jobTitle: "Chức danh",
    companyName: "Tên công ty",
    schoolName: "Tên trường",
    projectName: "Tên dự án",
    empty: "Nhập thông tin để xem CV tại đây.",
    phone: "Số điện thoại",
    address: "Địa chỉ",
  },
  en: {
    sections: {
      summary: "Career Objective",
      experience: "Work Experience",
      education: "Education",
      projects: "Projects",
      skills: "Skills",
      certifications: "Certifications & Languages",
      awards: "Honors & Awards",
      activities: "Activities & Volunteering",
      interests: "Interests",
      references: "References",
    },
    personal: "Personal Information",
    present: "Present",
    technologies: "Technologies",
    fullName: "Your Name",
    targetPosition: "Target Position",
    jobTitle: "Job Title",
    companyName: "Company Name",
    schoolName: "School Name",
    projectName: "Project Name",
    empty: "Enter your information to preview your CV here.",
    phone: "Phone",
    address: "Address",
  },
};

const LEVEL_WIDTH: Record<string, number> = {
  "thành thạo": 95,
  "thuần thục": 90,
  "khá": 70,
  "cơ bản": 45,
  "trung bình": 55,
  expert: 95,
  advanced: 90,
  proficient: 90,
  intermediate: 70,
  good: 70,
  basic: 45,
  beginner: 45,
};

/*
 * Georgia trên Windows render chữ Việt rất lỗi ở cỡ nhỏ (mất dấu, chèn khoảng
 * trắng giữa chữ), nên các font serif được ánh xạ sang webfont Lora đã nạp sẵn.
 */
const FONT_STACKS: Record<string, string> = {
  "Nunito Sans": '"Nunito Sans", Arial, sans-serif',
  Inter: "Inter, Arial, sans-serif",
  Arial: "Arial, Helvetica, sans-serif",
  Tahoma: "Tahoma, Verdana, sans-serif",
  Georgia: '"Lora", Georgia, "Times New Roman", serif',
  "Times New Roman": '"Lora", Georgia, "Times New Roman", serif',
  "Playfair Display": '"Lora", Georgia, serif',
};

function fontStack(family?: string): string {
  if (!family) return "Inter, Arial, sans-serif";
  return FONT_STACKS[family] ?? `"${family}", Arial, sans-serif`;
}

function levelWidth(level: string): number {
  return LEVEL_WIDTH[level.trim().toLowerCase()] ?? (level ? 70 : 55);
}

function dateRange(
  start: string,
  end: string,
  current: boolean | undefined,
  present: string,
) {
  const right = current ? present : end;
  if (!start && !right) return "";
  if (!start) return right;
  if (!right) return start;
  return `${start} - ${right}`;
}

type ExperienceKind = "plain" | "timeline" | "dateLeft" | "bullet";

interface DesignSkin {
  railBg: string;
  railText: "light" | "dark";
  railWidth: string;
  railSide: "left" | "right";
  headerInRail: boolean;
  railPhoto: boolean;
  railContacts?: boolean;
  experience: ExperienceKind;
}

const SKIN: Partial<Record<CvDesign, DesignSkin>> = {
  basic1: {
    railBg: "#4b5563",
    railText: "light",
    railWidth: "31%",
    railSide: "left",
    headerInRail: false,
    railPhoto: true,
    railContacts: true,
    experience: "plain",
  },
  basic3: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "42%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "timeline",
  },
  clarity: {
    railBg: "#e8e8e8",
    railText: "dark",
    railWidth: "36%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    railContacts: true,
    experience: "timeline",
  },
  minimalism: {
    railBg: "#263a4d",
    railText: "light",
    railWidth: "31%",
    railSide: "left",
    headerInRail: false,
    railPhoto: true,
    railContacts: true,
    experience: "plain",
  },
  elegant: {
    railBg: "#f3f4f6",
    railText: "dark",
    railWidth: "33%",
    railSide: "left",
    headerInRail: false,
    railPhoto: true,
    railContacts: true,
    experience: "timeline",
  },
  formal: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "dateLeft",
  },
  pro1: {
    railBg: "#e8dccf",
    railText: "dark",
    railWidth: "35%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  premium: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  modern1: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  modern2: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "40%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  modern4: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "38%",
    railSide: "right",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  modern6: {
    railBg: "#f3f4f6",
    railText: "dark",
    railWidth: "40%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  impressive6: {
    railBg: "#574040",
    railText: "light",
    railWidth: "33%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  impressive2: {
    railBg: "#505c50",
    railText: "light",
    railWidth: "38%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  ambitious: {
    railBg: "#4b5346",
    railText: "light",
    railWidth: "33%",
    railSide: "left",
    headerInRail: true,
    railPhoto: false,
    experience: "plain",
  },
  creative: {
    railBg: "#f3f4f6",
    railText: "dark",
    railWidth: "33%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  senior: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  experts: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "bullet",
  },
  default: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
  defaultJunior: {
    railBg: "#ffffff",
    railText: "dark",
    railWidth: "0%",
    railSide: "left",
    headerInRail: false,
    railPhoto: false,
    experience: "plain",
  },
};

const DEFAULT_SKIN: DesignSkin = {
  railBg: "#ffffff",
  railText: "dark",
  railWidth: "0%",
  railSide: "left",
  headerInRail: false,
  railPhoto: false,
  experience: "plain",
};

type FlexHeader =
  | "split"
  | "banner"
  | "center"
  | "left"
  | "right"
  | "minimal"
  | "band";

interface FlexSkin {
  header: FlexHeader;
  photo: "circle" | "square" | "rounded" | "wide";
  photoPlacement: "header-left" | "header-right" | "header-center" | "rail";
  railSide: "left" | "right" | "none";
  railTone: "dark" | "light" | "accent" | "card";
  railWidth: string;
  railHeader: boolean;
  body: "single" | "twoCol";
  experience: ExperienceKind;
}

/**
 * Cấu hình cho 25 mẫu bổ sung. Mỗi mẫu là một tổ hợp khác nhau của kiểu
 * header, vị trí sidebar, tông màu, kiểu ảnh và bố cục thân bài — nhờ vậy
 * các mẫu mới không trùng bố cục với 20 mẫu đã có.
 */
const FLEX: Partial<Record<CvDesign, FlexSkin>> = {
  aurora: {
    header: "split",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "right",
    railTone: "card",
    railWidth: "36%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  lotus: {
    header: "center",
    photo: "circle",
    photoPlacement: "header-center",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "timeline",
  },
  sapphire: {
    header: "left",
    photo: "square",
    photoPlacement: "header-left",
    railSide: "right",
    railTone: "dark",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  emerald: {
    header: "band",
    photo: "rounded",
    photoPlacement: "header-left",
    railSide: "right",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "timeline",
  },
  sunset: {
    header: "right",
    photo: "rounded",
    photoPlacement: "header-right",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "plain",
  },
  graphite: {
    header: "minimal",
    photo: "circle",
    photoPlacement: "header-right",
    railSide: "right",
    railTone: "dark",
    railWidth: "32%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  rosewood: {
    header: "banner",
    photo: "square",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "timeline",
  },
  ocean: {
    header: "split",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "light",
    railWidth: "33%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  lavender: {
    header: "center",
    photo: "circle",
    photoPlacement: "header-center",
    railSide: "left",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  sand: {
    header: "right",
    photo: "square",
    photoPlacement: "header-right",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "plain",
  },
  midnight: {
    header: "banner",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "plain",
  },
  mint: {
    header: "band",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "right",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "timeline",
  },
  coral: {
    header: "left",
    photo: "square",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "accent",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  sky: {
    header: "center",
    photo: "circle",
    photoPlacement: "header-center",
    railSide: "right",
    railTone: "light",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  olive: {
    header: "right",
    photo: "square",
    photoPlacement: "header-right",
    railSide: "right",
    railTone: "light",
    railWidth: "33%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  plum: {
    header: "split",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "card",
    railWidth: "35%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  slate: {
    header: "band",
    photo: "square",
    photoPlacement: "header-left",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "plain",
  },
  amber: {
    header: "banner",
    photo: "rounded",
    photoPlacement: "header-left",
    railSide: "right",
    railTone: "card",
    railWidth: "35%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  forest: {
    header: "left",
    photo: "square",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "dark",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  denim: {
    header: "split",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "timeline",
  },
  peach: {
    header: "center",
    photo: "circle",
    photoPlacement: "header-center",
    railSide: "left",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  charcoal: {
    header: "minimal",
    photo: "circle",
    photoPlacement: "header-right",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "plain",
  },
  orchid: {
    header: "right",
    photo: "square",
    photoPlacement: "header-right",
    railSide: "right",
    railTone: "accent",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "plain",
  },
  teal: {
    header: "band",
    photo: "circle",
    photoPlacement: "header-left",
    railSide: "left",
    railTone: "card",
    railWidth: "34%",
    railHeader: false,
    body: "twoCol",
    experience: "timeline",
  },
  crimson: {
    header: "center",
    photo: "circle",
    photoPlacement: "header-center",
    railSide: "none",
    railTone: "light",
    railWidth: "0%",
    railHeader: false,
    body: "single",
    experience: "timeline",
  },
};

function CvPreviewBase({
  draft,
  className,
  frame = true,
  fit = "width",
  onOverflowChange,
  editorActions,
  editorSelected,
  onSectionClick,
}: CvPreviewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [measuredScale, setMeasuredScale] = useState(0);
  const scale = fit === "none" ? 1 : measuredScale;
  const meta = getCvTemplate(draft.templateCode);
  const design = meta.design;
  const skin = SKIN[design] ?? DEFAULT_SKIN;
  const flex = FLEX[design];
  const accent = draft.accentColor || meta.accentColor;
  const secondary = meta.secondaryColor ?? accent;
  const info = draft.personalInfo;
  const lang: CvLang = (draft.language ?? "vi")
    .toLowerCase()
    .startsWith("en")
    ? "en"
    : "vi";
  const t = COPY[lang];
  const baseSidebarSections = meta.sidebarSections ?? [];
  const hasSidebar = baseSidebarSections.length > 0;
  const sidebarSections: CvSectionKey[] = hasSidebar
    ? Array.from(
        new Set<CvSectionKey>([
          ...baseSidebarSections,
          "certifications",
          "interests",
        ]),
      )
    : [];
  const darkRail = skin.railText === "light";

  useEffect(() => {
    if (fit === "none") return;
    const element = wrapperRef.current;
    if (!element) return;
    const update = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width) return;
      const next =
        fit === "contain" && height > 0
          ? Math.min(width / CV_PAGE_WIDTH, height / CV_PAGE_HEIGHT)
          : width / CV_PAGE_WIDTH;
      setMeasuredScale(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit]);

  useEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    const check = () => {
      onOverflowChange?.(element.scrollHeight > element.clientHeight + 6);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [draft, onOverflowChange]);

  const fontFamily = meta.serif
    ? '"Lora", Georgia, "Times New Roman", serif'
    : fontStack(draft.fontFamily);

  const sectionClass = (section: CvPreviewSection, extra?: string) =>
    cn(
      extra,
      editorActions && "group/sec relative rounded transition-colors duration-150",
      editorActions && "hover:bg-brand/[0.04]",
      editorActions && onSectionClick && "cursor-pointer",
      editorActions &&
        editorSelected === section &&
        "bg-brand/[0.05] ring-1 ring-brand/40",
    );
  const sectionHandlers = (section: CvPreviewSection) =>
    onSectionClick
      ? { onClick: () => onSectionClick(section) }
      : {};

  const contacts = [
    info.phone,
    info.email,
    info.address,
    info.linkedin,
    info.website,
  ].filter(Boolean);

  const contactPairs = [
    { Icon: Phone, value: info.phone },
    { Icon: Mail, value: info.email },
    { Icon: MapPin, value: info.address },
    { Icon: Link2, value: info.linkedin },
    { Icon: Globe, value: info.website },
  ].filter((item) => item.value.trim());

  const name = info.fullName.trim() || t.fullName;
  const position =
    info.desiredPosition.trim() ||
    draft.targetPosition.trim() ||
    t.targetPosition;
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CV";

  const isMainSkill = (item: CvSkillItem) =>
    !item.category ||
    item.category === "technical" ||
    item.category === "soft";

  const hasContent = (section: CvSectionKey) => {
    switch (section) {
      case "summary":
        return Boolean(info.summary.trim());
      case "experience":
        return draft.experiences.some(
          (item) => item.company || item.position || item.description,
        );
      case "education":
        return draft.educations.some(
          (item) => item.school || item.degree || item.major,
        );
      case "projects":
        return draft.projects.some((item) => item.name || item.description);
      case "skills":
        return draft.skills.some(
          (item) => isMainSkill(item) && Boolean(item.name.trim()),
        );
      case "certifications":
        return draft.skills.some(
          (item) => item.category === "certificate" && Boolean(item.name.trim()),
        );
      case "awards":
        return draft.skills.some(
          (item) => item.category === "award" && Boolean(item.name.trim()),
        );
      case "activities":
        return draft.skills.some(
          (item) => item.category === "activity" && Boolean(item.name.trim()),
        );
      case "interests":
        return draft.skills.some(
          (item) => item.category === "interest" && Boolean(item.name.trim()),
        );
      case "references":
        return draft.skills.some(
          (item) => item.category === "reference" && Boolean(item.name.trim()),
        );
      default:
        return false;
    }
  };

  const allEmpty = !(
    hasContent("summary") ||
    hasContent("experience") ||
    hasContent("education") ||
    hasContent("projects") ||
    hasContent("skills") ||
    hasContent("certifications") ||
    hasContent("awards") ||
    hasContent("activities") ||
    hasContent("interests") ||
    hasContent("references")
  );

  const avatar = (
    size: string,
    shape: "circle" | "rounded" | "square" = "circle",
    extra?: string,
  ) => {
    const radius =
      shape === "circle"
        ? "rounded-full"
        : shape === "rounded"
          ? "rounded-xl"
          : "rounded-none";
    if (info.avatarUrl) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={info.avatarUrl}
          alt={name}
          className={cn("shrink-0 object-cover", radius, size, extra)}
        />
      );
    }
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center font-black",
          radius,
          size,
          extra,
        )}
        style={{ backgroundColor: accent, color: "#ffffff" }}
      >
        {initials}
      </div>
    );
  };

  /**
   * Ảnh chân dung nếu người dùng đã tải lên; nếu chưa có thì dùng monogram
   * nhỏ gọn thay vì một khối màu lớn chiếm chỗ như trước.
   */
  const photoOrMonogram = (
    photoSize: string,
    monogramSize: string,
    shape: "circle" | "rounded" | "square" = "circle",
    extra?: string,
  ) => {
    if (info.avatarUrl) {
      const radius =
        shape === "circle"
          ? "rounded-full"
          : shape === "rounded"
            ? "rounded-xl"
            : "rounded-none";
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={info.avatarUrl}
          alt={name}
          className={cn("shrink-0 object-cover", radius, photoSize, extra)}
        />
      );
    }
    return avatar(monogramSize, shape, extra);
  };

  const contactIconGrid = (
    dark = false,
    columns: 1 | 2 = 1,
    extra?: string,
  ) => {
    if (contactPairs.length === 0) return null;
    return (
      <ul
        className={cn(
          "grid gap-x-3 gap-y-1 text-[8.5px] leading-snug",
          columns === 2 ? "grid-cols-2" : "grid-cols-1",
          dark ? "text-white/90" : "text-slate-600",
          extra,
        )}
      >
        {contactPairs.map(({ Icon, value }, index) => (
          <li
            key={`${value}-${index}`}
            className="flex min-w-0 items-start gap-1.5"
          >
            <Icon
              className="mt-[1.5px] h-2.5 w-2.5 shrink-0"
              style={{ color: dark ? "#ffffff" : accent }}
            />
            <span className="min-w-0 break-words">{value}</span>
          </li>
        ))}
      </ul>
    );
  };

  const flexPhoto = (extra?: string) => {
    if (!flex) return null;
    switch (flex.photo) {
      case "circle":
        return photoOrMonogram("h-24 w-24", "h-24 w-24", "circle", extra);
      case "rounded":
        return photoOrMonogram("h-24 w-20", "h-20 w-20", "rounded", extra);
      case "wide":
        return photoOrMonogram("h-32 w-full", "h-24 w-24", "square", extra);
      default:
        return photoOrMonogram("h-24 w-20", "h-20 w-20", "square", extra);
    }
  };

  const flexContactRow = () => {
    if (contactPairs.length === 0) return null;
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {contactPairs.map(({ Icon, value }, index) => (
          <span
            key={`${value}-${index}`}
            className="flex min-w-0 items-center gap-1.5 text-[8px] text-slate-600"
          >
            <Icon className="h-2.5 w-2.5 shrink-0" style={{ color: accent }} />
            <span className="truncate">{value}</span>
          </span>
        ))}
      </div>
    );
  };

  const renderFlexHeader = () => {
    if (!flex) return null;

    switch (flex.header) {
      case "split":
        return (
          <header className="flex min-h-[132px] items-stretch">
            <div
              className="flex min-w-0 flex-1 items-center gap-4 px-6 py-5 text-white"
              style={{
                background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 100%)`,
              }}
            >
              {flexPhoto("border-2 border-white/70 shadow-sm")}
              <div className="min-w-0">
                <h1 className="truncate text-[24px] font-extrabold leading-tight">
                  {name}
                </h1>
                <p className="mt-1 text-[11px] font-semibold text-white/90">
                  {position}
                </p>
              </div>
            </div>
            <div
              className="flex w-[34%] shrink-0 items-center px-5 py-5"
              style={{ backgroundColor: secondary }}
            >
              {contactIconGrid(false)}
            </div>
          </header>
        );

      case "banner":
        return (
          <header>
            <div
              className="flex items-center gap-5 px-6 py-5 text-white"
              style={{
                background: `linear-gradient(115deg, ${accent} 0%, ${accent}cc 100%)`,
              }}
            >
              {flexPhoto("border-2 border-white/70 shadow-sm")}
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-[24px] font-extrabold leading-tight">
                  {name}
                </h1>
                <p className="mt-1 text-[11px] font-semibold text-white/90">
                  {position}
                </p>
              </div>
            </div>
            <div
              className="border-b px-6 py-2"
              style={{ borderColor: `${accent}33` }}
            >
              {flexContactRow()}
            </div>
          </header>
        );

      case "center":
        return (
          <header
            className="px-6 py-5 text-center"
            style={{
              background: `linear-gradient(135deg, ${secondary} 0%, #ffffff 78%)`,
            }}
          >
            <div className="flex justify-center">
              {flexPhoto("ring-4 ring-white shadow-sm")}
            </div>
            <h1
              className="mt-3 text-[25px] font-extrabold leading-tight"
              style={{ color: accent }}
            >
              {name}
            </h1>
            <p className="mt-1 text-[11px] font-semibold text-slate-600">
              {position}
            </p>
            <div className="mx-auto mt-3 max-w-[520px] text-left">
              {contactIconGrid(false, 2)}
            </div>
          </header>
        );

      case "right":
        return (
          <header
            className="flex items-center gap-5 px-6 py-5"
            style={{ backgroundColor: secondary }}
          >
            <div className="min-w-0 flex-1">
              <h1
                className="truncate text-[25px] font-extrabold leading-tight"
                style={{ color: accent }}
              >
                {name}
              </h1>
              <p className="mt-1 text-[11px] font-semibold text-slate-700">
                {position}
              </p>
              <div className="mt-2">{contactIconGrid(false, 2)}</div>
            </div>
            {flexPhoto("border-2 border-white shadow-sm")}
          </header>
        );

      case "minimal":
        return (
          <header
            className="flex items-center justify-between gap-5 border-b-2 px-6 py-5"
            style={{ borderColor: accent }}
          >
            <div className="min-w-0">
              <h1
                className="text-[30px] font-black leading-none tracking-tight"
                style={{ color: accent }}
              >
                {name}
              </h1>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                {position}
              </p>
              <div className="mt-3">{contactIconGrid(false, 2)}</div>
            </div>
            {flexPhoto("border-2 border-white shadow-sm")}
          </header>
        );

      case "band":
      default:
        return (
          <header className="px-6 pt-5">
            <div className="rounded-2xl px-5 py-5" style={{ backgroundColor: secondary }}>
              <div className="flex items-center gap-5">
                {flexPhoto("border-2 border-white shadow-sm")}
                <div className="min-w-0 flex-1">
                  <h1
                    className="truncate text-[24px] font-extrabold leading-tight"
                    style={{ color: accent }}
                  >
                    {name}
                  </h1>
                  <p className="mt-1 text-[11px] font-semibold text-slate-700">
                    {position}
                  </p>
                  <div className="mt-2">{contactIconGrid(false, 2)}</div>
                </div>
              </div>
            </div>
          </header>
        );

      case "left":
        return (
          <header
            className="flex items-center gap-5 border-b px-6 py-5"
            style={{ borderColor: `${accent}44` }}
          >
            {flexPhoto("border-2 border-white shadow-sm")}
            <div className="min-w-0 flex-1">
              <h1
                className="truncate text-[25px] font-extrabold leading-tight"
                style={{ color: accent }}
              >
                {name}
              </h1>
              <p className="mt-1 text-[11px] font-semibold text-slate-700">
                {position}
              </p>
              <div className="mt-2">{contactIconGrid(false, 2)}</div>
            </div>
          </header>
        );
    }
  };

  const flexRailIdentity = () => {
    if (!flex) return null;
    const dark = flex.railTone === "dark" || flex.railTone === "accent";
    return (
      <div
        data-cv-section="personal"
        className={sectionClass("personal")}
        {...sectionHandlers("personal")}
      >
        {editorActions?.("personal")}
        <div className="text-center">
          {flexPhoto("mx-auto border-2 border-white/60 shadow-sm")}
          <h1
            className="mt-3 text-[19px] font-bold leading-tight"
            style={{ color: dark ? "#ffffff" : accent }}
          >
            {name}
          </h1>
          <p
            className="mt-1 text-[9.5px] font-semibold uppercase tracking-wide"
            style={{ color: dark ? "rgba(255,255,255,0.8)" : "#475569" }}
          >
            {position}
          </p>
          <div className="mt-3 text-left">{contactIconGrid(dark)}</div>
        </div>
      </div>
    );
  };

  const renderHeader = () => {
    switch (design) {
      case "basic1":
        return (
          <header
            className="px-5 py-5"
            style={{ backgroundColor: "#9aa3af", color: "#ffffff" }}
          >
            <h1 className="truncate text-[21px] font-extrabold leading-tight">
              {name}
            </h1>
            <p className="mt-1 text-[10.5px] font-semibold opacity-95">
              {position}
            </p>
          </header>
        );

      case "basic3":
        return (
          <header
            className="mx-4 mt-4 rounded-2xl px-4 py-4"
            style={{ backgroundColor: secondary }}
          >
            <div className="flex items-center gap-4">
              {avatar("h-20 w-20", "rounded")}
              <div className="min-w-0 flex-1">
                <h1
                  className="truncate text-[21px] font-extrabold uppercase leading-tight"
                  style={{ color: accent }}
                >
                  {name}
                </h1>
                <p className="mt-1 text-[10.5px] font-semibold text-slate-700">
                  {position}
                </p>
              </div>
            </div>
          </header>
        );

      case "clarity":
        return (
          <div>
            <div className="mb-4">
              {photoOrMonogram("h-32 w-full", "h-20 w-20", "circle", "mx-auto")}
            </div>
            <h1 className="text-[21px] font-bold leading-tight text-slate-900">
              {name}
            </h1>
            <p className="mt-1 text-[10.5px] font-semibold text-slate-600">
              {position}
            </p>
          </div>
        );

      case "minimalism":
        return (
          <header
            className="border-l-[6px] pl-4"
            style={{ borderColor: accent }}
          >
            <h1 className="text-[25px] font-bold leading-none text-slate-900">
              {name}
            </h1>
            <p className="mt-1.5 text-[11px] font-semibold text-slate-600">
              {position}
            </p>
          </header>
        );

      case "elegant":
        return (
          <header>
            <h1
              className="text-[24px] font-bold leading-tight"
              style={{ color: accent }}
            >
              {name}
            </h1>
            <p className="mt-1 text-[11px] font-semibold text-slate-600">
              {position}
            </p>
          </header>
        );

      case "formal":
        return (
          <header>
            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-6 py-2 text-[8px]"
              style={{ color: accent, borderColor: "#eadfd4" }}
            >
              {contactPairs.map(({ Icon, value }, index) => (
                <span
                  key={`${value}-${index}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{value}</span>
                </span>
              ))}
            </div>
            <div
              className="mx-4 mt-3 flex items-center gap-4 rounded-sm px-5 py-5"
              style={{ backgroundColor: secondary }}
            >
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-[22px] font-bold leading-tight text-slate-900">
                  {name}
                </h1>
                <p
                  className="mt-1 text-[11px] font-semibold"
                  style={{ color: accent }}
                >
                  {position}
                </p>
              </div>
              {avatar("h-24 w-20", "rounded")}
            </div>
          </header>
        );

      case "pro1":
        return (
          <div>
            <div className="mb-4">
              {photoOrMonogram("h-32 w-full", "h-20 w-20", "circle", "mx-auto")}
            </div>
            <h1 className="text-[21px] font-bold leading-tight text-slate-900">
              {name}
            </h1>
            <p
              className="mt-1 text-[10px] font-semibold uppercase tracking-wide"
              style={{ color: accent }}
            >
              {position}
            </p>
            <div className="mt-3">{contactIconGrid(false)}</div>
          </div>
        );

      case "premium":
        return (
          <header
            className="flex items-center gap-4 px-6 py-5"
            style={{ backgroundColor: "#111111", color: "#ffffff" }}
          >
            {avatar("h-16 w-16", "circle", "border-2 border-white/70")}
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[21px] font-bold leading-tight">
                {name}
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold text-white/85">
                {position}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[7.8px] text-white/90">
              {contactPairs.map(({ Icon, value }, index) => (
                <span
                  key={`${value}-${index}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{value}</span>
                </span>
              ))}
            </div>
          </header>
        );

      case "modern1":
        return (
          <header className="px-6 pt-5">
            <div className="flex items-start gap-4">
              {avatar("h-24 w-24", "circle")}
              <div className="min-w-0 flex-1">
                <div
                  className="border-l-[4px] pl-3"
                  style={{ borderColor: accent }}
                >
                  <h1
                    className="truncate text-[23px] font-extrabold leading-tight"
                    style={{ color: accent }}
                  >
                    {name}
                  </h1>
                </div>
                <p
                  className="mt-1 text-right text-[10.5px] font-semibold"
                  style={{ color: accent }}
                >
                  {position}
                </p>
                <div className="mt-2">{contactIconGrid(false, 2)}</div>
              </div>
            </div>
          </header>
        );

      case "modern2":
        return (
          <header className="text-center">
            <div className="flex justify-center">
              {avatar("h-28 w-28", "circle", "border-4 border-white")}
            </div>
            <h1
              className="mt-3 text-[21px] font-bold leading-tight"
              style={{ color: accent }}
            >
              {name}
            </h1>
            <p className="mt-1 text-[10.5px] font-semibold text-slate-600">
              {position}
            </p>
          </header>
        );

      case "modern4":
        return (
          <header>
            <div
              className="flex items-center gap-4 px-6 py-5"
              style={{ backgroundColor: secondary }}
            >
              {avatar("h-24 w-20", "square", "border-2 border-white")}
              <div className="min-w-0 flex-1 text-center">
                <h1 className="truncate text-[23px] font-bold leading-tight text-slate-900">
                  {name}
                </h1>
                <p className="mt-1 text-[11px] font-semibold text-slate-800">
                  {position}
                </p>
              </div>
              <div className="w-20 shrink-0" />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 border-b border-slate-200 px-6 py-2 text-[8px] text-slate-600">
              {contactPairs.map(({ Icon, value }, index) => (
                <span
                  key={`${value}-${index}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{value}</span>
                </span>
              ))}
            </div>
          </header>
        );

      case "modern6":
        return (
          <div>
            <div className="flex justify-center">
              {avatar("h-24 w-24", "circle")}
            </div>
            <h1
              className="mt-3 text-[20px] font-bold leading-tight"
              style={{ color: accent }}
            >
              {name}
            </h1>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
              {position}
            </p>
            <div className="mt-3">{contactIconGrid(false)}</div>
          </div>
        );

      case "impressive6":
        return (
          <div className="text-center">
            <div className="flex justify-center">
              {avatar("h-24 w-24", "circle", "border-2 border-white/70")}
            </div>
            <h1 className="mt-3 text-[20px] font-bold leading-tight text-white">
              {name}
            </h1>
            <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white/80">
              {position}
            </p>
            <div className="mt-3 text-left">{contactIconGrid(true)}</div>
          </div>
        );

      case "impressive2":
        return (
          <div>
            <div className="flex justify-center">
              {photoOrMonogram(
                "h-32 w-full",
                "h-24 w-24",
                "circle",
                "border-2 border-white/40",
              )}
            </div>
            <h1 className="mt-3 text-[20px] font-bold leading-tight text-white">
              {name}
            </h1>
            <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white/80">
              {position}
            </p>
            <div className="mt-3">{contactIconGrid(true)}</div>
          </div>
        );

      case "ambitious":
        return (
          <div>
            <div className="mb-4">
              {photoOrMonogram("h-36 w-full", "h-24 w-24", "square", "mx-auto")}
            </div>
            <h1 className="text-[22px] font-bold leading-tight text-white">
              {name}
            </h1>
            <p
              className="mt-1 text-[10.5px] font-semibold"
              style={{ color: "#f6c46a" }}
            >
              {position}
            </p>
            <div className="mt-3">{contactIconGrid(true)}</div>
          </div>
        );

      case "creative":
        return (
          <header
            className="relative overflow-hidden px-6 py-5"
            style={{
              background:
                "linear-gradient(115deg, #8b95a6 0%, #aab2bd 52%, #c3c9cf 100%)",
            }}
          >
            <div className="relative flex items-center gap-5">
              {avatar(
                "h-28 w-28",
                "circle",
                "border-4 border-white/80 shadow-sm",
              )}
              <div className="min-w-0 flex-1 text-white">
                <h1 className="truncate text-[25px] font-bold leading-tight">
                  {name}
                </h1>
                <p className="mt-1 text-[11px] font-semibold text-white/90">
                  {position}
                </p>
                {info.summary && (
                  <p className="mt-2 line-clamp-3 text-[8.5px] leading-relaxed text-white/90">
                    {info.summary}
                  </p>
                )}
              </div>
            </div>
          </header>
        );

      case "senior":
        return (
          <header className="border-b-[3px] border-double border-slate-900 px-8 py-5 text-center">
            <div className="mb-2 flex justify-center">
              {avatar("h-16 w-16", "circle", "border border-slate-300")}
            </div>
            <h1 className="text-[23px] font-bold uppercase leading-tight tracking-[0.1em] text-slate-900">
              {name}
            </h1>
            <p className="mt-1 text-[10.5px] font-semibold text-slate-700">
              {position}
            </p>
            {contacts.length > 0 && (
              <p className="mt-1.5 text-[8.5px] text-slate-600">
                {contacts.join("  •  ")}
              </p>
            )}
          </header>
        );

      case "experts":
        return (
          <header className="border-b border-slate-900 pb-3">
            <div className="flex items-start justify-between gap-6">
              <div className="flex min-w-0 items-start gap-3">
                {avatar("h-16 w-16", "circle", "border border-slate-300")}
                <div className="min-w-0">
                  <h1 className="text-[23px] font-bold leading-tight text-slate-900">
                    {name}
                  </h1>
                  <p className="mt-1 text-[10.5px] font-semibold text-slate-700">
                    {position}
                  </p>
                </div>
              </div>
              <div className="shrink-0">{contactIconGrid(false)}</div>
            </div>
          </header>
        );

      case "default":
        return (
          <header>
            <div className="flex items-start gap-4">
              {avatar("h-24 w-20", "square")}
              <div className="min-w-0 flex-1 pt-1">
                <h1 className="truncate text-[21px] font-bold leading-tight text-slate-900">
                  {name}
                </h1>
                <p className="mt-1 text-[10.5px] font-semibold text-slate-700">
                  {position}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0.5 text-[8.5px] text-slate-700">
              {info.phone && (
                <p>
                  <span className="font-semibold">{t.phone}: </span>
                  {info.phone}
                </p>
              )}
              {info.email && (
                <p>
                  <span className="font-semibold">Email: </span>
                  {info.email}
                </p>
              )}
              {info.website && (
                <p>
                  <span className="font-semibold">Website: </span>
                  {info.website}
                </p>
              )}
              {info.linkedin && (
                <p>
                  <span className="font-semibold">LinkedIn: </span>
                  {info.linkedin}
                </p>
              )}
              {info.address && (
                <p>
                  <span className="font-semibold">{t.address}: </span>
                  {info.address}
                </p>
              )}
            </div>
          </header>
        );

      case "defaultJunior":
        return (
          <header>
            <div className="flex items-center gap-4">
              {avatar("h-20 w-20", "circle")}
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-[22px] font-bold leading-tight text-slate-900">
                  {name}
                </h1>
                <p className="mt-1 text-[11px] font-semibold text-slate-700">
                  {position}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[8px] text-slate-600">
              {contactPairs.map(({ Icon, value }, index) => (
                <span
                  key={`${value}-${index}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{value}</span>
                </span>
              ))}
            </div>
          </header>
        );

      default:
        return flex ? renderFlexHeader() : null;
    }
  };

  const headingLabel = (
    label: string,
    kind: CvHeadingStyle,
    dark = false,
    index = 1,
  ) => {
    const railAccent = dark ? "#ffffff" : accent;
    switch (kind) {
      case "bar":
        return (
          <h2
            className="mb-2 px-2 py-1 text-[9.5px] font-bold uppercase tracking-wide text-white"
            style={{ backgroundColor: "#2e2e2e" }}
          >
            {label}
          </h2>
        );
      case "darkBar":
        return (
          <h2
            className="mb-2 px-2 py-1 text-[9.5px] font-bold uppercase tracking-wide text-white"
            style={{ backgroundColor: accent }}
          >
            {label}
          </h2>
        );
      case "pill":
        return (
          <h2
            className="mb-2 inline-block rounded-full border px-3 py-0.5 text-[9px] font-bold uppercase tracking-wide"
            style={{ borderColor: railAccent, color: railAccent }}
          >
            {label}
          </h2>
        );
      case "number":
        return (
          <h2 className="mb-2 flex items-center gap-2 border-b border-slate-300 pb-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-900">
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[7.5px] text-white"
              style={{ backgroundColor: accent }}
            >
              {index}
            </span>
            {label}
          </h2>
        );
      case "leftBorder":
        return (
          <h2
            className="mb-2 border-l-[3px] pl-2 text-[9.5px] font-bold uppercase tracking-wide"
            style={{ borderColor: railAccent, color: dark ? "#ffffff" : accent }}
          >
            {label}
          </h2>
        );
      case "card":
        return (
          <h2
            className="mb-2 rounded-md px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wide"
            style={{
              backgroundColor: dark ? "#ffffff" : secondary,
              color: accent,
            }}
          >
            {label}
          </h2>
        );
      case "band":
        return (
          <h2 className="mb-2 bg-slate-100 px-2 py-1 text-center text-[9.5px] font-bold uppercase tracking-wide text-slate-900">
            {label}
          </h2>
        );
      case "railBox":
        return (
          <h2
            className="mb-2 bg-slate-300 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-800"
          >
            {label}
          </h2>
        );
      case "rail":
        return (
          <h2 className="mb-2 border-b border-white/40 pb-1 text-[9px] font-bold uppercase tracking-wide text-white">
            {label}
          </h2>
        );
      case "railLight":
        return (
          <h2
            className="mb-2 border-b pb-1 text-[9px] font-bold uppercase tracking-wide"
            style={{ borderColor: accent, color: accent }}
          >
            {label}
          </h2>
        );
      case "rule":
        return (
          <h2 className="mb-2 border-b border-slate-900 pb-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-900">
            {label}
          </h2>
        );
      case "plain":
        return (
          <h2
            className="mb-2 text-[9.5px] font-bold uppercase tracking-wide"
            style={{ color: dark ? "#ffffff" : "#111827" }}
          >
            {label}
          </h2>
        );
      case "accentRule":
      default:
        return (
          <h2
            className="mb-2 border-b pb-1 text-[9.5px] font-bold uppercase tracking-wide"
            style={{ borderColor: railAccent, color: railAccent }}
          >
            {label}
          </h2>
        );
    }
  };

  const heading = (
    section: CvSectionKey,
    kind: CvHeadingStyle,
    dark = false,
    index = 1,
  ) => headingLabel(t.sections[section], kind, dark, index);

  const contactSection = (
    dark: boolean,
    kind: CvHeadingStyle,
    className = "mt-4",
  ) => (
    <section
      className={sectionClass("personal", className)}
      {...sectionHandlers("personal")}
    >
      {headingLabel(t.personal, kind, dark)}
      {contactIconGrid(dark)}
    </section>
  );

  const renderSkills = (style: CvSkillStyle, dark = false) => {
    const skills = draft.skills.filter(
      (item) => isMainSkill(item) && item.name.trim(),
    );
    if (skills.length === 0) return null;

    if (style === "inline") {
      return (
        <p
          className={cn(
            "text-[9px] leading-relaxed",
            dark ? "text-white/85" : "text-slate-700",
          )}
        >
          {skills
            .map((skill) =>
              skill.level ? `${skill.name} (${skill.level})` : skill.name,
            )
            .join(", ")}
        </p>
      );
    }

    if (style === "text") {
      return (
        <ul className="space-y-1">
          {skills.map((skill) => (
            <li
              key={skill.id ?? skill.name}
              className={cn(
                "flex items-start justify-between gap-2 text-[8.5px] leading-snug",
                dark ? "text-white/90" : "text-slate-700",
              )}
            >
              <span className="min-w-0 break-words">{skill.name}</span>
              {skill.level && (
                <span
                  className={cn(
                    "shrink-0 text-[7.5px]",
                    dark ? "text-white/60" : "text-slate-500",
                  )}
                >
                  {skill.level}
                </span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    if (style === "bars") {
      return (
        <div className="space-y-1.5">
          {skills.map((skill) => (
            <div key={skill.id ?? skill.name}>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-[8.5px]",
                    dark ? "text-white" : "text-slate-700",
                  )}
                >
                  {skill.name}
                </span>
                {skill.level && (
                  <span
                    className={cn(
                      "text-[7px]",
                      dark ? "text-white/60" : "text-slate-500",
                    )}
                  >
                    {skill.level}
                  </span>
                )}
              </div>
              <div
                className={cn(
                  "mt-0.5 h-1 w-full overflow-hidden rounded-full",
                  dark ? "bg-white/20" : "bg-slate-200",
                )}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${levelWidth(skill.level)}%`,
                    backgroundColor: dark ? "#ffffff" : accent,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (style === "grid") {
      return (
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
          {skills.map((skill) => (
            <span
              key={skill.id ?? skill.name}
              className={cn(
                "flex items-center gap-1 text-[8.5px]",
                dark ? "text-white" : "text-slate-700",
              )}
            >
              <span
                className="h-1 w-1 shrink-0 rounded-full"
                style={{ backgroundColor: dark ? "#ffffff" : accent }}
              />
              <span className="truncate">{skill.name}</span>
            </span>
          ))}
        </div>
      );
    }

    if (style === "tags") {
      return (
        <div className="flex flex-wrap gap-1">
          {skills.map((skill) => (
            <span
              key={skill.id ?? skill.name}
              className="rounded-full px-1.5 py-0.5 text-[8px] font-semibold"
              style={{
                backgroundColor: dark ? "rgba(255,255,255,0.16)" : "#eef8f1",
                color: dark ? "#ffffff" : accent,
              }}
            >
              {skill.name}
            </span>
          ))}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-1">
        {skills.map((skill: CvSkillItem) => (
          <span
            key={skill.id ?? skill.name}
            className={cn(
              "rounded px-1.5 py-0.5 text-[8.5px]",
              dark
                ? "bg-white/15 text-white"
                : "border border-slate-200 bg-slate-50 text-slate-700",
            )}
          >
            {skill.name}
            {skill.level ? ` · ${skill.level}` : ""}
          </span>
        ))}
      </div>
    );
  };

  const renderExperiences = (kind: ExperienceKind, dark = false) => {
    const items = draft.experiences.filter(
      (item) => item.company || item.position || item.description,
    );
    if (items.length === 0) return null;

    return (
      <div className="space-y-3">
        {items.map((item, index) => {
          const range = dateRange(
            item.startDate,
            item.endDate,
            item.current,
            t.present,
          );
          const title = item.position || t.jobTitle;
          const company = item.company || t.companyName;

          if (kind === "dateLeft") {
            return (
              <div key={item.id ?? index} className="flex gap-3">
                <div
                  className="w-[58px] shrink-0 pt-0.5 text-[7.8px] font-semibold leading-snug"
                  style={{ color: accent }}
                >
                  {range}
                </div>
                <div
                  className="relative min-w-0 flex-1 border-l pl-3"
                  style={{ borderColor: `${accent}55` }}
                >
                  <span
                    className="absolute -left-[4px] top-1 h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <p className="text-[9.8px] font-bold text-slate-900">
                    {title}
                  </p>
                  <p className="text-[8.8px] font-semibold text-slate-600">
                    {company}
                  </p>
                  {item.description && (
                    <p className="mt-1 whitespace-pre-line text-[8.8px] text-slate-700">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            );
          }

          const withRail = kind === "timeline" || kind === "bullet";
          return (
            <div
              key={item.id ?? index}
              className={cn(withRail && "relative pl-4")}
            >
              {withRail && (
                <>
                  <span
                    className="absolute left-0 top-1.5 h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span
                    className="absolute left-[3px] top-4 h-[calc(100%-10px)] w-px"
                    style={{ backgroundColor: `${accent}44` }}
                  />
                </>
              )}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-[9.8px] font-bold",
                      dark ? "text-white" : "text-slate-900",
                    )}
                  >
                    {title}
                  </p>
                  <p
                    className={cn(
                      "text-[8.8px] font-semibold",
                      dark ? "text-white/75" : "text-slate-600",
                    )}
                  >
                    {company}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 whitespace-nowrap text-[8px]",
                    dark ? "text-white/65" : "text-slate-500",
                  )}
                >
                  {range}
                </span>
              </div>
              {item.description && (
                <p
                  className={cn(
                    "mt-1 whitespace-pre-line text-[8.8px]",
                    dark ? "text-white/85" : "text-slate-700",
                  )}
                >
                  {item.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderEducations = (dark = false) => {
    const items = draft.educations.filter(
      (item) => item.school || item.degree || item.major,
    );
    if (items.length === 0) return null;
    return (
      <div className="space-y-2.5">
        {items.map((item, index) => (
          <div key={item.id ?? index}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-[9.6px] font-bold",
                    dark ? "text-white" : "text-slate-900",
                  )}
                >
                  {item.school || t.schoolName}
                </p>
                <p
                  className={cn(
                    "text-[8.6px]",
                    dark ? "text-white/80" : "text-slate-600",
                  )}
                >
                  {[item.degree, item.major].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 whitespace-nowrap text-[7.8px]",
                  dark ? "text-white/65" : "text-slate-500",
                )}
              >
                {dateRange(item.startDate, item.endDate, false, t.present)}
              </span>
            </div>
            {item.description && (
              <p
                className={cn(
                  "mt-1 whitespace-pre-line text-[8.5px]",
                  dark ? "text-white/80" : "text-slate-700",
                )}
              >
                {item.description}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderProjects = (dark = false) => {
    const items = draft.projects.filter(
      (item) => item.name || item.description,
    );
    if (items.length === 0) return null;
    return (
      <div className="space-y-2.5">
        {items.map((item, index) => (
          <div key={item.id ?? index}>
            <div className="flex items-start justify-between gap-2">
              <p
                className={cn(
                  "text-[9.6px] font-bold",
                  dark ? "text-white" : "text-slate-900",
                )}
              >
                {item.name || t.projectName}
                {item.role ? (
                  <span
                    className={cn(
                      "font-normal",
                      dark ? "text-white/75" : "text-slate-600",
                    )}
                  >
                    {" "}
                    — {item.role}
                  </span>
                ) : null}
              </p>
              <span
                className={cn(
                  "shrink-0 whitespace-nowrap text-[7.8px]",
                  dark ? "text-white/65" : "text-slate-500",
                )}
              >
                {dateRange(item.startDate, item.endDate, false, t.present)}
              </span>
            </div>
            {item.technologies && (
              <p
                className={cn(
                  "mt-0.5 text-[8px]",
                  dark ? "text-white/65" : "text-slate-500",
                )}
              >
                {t.technologies}: {item.technologies}
              </p>
            )}
            {item.description && (
              <p
                className={cn(
                  "mt-1 whitespace-pre-line text-[8.5px]",
                  dark ? "text-white/85" : "text-slate-700",
                )}
              >
                {item.description}
              </p>
            )}
            {item.link && (
              <p
                className={cn(
                  "mt-0.5 truncate text-[8px]",
                  dark ? "text-white/60" : "text-slate-500",
                )}
              >
                {item.link}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderCategoryItems = (category: CvSkillCategory, dark = false) => {
    const items = draft.skills.filter(
      (item) => item.category === category && item.name.trim(),
    );
    if (items.length === 0) return null;

    if (category === "interest") {
      return (
        <div className="flex flex-wrap gap-1">
          {items.map((item, index) => (
            <span
              key={item.id ?? `${item.name}-${index}`}
              className={cn(
                "rounded-full px-2 py-0.5 text-[8px] font-medium",
                dark
                  ? "bg-white/15 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700",
              )}
            >
              {item.name}
            </span>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        {items.map((item, index) => (
          <div
            key={item.id ?? `${item.name}-${index}`}
            className="flex items-start justify-between gap-2"
          >
            <div className="flex min-w-0 items-start gap-1.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: dark ? "#ffffff" : accent }}
              />
              <span
                className={cn(
                  "min-w-0 break-words text-[8.8px] font-semibold leading-snug",
                  dark ? "text-white" : "text-slate-800",
                )}
              >
                {item.name}
              </span>
            </div>
            {item.level && (
              <span
                className={cn(
                  "shrink-0 text-right text-[8px] leading-snug",
                  dark ? "text-white/75" : "text-slate-500",
                )}
              >
                {item.level}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderSectionBody = (section: CvSectionKey, dark = false) => {
    switch (section) {
      case "summary":
        return (
          <p
            className={cn(
              "whitespace-pre-line text-[9px]",
              dark ? "text-white/85" : "text-slate-700",
            )}
          >
            {info.summary}
          </p>
        );
      case "experience":
        return renderExperiences(flex?.experience ?? skin.experience, dark);
      case "education":
        return renderEducations(dark);
      case "projects":
        return renderProjects(dark);
      case "skills":
        return renderSkills(meta.skills, dark);
      case "certifications":
        return renderCategoryItems("certificate", dark);
      case "awards":
        return renderCategoryItems("award", dark);
      case "activities":
        return renderCategoryItems("activity", dark);
      case "interests":
        return renderCategoryItems("interest", dark);
      case "references":
        return renderCategoryItems("reference", dark);
      default:
        return null;
    }
  };

  const sectionBlock = (
    section: CvSectionKey,
    options: {
      dark?: boolean;
      kind?: CvHeadingStyle;
      className?: string;
      index?: number;
    } = {},
  ) => {
    if (!hasContent(section)) return null;
    return (
      <section
        key={section}
        data-cv-section={section}
        className={sectionClass(section, options.className)}
        {...sectionHandlers(section)}
      >
        {editorActions?.(section)}
        {heading(
          section,
          options.kind ?? meta.heading,
          options.dark,
          options.index,
        )}
        {renderSectionBody(section, options.dark)}
      </section>
    );
  };

  const personalBlock = () => (
    <div
      data-cv-section="personal"
      className={sectionClass("personal")}
      {...sectionHandlers("personal")}
    >
      {editorActions?.("personal")}
      {renderHeader()}
    </div>
  );

  const emptyState = (
    <div className="mt-8 rounded border border-dashed border-slate-200 px-4 py-8 text-center text-[9.5px] text-slate-400">
      {t.empty}
    </div>
  );

  const fullSectionOrder = Array.from(
    new Set<CvSectionKey>([
      ...meta.sectionOrder,
      "certifications",
      "awards",
      "activities",
      "interests",
      "references",
    ]),
  );

  const mainSections = fullSectionOrder.filter(
    (section) => !sidebarSections.includes(section),
  );

  const renderRailPage = () => {
    const rail = (
      <aside
        className="shrink-0"
        style={{ width: skin.railWidth, backgroundColor: skin.railBg }}
      >
        <div className="px-4 py-5">
          {skin.railPhoto && (
            <div className="mb-4">
              {photoOrMonogram("h-28 w-full", "h-20 w-20", "square", "mx-auto")}
            </div>
          )}
          {skin.headerInRail && personalBlock()}
          {skin.railContacts &&
            contactSection(
              darkRail,
              meta.railHeading ?? (darkRail ? "rail" : "railLight"),
            )}
          {sidebarSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                dark: darkRail,
                kind: meta.railHeading ?? (darkRail ? "rail" : "railLight"),
                className: "mt-4",
                index: index + 1,
              }),
            )}
        </div>
      </aside>
    );

    const main = (
      <div className="min-w-0 flex-1">
        {!skin.headerInRail && personalBlock()}
        <div className="px-5 py-5">
          {allEmpty
            ? emptyState
            : mainSections
                .filter(hasContent)
                .map((section, index) =>
                  sectionBlock(section, {
                    className: "mt-4 first:mt-0",
                    index: index + 1,
                  }),
                )}
        </div>
      </div>
    );

    return (
      <div className="flex h-full">
        {skin.railSide === "left" ? (
          <>
            {rail}
            {main}
          </>
        ) : (
          <>
            {main}
            {rail}
          </>
        )}
      </div>
    );
  };

  const renderSinglePage = () => (
    <>
      {personalBlock()}
      <div className="px-6 pb-6 pt-4">
        {allEmpty
          ? emptyState
          : mainSections
              .filter(hasContent)
              .map((section, index) =>
                sectionBlock(section, {
                  className: "mt-4 first:mt-0",
                  index: index + 1,
                }),
              )}
      </div>
    </>
  );

  const renderBasic3 = () => (
    <>
      {personalBlock()}
      <div className="flex gap-4 px-4 pb-4 pt-3">
        <div className="w-[42%] shrink-0 space-y-3">
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: secondary }}
          >
            {headingLabel(t.personal, "card")}
            {contactIconGrid(false)}
          </div>
          {sidebarSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                kind: "card",
                className: "rounded-xl p-3",
                index: index + 1,
              }),
            )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          {mainSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                className: "mt-3 first:mt-0",
                index: index + 1,
              }),
            )}
        </div>
      </div>
    </>
  );

  const renderModern2 = () => (
    <div className="flex h-full">
      <aside className="w-[40%] shrink-0 px-4 py-5">
        {personalBlock()}
        {contactSection(false, "accentRule")}
        {sidebarSections
          .filter(hasContent)
          .map((section, index) =>
            sectionBlock(section, {
              className: "mt-4",
              index: index + 1,
            }),
          )}
      </aside>
      <div className="min-w-0 flex-1 px-5 py-5">
        {mainSections
          .filter(hasContent)
          .map((section, index) =>
            sectionBlock(section, {
              className: "mt-4 first:mt-0",
              index: index + 1,
            }),
          )}
      </div>
    </div>
  );

  const renderModern4 = () => (
    <>
      {personalBlock()}
      <div className="flex gap-5 px-5 pb-5 pt-4">
        <div className="min-w-0 flex-1 space-y-4">
          {mainSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                className: "mt-4 first:mt-0",
                index: index + 1,
              }),
            )}
        </div>
        <div className="w-[38%] shrink-0 space-y-4">
          {sidebarSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                className: "mt-4 first:mt-0",
                index: index + 1,
              }),
            )}
        </div>
      </div>
    </>
  );

  const renderCreative = () => (
    <>
      {personalBlock()}
      <div className="flex gap-5 px-5 pb-5 pt-4">
        <div className="w-[33%] shrink-0 space-y-4">
          {contactSection(false, "leftBorder", "mt-0")}
          {sidebarSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                className: "mt-4 first:mt-0",
                index: index + 1,
              }),
            )}
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          {/* Header đã hiển thị summary nên không lặp lại ở cột phải. */}
          {mainSections
            .filter((section) => section !== "summary")
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                className: "mt-4 first:mt-0",
                index: index + 1,
              }),
            )}
        </div>
      </div>
    </>
  );

  const renderFlexiblePage = () => {
    if (!flex) return renderSinglePage();
    const flexDark = flex.railTone === "dark" || flex.railTone === "accent";
    const railBg = flexDark ? accent : secondary;
    const railHeading = meta.railHeading ?? (flexDark ? "rail" : "railLight");
    const railCard = flex.railTone === "card";

    if (flex.railSide === "none" || flex.body === "single") {
      return (
        <>
          {personalBlock()}
          <div className="px-6 pb-6 pt-4">
            {allEmpty
              ? emptyState
              : mainSections
                  .filter(hasContent)
                  .map((section, index) =>
                    sectionBlock(section, {
                      className: "mt-4 first:mt-0",
                      index: index + 1,
                    }),
                  )}
          </div>
        </>
      );
    }

    const rail = (
      <aside
        className="shrink-0"
        style={{ width: flex.railWidth, backgroundColor: railBg }}
      >
        <div className={cn("px-4 py-5", flexDark ? "text-white" : "text-slate-800")}>
          {flex.railHeader && flexRailIdentity()}
          {sidebarSections
            .filter(hasContent)
            .map((section, index) =>
              sectionBlock(section, {
                dark: flexDark,
                kind: railCard ? "card" : railHeading,
                className: cn("mt-4", railCard && "rounded-xl bg-white/70 p-3"),
                index: index + 1,
              }),
            )}
        </div>
      </aside>
    );

    const main = (
      <div className="min-w-0 flex-1">
        {!flex.railHeader && personalBlock()}
        <div className="px-5 py-5">
          {allEmpty
            ? emptyState
            : mainSections
                .filter(hasContent)
                .map((section, index) =>
                  sectionBlock(section, {
                    className: "mt-4 first:mt-0",
                    index: index + 1,
                  }),
                )}
        </div>
      </div>
    );

    return (
      <div className="flex h-full">
        {flex.railSide === "left" ? (
          <>
            {rail}
            {main}
          </>
        ) : (
          <>
            {main}
            {rail}
          </>
        )}
      </div>
    );
  };

  const renderPage = () => {
    switch (design) {
      case "basic1":
      case "clarity":
      case "minimalism":
      case "elegant":
      case "pro1":
      case "modern6":
      case "impressive6":
      case "impressive2":
      case "ambitious":
        return renderRailPage();
      case "basic3":
        return renderBasic3();
      case "modern2":
        return renderModern2();
      case "modern4":
        return renderModern4();
      case "creative":
        return renderCreative();
      default:
        return FLEX[design] ? renderFlexiblePage() : renderSinglePage();
    }
  };

  const scaledWidth = CV_PAGE_WIDTH * scale;
  const scaledHeight = CV_PAGE_HEIGHT * scale;

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative mx-auto",
        fit === "contain"
          ? "flex h-full w-full items-center justify-center"
          : "w-full",
        className,
      )}
      style={
        fit === "none"
          ? { width: CV_PAGE_WIDTH, height: CV_PAGE_HEIGHT }
          : undefined
      }
    >
      {scale > 0 && (
        <div
          className={cn(
            "relative overflow-hidden bg-white",
            frame &&
              "rounded-2xl border border-line shadow-[0_4px_18px_rgba(15,23,42,0.08)]",
          )}
          style={{ width: scaledWidth, height: scaledHeight }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left text-ink"
            style={{
              width: CV_PAGE_WIDTH,
              height: CV_PAGE_HEIGHT,
              transform: `scale(${scale})`,
              fontFamily,
              fontSize: "10px",
              lineHeight: 1.5,
            }}
          >
            <div ref={contentRef} className="h-full w-full overflow-hidden">
              {renderPage()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Memo hoá để đổi trạng thái khác không phải vẽ lại toàn bộ tờ CV. */
export const CvPreview = memo(CvPreviewBase);
