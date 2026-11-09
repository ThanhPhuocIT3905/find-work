"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Calendar,
  Globe,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Kiểu dữ liệu                                                              */
/* -------------------------------------------------------------------------- */

export interface CoverLetterTemplate {
  code: string;
  name: string;
  tags: string[];
  colors: string[];
  accent: string;
  category: string;
  description: string;
}

export interface CoverLetterStyleOptions {
  accentColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  language: "vi" | "en";
  style?: "PROFESSIONAL" | "FORMAL" | "CONCISE" | "FRIENDLY";
  length?: "SHORT" | "STANDARD" | "DETAILED";
}

export interface CoverLetterPreviewData {
  fullName: string;
  position: string;
  companyName: string;
  email: string;
  phone: string;
  website: string;
  /** Địa chỉ của ứng viên, hiển thị trong khối liên hệ. */
  address: string;
  /** Địa chỉ công ty, dùng để điền vào phần đầu thư. */
  companyAddress?: string;
  photoUrl?: string;
}

export interface CoverLetterTemplateSelection {
  template: CoverLetterTemplate;
  options: CoverLetterStyleOptions;
  body: string;
}

export const DEFAULT_STYLE_OPTIONS: CoverLetterStyleOptions = {
  accentColor: "",
  fontFamily: "Inter",
  fontSize: 10,
  lineHeight: 1.5,
  language: "vi",
  style: "PROFESSIONAL",
  length: "STANDARD",
};

/* -------------------------------------------------------------------------- */
/*  10 mẫu cover letter theo bố cục TopCV                                     */
/* -------------------------------------------------------------------------- */

export const COVER_LETTER_TEMPLATES: CoverLetterTemplate[] = [
  {
    code: "tinh_te_2",
    name: "Tinh tế 2",
    tags: ["Chuyên Nghiệp", "Sáng Tạo"],
    colors: ["#1e3a8a", "#3b82f6", "#60a5fa"],
    accent: "#1e3a8a",
    category: "Chuyên nghiệp",
    description:
      "Ảnh chân dung bên trái, tên nổi bật và thanh liên hệ màu xanh đậm bên phải. Phù hợp ứng tuyển đa ngành.",
  },
  {
    code: "color_1",
    name: "Màu sắc 1",
    tags: ["Màu Sắc", "Sáng Tạo"],
    colors: ["#16a34a", "#22c55e", "#86efac"],
    accent: "#16a34a",
    category: "Sáng tạo",
    description:
      "Ảnh tròn và khối thông tin liên hệ màu xanh lá, bố cục thoáng, trẻ trung.",
  },
  {
    code: "chrome",
    name: "Chrome",
    tags: ["Màu Sắc", "Sáng Tạo"],
    colors: ["#2563eb", "#3b82f6", "#93c5fd"],
    accent: "#2563eb",
    category: "Sáng tạo",
    description:
      "Mô phỏng cửa sổ trình duyệt với thanh tab và địa chỉ, phù hợp ngành công nghệ.",
  },
  {
    code: "basic_3",
    name: "Basic 3",
    tags: ["Đơn Giản", "Màu Sắc"],
    colors: ["#f97316", "#2563eb", "#a78bfa"],
    accent: "#f97316",
    category: "Đơn giản",
    description:
      "Khối header tím nhạt, tên màu cam và hộp thông tin liên hệ riêng biệt.",
  },
  {
    code: "basic_2",
    name: "Basic 2",
    tags: ["Đơn Giản", "Thanh Lịch"],
    colors: ["#2563eb", "#3b82f6", "#1e40af"],
    accent: "#2563eb",
    category: "Đơn giản",
    description:
      "Tên lớn màu xanh, hai cột email/số điện thoại và ảnh tròn bên phải.",
  },
  {
    code: "delicate_1",
    name: "Tinh tế 1",
    tags: ["Chuyên Nghiệp", "Sáng Tạo"],
    colors: ["#3b82f6", "#60a5fa", "#93c5fd"],
    accent: "#3b82f6",
    category: "Chuyên nghiệp",
    description:
      "Họa tiết vòng tròn nhẹ, gạch chân màu xanh và chip liên hệ dạng viên thuốc.",
  },
  {
    code: "dev_2",
    name: "Lập trình viên 2",
    tags: ["Chuyên Nghiệp", "Sáng Tạo"],
    colors: ["#1e40af", "#2563eb", "#60a5fa"],
    accent: "#1e40af",
    category: "Công nghệ",
    description:
      "Ảnh vuông, nhãn vị trí dạng pill và danh sách liên hệ biểu tượng vuông.",
  },
  {
    code: "gradient_1",
    name: "Gradient 1",
    tags: ["Màu Sắc", "Thanh Lịch"],
    colors: ["#2563eb", "#a78bfa", "#f472b6"],
    accent: "#2563eb",
    category: "Sáng tạo",
    description:
      "Dải gradient màu sắc trên và dưới trang, ảnh vuông bo góc và liên hệ nền nhạt.",
  },
  {
    code: "fresher",
    name: "Fresher",
    tags: ["Thanh Lịch", "Trang Trọng"],
    colors: ["#2563eb", "#60a5fa", "#dbeafe"],
    accent: "#2563eb",
    category: "Trang trọng",
    description:
      "Nền lưới nhẹ, ảnh tròn và dải sóng màu xanh ở cuối trang. Phù hợp sinh viên mới tốt nghiệp.",
  },
  {
    code: "impressive_5",
    name: "Ấn Tượng 5",
    tags: ["Màu Sắc", "Sáng Tạo"],
    colors: ["#2563eb", "#3b82f6", "#93c5fd"],
    accent: "#2563eb",
    category: "Sáng tạo",
    description:
      "Hai dải màu dọc hai bên, ảnh nhỏ gọn và thông tin liên hệ căn phải.",
  },
];

/* -------------------------------------------------------------------------- */
/*  Nội dung chuẩn (theo mẫu TopCV)                                           */
/* -------------------------------------------------------------------------- */

const STANDARD_BODY_VI = `Kính gửi: Ông/Bà [Tên],

[Vị trí / Phòng ban]

[Tên Công Ty]

[Địa chỉ]

Ngày 08 tháng 11 năm 2026

Thư ứng tuyển [Vị trí công việc]

Thưa ông/bà [Tên],

Thông qua ..., tôi được biết Quý Công ty đang cần tuyển vị trí [Tên vị trí công việc]. Tôi mong muốn được thử sức mình trong môi trường làm việc hết sức năng động của Quý Công ty. Với trình độ và kinh nghiệm hiện có, tôi tự tin có thể đảm nhiệm tốt vai trò này tại công ty [Tên công ty].

Như đã đề cập trong hồ sơ đính kèm, tôi có nhiều kinh nghiệm làm việc với các công ty ... ở vị trí .... Vị trí này đã cho tôi.... [bạn viết ra những kinh nghiệm nổi trội phù hợp với vị trí ứng tuyển] với thành tích [bạn nêu thành tích tốt nhất bạn có được]. Ngoài ra, tôi còn có kinh nghiệm về ... trong suốt thời gian làm việc với công ty .... – chuyên kinh doanh các mặt hàng ... Là một trong nhiều sinh viên tốt nghiệp hàng đầu của trường Đại Học ..., tôi hoàn toàn tự tin với vốn kiến thức về lĩnh vực ... của mình.

Thêm vào đó, tôi có một năm kinh nghiệm làm việc cho một công ty kinh doanh ... ở vị trí ... sau khi tốt nghiệp. Tôi tin rằng đó là những nền tảng quý báu có thể giúp tôi hiểu rõ và đáp ứng tốt nhu cầu khách hàng của Quý Công ty.

Cám ơn ông/bà đã dành thời gian quý báu để xem xét thư xin việc này. Tôi rất mong ông/bà có thể sắp xếp một cuộc phỏng vấn trực tiếp gần đây nhất để tôi có thể trình bày rõ hơn về bản thân cũng như tìm hiểu thêm các yêu cầu chi tiết cho vị trí [Tên vị trí công việc] của [Tên công ty].

Trân trọng. Xin cảm ơn!

Nguyễn Văn A`;

const STANDARD_BODY_EN = `Dear [Hiring Manager],

[Position / Department]

[Company Name]

[Address]

November 08, 2026

Application for [Job Title]

Dear [Name],

I am writing to express my interest in the [Job Title] position at [Company Name]. With my background and experience, I am confident I can contribute effectively to your team and help the company achieve its goals.

As mentioned in my attached resume, I have worked with several companies in roles related to ... I have developed strong skills in ... and achieved ... In addition, I have experience in ... during my time at ... I am a top graduate of ... University and have a solid foundation in ...

Furthermore, I have one year of experience working for a business in ... after graduation. I believe this background will help me understand and meet your customers' needs effectively.

Thank you for taking the time to review my application. I would welcome the opportunity to discuss my qualifications further in an interview.

Sincerely,

Nguyễn Văn A`;

function fillPlaceholders(text: string, data: CoverLetterPreviewData): string {
  const company = data.companyName?.trim();
  const address = data.companyAddress?.trim() || data.address?.trim();
  const position = data.position?.trim();
  const fullName = data.fullName?.trim();

  return text
    .replaceAll("[Tên Công Ty]", company || "[Tên Công Ty]")
    .replaceAll("[Tên công ty]", company || "[Tên công ty]")
    .replaceAll("[Company Name]", company || "[Company Name]")
    .replaceAll("[Địa chỉ]", address || "[Địa chỉ]")
    .replaceAll("[Address]", address || "[Address]")
    .replaceAll("[Vị trí / Phòng ban]", position || "[Vị trí / Phòng ban]")
    .replaceAll("[Position / Department]", position || "[Position / Department]")
    .replaceAll("[Vị trí công việc]", position || "[Vị trí công việc]")
    .replaceAll("[Tên vị trí công việc]", position || "[Tên vị trí công việc]")
    .replaceAll("[Job Title]", position || "[Job Title]")
    .replaceAll("Nguyễn Văn A", fullName || "Nguyễn Văn A");
}

export function buildStandardCoverLetterBody(
  language: "vi" | "en",
  data: CoverLetterPreviewData,
): string {
  return fillPlaceholders(
    language === "en" ? STANDARD_BODY_EN : STANDARD_BODY_VI,
    data,
  );
}

/* -------------------------------------------------------------------------- */
/*  Thành phần dùng chung                                                     */
/* -------------------------------------------------------------------------- */

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

interface FrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Khung trang A4 tỉ lệ 559x842. Việc thu nhỏ được điều khiển bằng CSS
 * (`.cl-letter-frame` + `--letter-scale`) để không phụ thuộc JS.
 */
function LetterFrame({ children, className = "" }: FrameProps) {
  return (
    <div className={`cl-letter-frame ${className}`}>
      <div className="cl-letter-page">{children}</div>
    </div>
  );
}

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "NA"
  );
}

interface AvatarProps {
  data: CoverLetterPreviewData;
  size: number;
  radius?: number | string;
  className?: string;
}

function Avatar({ data, size, radius = "9999px", className = "" }: AvatarProps) {
  const photo = data.photoUrl?.trim();
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: radius,
    backgroundImage: photo ? `url("${photo}")` : undefined,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundColor: photo ? undefined : "#e2e8f0",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden text-slate-500 ${className}`}
      style={style}
    >
      {!photo && (
        <span style={{ fontSize: size * 0.3, fontWeight: 700 }}>
          {initials(data.fullName)}
        </span>
      )}
    </div>
  );
}

interface ContactRowProps {
  icon: LucideIcon;
  value: string;
  accent?: string;
  variant?: "circle" | "square" | "outline" | "light" | "onDark";
}

function ContactRow({
  icon: Icon,
  value,
  accent = "#2563eb",
  variant = "circle",
}: ContactRowProps) {
  if (variant === "onDark") {
    return (
      <div className="flex items-center gap-1.5 text-[8px] leading-tight text-white/90">
        <Icon size={9} className="shrink-0 text-white/80" />
        <span className="truncate">{value}</span>
      </div>
    );
  }

  if (variant === "outline") {
    return (
      <div className="flex items-center gap-1.5 text-[8px] leading-tight text-slate-600">
        <Icon size={9} className="shrink-0 text-slate-500" />
        <span className="truncate">{value}</span>
      </div>
    );
  }

  if (variant === "light") {
    return (
      <div className="flex items-center gap-1.5 text-[8px] leading-tight text-slate-600">
        <span
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px]"
          style={{ backgroundColor: `${accent}1f`, color: accent }}
        >
          <Icon size={8} />
        </span>
        <span className="truncate">{value}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-[8px] leading-tight text-slate-600">
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center text-white ${
          variant === "square" ? "rounded-[3px]" : "rounded-full"
        }`}
        style={{ backgroundColor: accent }}
      >
        <Icon size={8} />
      </span>
      <span className="truncate">{value}</span>
    </div>
  );
}

interface BodyProps {
  body: string;
  options: CoverLetterStyleOptions;
  className?: string;
}

function LetterBody({ body, options, className = "" }: BodyProps) {
  return (
    <div
      className={`whitespace-pre-line text-slate-700 ${className}`}
      style={{
        fontFamily: options.fontFamily,
        fontSize: options.fontSize,
        lineHeight: options.lineHeight,
      }}
    >
      {body}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  10 bố cục template                                                        */
/* -------------------------------------------------------------------------- */

interface TemplateProps {
  data: CoverLetterPreviewData;
  body: string;
  options: CoverLetterStyleOptions;
}

function TinhTe2({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="flex items-stretch">
        <Avatar data={data} size={132} radius={0} />
        <div className="flex min-w-0 flex-1 flex-col justify-center px-5">
          <h1
            className="text-[22px] font-extrabold uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <p
            className="mt-1 text-[12px] font-medium uppercase tracking-wide"
            style={{ color: accent }}
          >
            {data.position}
          </p>
        </div>
        <div
          className="flex w-[132px] shrink-0 flex-col justify-center gap-2 px-2 py-4 text-white"
          style={{ backgroundColor: accent }}
        >
          <ContactRow icon={Phone} value={data.phone} variant="onDark" />
          <ContactRow icon={Mail} value={data.email} variant="onDark" />
          <ContactRow icon={Globe} value={data.website} variant="onDark" />
          <ContactRow icon={MapPin} value={data.address} variant="onDark" />
        </div>
      </div>
      <div className="flex-1 px-8 py-6">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

function MauSac1({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="min-h-full bg-white px-8 py-7">
      <div className="flex items-start gap-6">
        <Avatar data={data} size={100} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[13px] font-bold" style={{ color: accent }}>
            Thông tin liên hệ
          </h2>
          <div
            className="mt-1 h-0.5 w-12 rounded-full"
            style={{ backgroundColor: accent }}
          />
          <div className="mt-2 space-y-1.5">
            <ContactRow icon={Calendar} value="02/02/1999" accent={accent} />
            <ContactRow icon={Phone} value={data.phone} accent={accent} />
            <ContactRow icon={Mail} value={data.email} accent={accent} />
            <ContactRow icon={Globe} value={data.website} accent={accent} />
            <ContactRow icon={MapPin} value={data.address} accent={accent} />
          </div>
        </div>
      </div>
      <div className="mt-5">
        <h1 className="text-[24px] font-bold uppercase text-slate-900">
          {data.fullName}
        </h1>
        <p className="text-[15px] text-slate-500">{data.position}</p>
      </div>
      <div className="mt-7">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

function Chrome({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div
      className="min-h-full p-3"
      style={{
        backgroundColor: "#eaf4ff",
        backgroundImage:
          "linear-gradient(#dbeafe 1px, transparent 1px), linear-gradient(90deg, #dbeafe 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      <div className="overflow-hidden rounded-t-xl border border-slate-300 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          <span className="h-2 w-2 rounded-full bg-yellow-400" />
          <span className="h-2 w-2 rounded-full bg-green-400" />
          <div className="ml-2 flex items-center gap-1 rounded-t-md bg-white px-3 py-1 text-[7px] text-slate-600">
            Curriculum Vitae <span className="ml-1 text-slate-400">×</span>
          </div>
        </div>
        <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-1 text-[7px] text-slate-500">
          <span>‹</span>
          <span>›</span>
          <span>⟳</span>
          <div className="flex-1 rounded-full bg-slate-100 px-2 py-0.5">
            Digital_Marketing
          </div>
        </div>
        <div className="p-4">
          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <div className="flex items-center gap-4">
              <Avatar data={data} size={84} />
              <div className="min-w-0">
                <h1 className="text-[20px] font-bold" style={{ color: accent }}>
                  {data.fullName}
                </h1>
                <p className="text-[11px] font-medium" style={{ color: accent }}>
                  {data.position}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1">
                  <ContactRow icon={Calendar} value="25/08/1998" variant="outline" />
                  <ContactRow icon={Phone} value={data.phone} variant="outline" />
                  <ContactRow icon={Mail} value={data.email} variant="outline" />
                  <ContactRow icon={Globe} value={data.website} variant="outline" />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <LetterBody body={body} options={options} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Basic3({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  const secondary = "#2563eb";
  return (
    <div className="min-h-full bg-white px-7 py-6">
      <div className="flex items-center gap-6 rounded-[22px] bg-[#f3e8ff] px-6 py-5">
        <Avatar data={data} size={92} />
        <div className="min-w-0">
          <h1
            className="text-[22px] font-extrabold uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <p
            className="mt-1 text-[13px] font-semibold"
            style={{ color: secondary }}
          >
            {data.position}
          </p>
        </div>
      </div>
      <div className="mt-5 flex gap-5">
        <div className="w-[170px] shrink-0 rounded-[20px] bg-[#f3e8ff] p-3">
          <div
            className="rounded-full px-3 py-1 text-center text-[10px] font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            Thông tin liên hệ
          </div>
          <div className="mt-3 space-y-2">
            <ContactRow icon={Calendar} value="02/02/1999" accent={accent} />
            <ContactRow icon={Phone} value={data.phone} accent={accent} />
            <ContactRow icon={Mail} value={data.email} accent={accent} />
            <ContactRow icon={Globe} value={data.website} accent={accent} />
            <ContactRow icon={MapPin} value={data.address} accent={accent} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <LetterBody body={body} options={options} />
        </div>
      </div>
    </div>
  );
}

function Basic2({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="min-h-full bg-white px-8 py-8">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h1
            className="text-[34px] font-black uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <p
            className="mt-1 text-[18px] font-semibold uppercase"
            style={{ color: accent }}
          >
            {data.position}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-6">
            <div className="border-l-4 pl-3" style={{ borderColor: accent }}>
              <p className="text-[11px] font-bold" style={{ color: accent }}>
                Email
              </p>
              <p className="text-[11px] text-slate-600">{data.email}</p>
            </div>
            <div className="border-l-4 pl-3" style={{ borderColor: accent }}>
              <p className="text-[11px] font-bold" style={{ color: accent }}>
                Số điện thoại
              </p>
              <p className="text-[11px] text-slate-600">{data.phone}</p>
            </div>
          </div>
        </div>
        <Avatar data={data} size={118} />
      </div>
      <div className="mt-10">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

function Delicate1({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="relative min-h-full overflow-hidden bg-white px-8 py-8">
      <div className="pointer-events-none absolute -right-10 top-0 h-48 w-48 rounded-full border-[18px] border-[#eff6ff]" />
      <div className="pointer-events-none absolute right-6 top-6 h-28 w-28 rounded-full border-[14px] border-[#eff6ff]" />
      <div className="relative flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h1
            className="text-[28px] font-extrabold uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <p
            className="mt-1 text-[15px] font-semibold uppercase"
            style={{ color: accent }}
          >
            {data.position}
          </p>
          <div
            className="mt-2 h-1 w-16 rounded-full"
            style={{ backgroundColor: accent }}
          />
        </div>
        <Avatar data={data} size={98} className="ring-8 ring-[#eff6ff]" />
      </div>
      <div className="relative mt-6 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[10px] text-slate-700">
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: accent }}
          >
            <Phone size={10} />
          </span>
          {data.phone}
        </div>
        <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[10px] text-slate-700">
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: accent }}
          >
            <Mail size={10} />
          </span>
          {data.email}
        </div>
      </div>
      <div className="relative mt-10">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

function Dev2({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="min-h-full bg-white px-8 py-7">
      <div className="flex items-start gap-5">
        <Avatar data={data} size={104} radius={10} />
        <div className="w-2.5 self-stretch rounded-full bg-[#dbeafe]" />
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[8px] font-semibold text-slate-600">
            <span
              className="flex h-4 w-4 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: accent }}
            >
              <ArrowRight size={9} />
            </span>
            {data.position} <span className="text-slate-400">•</span> Developer
          </span>
          <h1
            className="mt-2 text-[22px] font-extrabold uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <div className="mt-3 space-y-1.5">
            <ContactRow
              icon={Mail}
              value={data.email}
              accent={accent}
              variant="square"
            />
            <ContactRow
              icon={Phone}
              value={data.phone}
              accent={accent}
              variant="square"
            />
            <ContactRow
              icon={MapPin}
              value={data.address}
              accent={accent}
              variant="square"
            />
          </div>
        </div>
      </div>
      <div className="mt-6">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

function Gradient1({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  const gradient =
    "linear-gradient(90deg,#f472b6,#a78bfa,#60a5fa,#22d3ee,#34d399,#fbbf24)";
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="h-2 shrink-0" style={{ backgroundImage: gradient }} />
      <div className="flex-1 px-8 py-7">
        <div className="flex items-start gap-6">
          <Avatar data={data} size={100} radius={12} />
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold" style={{ color: accent }}>
              {data.fullName}
            </h1>
            <p className="text-[15px]" style={{ color: accent }}>
              {data.position}
            </p>
            <div className="mt-3 space-y-1.5">
              <ContactRow
                icon={Mail}
                value={data.email}
                accent={accent}
                variant="light"
              />
              <ContactRow
                icon={Phone}
                value={data.phone}
                accent={accent}
                variant="light"
              />
              <ContactRow
                icon={Globe}
                value={data.website}
                accent={accent}
                variant="light"
              />
            </div>
          </div>
        </div>
        <div className="mt-6">
          <LetterBody body={body} options={options} />
        </div>
      </div>
      <div className="h-2 shrink-0" style={{ backgroundImage: gradient }} />
    </div>
  );
}

function Fresher({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div
      className="relative flex min-h-full flex-col overflow-hidden bg-white"
      style={{
        backgroundImage:
          "linear-gradient(#eaf2fb 1px, transparent 1px), linear-gradient(90deg, #eaf2fb 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      <div className="px-8 py-7">
        <div className="flex items-start gap-6">
          <Avatar data={data} size={110} />
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold text-slate-900">
              {data.fullName}
            </h1>
            <p
              className="mt-0.5 text-[14px] font-semibold uppercase"
              style={{ color: accent }}
            >
              {data.position}
            </p>
            <div className="mt-3 space-y-1.5">
              <ContactRow icon={Mail} value={data.email} variant="outline" />
              <ContactRow icon={Phone} value={data.phone} variant="outline" />
              <ContactRow icon={MapPin} value={data.address} variant="outline" />
            </div>
          </div>
        </div>
        <div className="mt-6">
          <LetterBody body={body} options={options} />
        </div>
      </div>
      <div className="mt-auto h-16 rounded-t-[100%] bg-[#dbeafe]" />
    </div>
  );
}

function Impressive5({ data, body, options }: TemplateProps) {
  const accent = options.accentColor;
  return (
    <div className="relative min-h-full bg-white px-10 py-8">
      <div
        className="absolute inset-y-0 left-0 w-1.5"
        style={{ backgroundColor: accent }}
      />
      <div
        className="absolute inset-y-0 right-0 w-1.5"
        style={{ backgroundColor: accent }}
      />
      <div className="flex items-start gap-4">
        <Avatar data={data} size={78} radius={6} />
        <div className="min-w-0 flex-1">
          <h1
            className="text-[22px] font-bold uppercase leading-tight"
            style={{ color: accent }}
          >
            {data.fullName}
          </h1>
          <p
            className="mt-1 border-l-2 pl-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600"
            style={{ borderColor: accent }}
          >
            {data.position}
          </p>
        </div>
        <div className="max-w-[150px] text-right text-[8px] leading-relaxed text-slate-600">
          <p>Email: {data.email}</p>
          <p>Số điện thoại: {data.phone}</p>
          <p>Địa chỉ: {data.address}</p>
        </div>
      </div>
      <div className="mt-6">
        <LetterBody body={body} options={options} />
      </div>
    </div>
  );
}

const TEMPLATE_RENDERERS: Record<string, (props: TemplateProps) => ReactNode> = {
  tinh_te_2: TinhTe2,
  color_1: MauSac1,
  chrome: Chrome,
  basic_3: Basic3,
  basic_2: Basic2,
  delicate_1: Delicate1,
  dev_2: Dev2,
  gradient_1: Gradient1,
  fresher: Fresher,
  impressive_5: Impressive5,
};

export interface CoverLetterPreviewProps {
  template: CoverLetterTemplate;
  data: CoverLetterPreviewData;
  body: string;
  options: CoverLetterStyleOptions;
  frameClassName?: string;
  className?: string;
}

interface LetterPageProps {
  template: CoverLetterTemplate;
  data: CoverLetterPreviewData;
  body: string;
  options: CoverLetterStyleOptions;
}

/** Nội dung một trang A4 đầy đủ (595x842) theo mẫu đã chọn. */
function LetterPage({ template, data, body, options }: LetterPageProps) {
  const resolvedOptions: CoverLetterStyleOptions = {
    ...options,
    accentColor: options.accentColor || template.accent,
  };
  const renderer = TEMPLATE_RENDERERS[template.code] ?? TinhTe2;

  return (
    <div
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}
      className="overflow-hidden bg-white"
    >
      {renderer({ data, body, options: resolvedOptions })}
    </div>
  );
}

/**
 * Render một trang cover letter đầy đủ theo mẫu đã chọn.
 * Kích thước trang cố định 595x842 (A4), thu nhỏ bằng class khung.
 */
export function CoverLetterPreview({
  template,
  data,
  body,
  options,
  frameClassName = "",
  className = "",
}: CoverLetterPreviewProps) {
  return (
    <LetterFrame className={`${frameClassName} ${className}`.trim()}>
      <LetterPage
        template={template}
        data={data}
        body={body}
        options={options}
      />
    </LetterFrame>
  );
}

export interface CoverLetterThumbProps {
  template: CoverLetterTemplate;
  data: CoverLetterPreviewData;
  body: string;
  options: CoverLetterStyleOptions;
  className?: string;
}

/**
 * Ảnh thu nhỏ của một trang cover letter. Tự đo bề rộng khung để scale đúng
 * tỉ lệ A4, nhờ vậy card mẫu luôn vừa mọi kích thước màn hình.
 */
export function CoverLetterThumb({
  template,
  data,
  body,
  options,
  className = "",
}: CoverLetterThumbProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.38);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const update = () => {
      const width = node.clientWidth;
      if (width > 0) setScale(width / PAGE_WIDTH);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`cl-letter-thumb ${className}`.trim()}
      style={{ height: Math.round(PAGE_HEIGHT * scale) }}
    >
      <div
        className="cl-letter-page"
        style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        <LetterPage
          template={template}
          data={data}
          body={body}
          options={options}
        />
      </div>
    </div>
  );
}

export function getTemplateByCode(
  code: string,
): CoverLetterTemplate | undefined {
  return COVER_LETTER_TEMPLATES.find((template) => template.code === code);
}
