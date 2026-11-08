import type {
  CvDraft,
  CvEducationItem,
  CvExperienceItem,
  CvPersonalInfo,
  CvProjectItem,
  CvSkillItem,
} from "@/types/cv";

export type CvStyleSlug =
  | "don-gian"
  | "chuyen-nghiep"
  | "hien-dai"
  | "an-tuong"
  | "harvard"
  | "ats";

export type CvPositionSlug =
  | "kinh-doanh"
  | "lap-trinh-vien"
  | "ke-toan"
  | "marketing";

export type CvSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "projects"
  | "skills";

export type CvDesign =
  | "basic1"
  | "basic3"
  | "clarity"
  | "minimalism"
  | "elegant"
  | "formal"
  | "pro1"
  | "premium"
  | "modern1"
  | "modern2"
  | "modern4"
  | "modern6"
  | "impressive6"
  | "impressive2"
  | "ambitious"
  | "creative"
  | "senior"
  | "experts"
  | "default"
  | "defaultJunior";

export type CvHeadingStyle =
  | "accentRule"
  | "rule"
  | "bar"
  | "darkBar"
  | "pill"
  | "number"
  | "leftBorder"
  | "plain"
  | "card"
  | "band"
  | "rail"
  | "railLight"
  | "railBox";

export type CvBodyLayout = "single" | "timeline" | "sidebar" | "twoCol";
export type CvSkillStyle =
  | "chips"
  | "inline"
  | "bars"
  | "grid"
  | "tags"
  | "text";

export interface CvTemplateMeta {
  code: string;
  name: string;
  description: string;
  style: CvStyleSlug;
  /** Bố cục chi tiết, dùng chung giữa bản xem trước và bản PDF. */
  design: CvDesign;
  layout: CvBodyLayout;
  heading: CvHeadingStyle;
  railHeading?: CvHeadingStyle;
  skills: CvSkillStyle;
  sectionOrder: CvSectionKey[];
  sidebarSections?: CvSectionKey[];
  accentColor: string;
  secondaryColor?: string;
  serif?: boolean;
  positions: CvPositionSlug[];
  badge?: "Mới" | "Phổ biến" | "ATS";
}

export const CV_STYLE_OPTIONS: { slug: CvStyleSlug; label: string }[] = [
  { slug: "don-gian", label: "Đơn giản" },
  { slug: "chuyen-nghiep", label: "Chuyên nghiệp" },
  { slug: "hien-dai", label: "Hiện đại" },
  { slug: "an-tuong", label: "Ấn tượng" },
  { slug: "harvard", label: "Harvard" },
  { slug: "ats", label: "ATS" },
];

export const CV_POSITION_OPTIONS: { slug: CvPositionSlug; label: string }[] = [
  { slug: "kinh-doanh", label: "Nhân viên kinh doanh" },
  { slug: "lap-trinh-vien", label: "Lập trình viên" },
  { slug: "ke-toan", label: "Nhân viên kế toán" },
  { slug: "marketing", label: "Chuyên viên marketing" },
];

/**
 * 20 mẫu CV lấy đúng bộ mẫu tiếng Việt đang hiển thị trên TopCV
 * (https://www.topcv.vn/mau-cv): Đơn giản, Chuyên nghiệp, Hiện đại, Ấn tượng,
 * Harvard và ATS. Mã `code` giữ nguyên mã của TopCV để dễ đối chiếu.
 */
export const CV_TEMPLATES: CvTemplateMeta[] = [
  {
    code: "basic_1_v2",
    name: "CV Basic 1",
    description:
      "Cột trái xám đậm chứa ảnh, thông tin cá nhân và kỹ năng; cột phải là dải tên xám và nội dung chính.",
    style: "don-gian",
    design: "basic1",
    layout: "sidebar",
    heading: "darkBar",
    railHeading: "rail",
    skills: "text",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["summary", "skills"],
    accentColor: "#6b7280",
    secondaryColor: "#4b5563",
    positions: ["kinh-doanh", "ke-toan"],
  },
  {
    code: "basic_3_v2",
    name: "CV Basic 3",
    description:
      "Các khối màu xanh bạc hà bo tròn, tiêu đề cam nổi bật, bố cục hai cột mềm mại và dễ đọc.",
    style: "don-gian",
    design: "basic3",
    layout: "twoCol",
    heading: "card",
    railHeading: "card",
    skills: "tags",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["summary", "skills"],
    accentColor: "#e07b39",
    secondaryColor: "#dff1e4",
    positions: ["marketing", "kinh-doanh"],
    badge: "Mới",
  },
  {
    code: "clarity",
    name: "CV Clarity",
    description:
      "Cột trái xám nhạt với ảnh chân dung, cột phải dùng thanh tiêu đề đen đậm — rõ ràng và hiện đại.",
    style: "don-gian",
    design: "clarity",
    layout: "sidebar",
    heading: "bar",
    railHeading: "railBox",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#2e2e2e",
    secondaryColor: "#e8e8e8",
    positions: ["ke-toan", "marketing"],
  },
  {
    code: "minimalism_v2",
    name: "CV Tối giản 2",
    description:
      "Nền trắng, cột trái navy đậm, tên lớn với thanh kẻ dọc. Tối giản nhưng vẫn có điểm nhấn mạnh.",
    style: "don-gian",
    design: "minimalism",
    layout: "sidebar",
    heading: "leftBorder",
    railHeading: "rail",
    skills: "text",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["skills"],
    accentColor: "#263a4d",
    positions: ["lap-trinh-vien", "ke-toan"],
    badge: "Phổ biến",
  },
  {
    code: "elegant",
    name: "CV Thanh lịch",
    description:
      "Sắc đỏ rượu vang thanh lịch, cột trái xám nhạt, kinh nghiệm dạng dòng thời gian tinh tế.",
    style: "chuyen-nghiep",
    design: "elegant",
    layout: "timeline",
    heading: "accentRule",
    railHeading: "railLight",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#b82a38",
    secondaryColor: "#f3f4f6",
    serif: true,
    positions: ["kinh-doanh", "marketing"],
    badge: "Phổ biến",
  },
  {
    code: "formal",
    name: "CV Trang trọng",
    description:
      "Thanh liên hệ màu san hô, khối tên nền kem và ảnh chân dung bên phải; kinh nghiệm chia cột ngày tháng.",
    style: "chuyen-nghiep",
    design: "formal",
    layout: "timeline",
    heading: "accentRule",
    skills: "grid",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#e0695a",
    secondaryColor: "#f7efe7",
    positions: ["kinh-doanh", "ke-toan"],
  },
  {
    code: "pro_1_v2",
    name: "CV Chuyên nghiệp 1",
    description:
      "Cột trái nâu nhạt liền mạch với ảnh và thông tin, cột phải là nội dung chuyên nghiệp, trang trọng.",
    style: "chuyen-nghiep",
    design: "pro1",
    layout: "sidebar",
    heading: "accentRule",
    railHeading: "railLight",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#6b4e37",
    secondaryColor: "#e8dccf",
    positions: ["kinh-doanh", "ke-toan"],
  },
  {
    code: "premium_v2",
    name: "CV Cao cấp",
    description:
      "Dải đen sang trọng với ảnh tròn, tiêu đề mục đánh số thứ tự — chuẩn mực cho vị trí cấp cao.",
    style: "chuyen-nghiep",
    design: "premium",
    layout: "single",
    heading: "number",
    skills: "chips",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#111111",
    positions: ["kinh-doanh", "marketing"],
    badge: "Phổ biến",
  },
  {
    code: "modern_1_v2",
    name: "CV Hiện đại 1",
    description:
      "Ảnh tròn góc trái, tên đỏ có thanh nhấn dọc, liên hệ chia hai cột với biểu tượng gọn gàng.",
    style: "hien-dai",
    design: "modern1",
    layout: "single",
    heading: "accentRule",
    skills: "text",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#a94a4b",
    positions: ["marketing", "lap-trinh-vien"],
  },
  {
    code: "modern_2_v2",
    name: "CV Hiện đại 2",
    description:
      "Hai cột trắng hồng, ảnh tròn và tên hồng nổi bật bên trái; kỹ năng hiển thị dạng thanh trình độ.",
    style: "hien-dai",
    design: "modern2",
    layout: "twoCol",
    heading: "accentRule",
    skills: "bars",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["skills"],
    accentColor: "#ef476f",
    positions: ["marketing", "kinh-doanh"],
    badge: "Phổ biến",
  },
  {
    code: "modern_4_v2",
    name: "CV Hiện đại 4",
    description:
      "Khối header vàng hổ phách nổi bật, ảnh bên trái, thông tin liên hệ dạng hàng ngang, thân hai cột.",
    style: "hien-dai",
    design: "modern4",
    layout: "twoCol",
    heading: "accentRule",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#d99a2b",
    secondaryColor: "#f0b043",
    positions: ["kinh-doanh", "marketing"],
    badge: "Mới",
  },
  {
    code: "modern_6_v2",
    name: "CV Hiện đại 6",
    description:
      "Cột trái xám nhạt 40% với ảnh, tên và kỹ năng; cột phải rộng rãi cho mục tiêu và kinh nghiệm.",
    style: "hien-dai",
    design: "modern6",
    layout: "sidebar",
    heading: "accentRule",
    railHeading: "railLight",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#7a415a",
    secondaryColor: "#f3f4f6",
    positions: ["marketing", "lap-trinh-vien"],
  },
  {
    code: "impressive_6_v2",
    name: "CV Ấn tượng 6",
    description:
      "Cột trái nâu mận đậm với ảnh tròn, tiêu đề mục dạng viên thuốc viền mảnh đầy cá tính.",
    style: "an-tuong",
    design: "impressive6",
    layout: "sidebar",
    heading: "pill",
    railHeading: "rail",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#574040",
    positions: ["marketing", "kinh-doanh"],
    badge: "Mới",
  },
  {
    code: "onepage_impressive_2_v2",
    name: "CV Ấn tượng 2",
    description:
      "Cột trái xanh rêu đậm chiếm 38%, ảnh lớn, kỹ năng dạng thanh; cột phải tối giản cho học vấn và kinh nghiệm.",
    style: "an-tuong",
    design: "impressive2",
    layout: "sidebar",
    heading: "accentRule",
    railHeading: "rail",
    skills: "bars",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["summary", "skills"],
    accentColor: "#505c50",
    positions: ["lap-trinh-vien", "marketing"],
  },
  {
    code: "ambitious",
    name: "CV Tham vọng",
    description:
      "Cột trái xanh rêu than chì, tiêu đề vàng hổ phách, ảnh chân dung lớn — mạnh mẽ và đầy tham vọng.",
    style: "an-tuong",
    design: "ambitious",
    layout: "sidebar",
    heading: "accentRule",
    railHeading: "rail",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#ec8f00",
    secondaryColor: "#4b5346",
    positions: ["kinh-doanh", "marketing"],
  },
  {
    code: "creative",
    name: "CV Sáng tạo",
    description:
      "Header chuyển sắc xám xanh với ảnh tròn lớn, tên serif thanh thoát, thân bài hai cột sáng tạo.",
    style: "an-tuong",
    design: "creative",
    layout: "twoCol",
    heading: "leftBorder",
    railHeading: "leftBorder",
    skills: "chips",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#7c8798",
    secondaryColor: "#b8c0b3",
    serif: true,
    positions: ["marketing", "lap-trinh-vien"],
    badge: "Mới",
  },
  {
    code: "senior_v2",
    name: "CV Senior",
    description:
      "Chuẩn Harvard một cột: tên căn giữa, chữ có chân, đường kẻ mảnh và hoàn toàn không màu mè.",
    style: "harvard",
    design: "senior",
    layout: "single",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#111111",
    serif: true,
    positions: ["marketing", "kinh-doanh"],
    badge: "Phổ biến",
  },
  {
    code: "experts",
    name: "CV Chuyên gia",
    description:
      "Tên lớn bên trái, liên hệ hai cột bên phải, kinh nghiệm có đường dòng thời gian và gạch đầu dòng.",
    style: "harvard",
    design: "experts",
    layout: "timeline",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "experience", "education", "skills", "projects"],
    accentColor: "#111111",
    positions: ["kinh-doanh", "ke-toan"],
  },
  {
    code: "default_v2",
    name: "CV Tiêu chuẩn",
    description:
      "Mẫu ATS tiêu chuẩn: một cột, ảnh nhỏ góc trái, tiêu đề gạch chân đen, tối ưu cho hệ thống lọc hồ sơ.",
    style: "ats",
    design: "default",
    layout: "single",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#111111",
    positions: ["lap-trinh-vien", "ke-toan"],
    badge: "ATS",
  },
  {
    code: "default_junior",
    name: "CV Tiêu chuẩn (ít kinh nghiệm)",
    description:
      "Bản ATS dành cho ứng viên mới: ảnh tròn, tiêu đề căn giữa, học vấn và hoạt động được ưu tiên.",
    style: "ats",
    design: "defaultJunior",
    layout: "single",
    heading: "band",
    skills: "grid",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#111111",
    positions: ["marketing", "kinh-doanh"],
    badge: "ATS",
  },
];

/** Mã mẫu cũ được ánh xạ sang mẫu TopCV gần nhất để CV đã lưu vẫn mở đúng. */
const LEGACY_TEMPLATE_MAP: Record<string, string> = {
  harvard: "senior_v2",
  "harvard-ats": "default_v2",
  minimal: "minimalism_v2",
  "don-gian": "basic_1_v2",
  professional: "pro_1_v2",
  "chuyen-nghiep-dam": "premium_v2",
  "chuyen-nghiep-timeline": "elegant",
  "chuyen-nghiep-cot": "modern_2_v2",
  modern: "modern_1_v2",
  "hien-dai-sidebar": "modern_6_v2",
  "hien-dai-toi": "modern_4_v2",
  "an-tuong": "impressive_6_v2",
  "an-tuong-mau": "creative",
  "ats-chuan": "default_v2",
  "ats-gon": "default_junior",
  student: "basic_3_v2",
  business: "ambitious",
  it: "modern_2_v2",
  "ke-toan": "clarity",
  marketing: "creative",
};

export const DEFAULT_CV_TEMPLATE = CV_TEMPLATES.find(
  (item) => item.code === "default_v2",
)!;

export function getCvTemplate(code?: string | null): CvTemplateMeta {
  const direct = CV_TEMPLATES.find((item) => item.code === code);
  if (direct) return direct;
  const legacy = code ? LEGACY_TEMPLATE_MAP[code] : undefined;
  return (
    CV_TEMPLATES.find((item) => item.code === legacy) ?? DEFAULT_CV_TEMPLATE
  );
}

export function isCvTemplateCode(code?: string | null): boolean {
  return Boolean(code && CV_TEMPLATES.some((item) => item.code === code));
}

export function styleLabel(slug: CvStyleSlug): string {
  return (
    CV_STYLE_OPTIONS.find((item) => item.slug === slug)?.label ?? "Hiện đại"
  );
}

export function templatesByStyle(style?: CvStyleSlug): CvTemplateMeta[] {
  return style
    ? CV_TEMPLATES.filter((item) => item.style === style)
    : CV_TEMPLATES;
}

export function templatesByPosition(
  position?: CvPositionSlug,
): CvTemplateMeta[] {
  return position
    ? CV_TEMPLATES.filter((item) => item.positions.includes(position))
    : CV_TEMPLATES;
}

/** Nội dung mẫu dùng để render thumbnail và trang thư viện mẫu CV. */
export function sampleDraft(meta: CvTemplateMeta): CvDraft {
  return {
    name: `CV ${meta.name}`,
    templateCode: meta.code,
    accentColor: meta.accentColor,
    fontFamily: meta.serif ? "Georgia" : "Nunito Sans",
    targetPosition: "Chuyên viên Marketing",
    targetCategory: "Marketing / Truyền thông",
    language: "vi",
    personalInfo: {
      fullName: "Nguyễn Minh Anh",
      email: "minhanh.nguyen@gmail.com",
      phone: "0912 345 678",
      address: "Cầu Giấy, Hà Nội",
      avatarUrl: "",
      linkedin: "linkedin.com/in/minhanh",
      website: "minhanh.design",
      desiredPosition: "Chuyên viên Marketing",
      summary:
        "Chuyên viên marketing 4 năm kinh nghiệm về content và performance marketing. Đã dẫn dắt 12 chiến dịch đa kênh cho doanh nghiệp B2B, tăng 38% lượng đăng ký tư vấn và tối ưu 22% chi phí trên mỗi lead. Thế mạnh: xây dựng chiến lược nội dung, chạy quảng cáo đa nền tảng và phối hợp nhóm đa chức năng.",
    },
    experiences: [
      {
        company: "Công ty Cổ phần An Phát",
        position: "Chuyên viên Marketing",
        startDate: "03/2023",
        endDate: "",
        current: true,
        description:
          "- Xây dựng kế hoạch nội dung đa kênh, tăng 38% lượng đăng ký tư vấn.\n- Quản lý ngân sách quảng cáo 400 triệu/tháng, tối ưu CPL giảm 22%.\n- Phối hợp 4 nhóm để triển khai 12 chiến dịch ra mắt sản phẩm đúng hạn.",
      },
      {
        company: "Agency Sao Việt",
        position: "Content Executive",
        startDate: "06/2021",
        endDate: "02/2023",
        current: false,
        description:
          "- Viết và biên tập hơn 300 bài cho 8 thương hiệu khách hàng.\n- Chạy chiến dịch ra mắt sản phẩm đạt 1,2 triệu lượt hiển thị hữu cơ.\n- Theo dõi và báo cáo hiệu quả nội dung theo tuần cho khách hàng.",
      },
      {
        company: "Công ty TNHH Truyền thông Minh Việt",
        position: "Marketing Intern",
        startDate: "07/2020",
        endDate: "05/2021",
        current: false,
        description:
          "- Hỗ trợ sản xuất nội dung Facebook, Instagram và website.\n- Tổng hợp dữ liệu chiến dịch, chuẩn bị báo cáo tháng cho trưởng nhóm.",
      },
    ],
    educations: [
      {
        school: "Đại học Kinh tế Quốc dân",
        degree: "Cử nhân",
        major: "Quản trị Marketing",
        startDate: "2017",
        endDate: "2021",
        description: "GPA 3.4/4.0 — Học bổng khuyến khích học tập 2 năm liên tiếp.",
      },
    ],
    projects: [
      {
        name: "Chiến dịch “Sống khỏe mỗi ngày”",
        role: "Trưởng nhóm nội dung",
        startDate: "01/2024",
        endDate: "05/2024",
        description:
          "- Điều phối 6 thành viên, sản xuất 40 video ngắn.\n- Đạt 2,4 triệu lượt xem hữu cơ và 8.000 lượt đăng ký mới.",
        technologies: "Facebook Ads, Google Analytics, Canva",
        link: "",
      },
      {
        name: "Website thương hiệu An Phát",
        role: "Content Lead",
        startDate: "08/2023",
        endDate: "12/2023",
        description:
          "- Xây dựng cấu trúc nội dung 12 trang sản phẩm và 30 bài blog chuẩn SEO.\n- Tăng 45% lưu lượng truy cập hữu cơ sau 4 tháng.",
        technologies: "WordPress, SEO, Google Search Console",
        link: "",
      },
    ],
    skills: [
      { name: "SEO Content", level: "Thành thạo", category: "technical" },
      { name: "Google Ads", level: "Khá", category: "technical" },
      { name: "Facebook Ads", level: "Thành thạo", category: "technical" },
      { name: "Phân tích dữ liệu", level: "Khá", category: "technical" },
      { name: "Google Analytics", level: "Khá", category: "technical" },
      { name: "Canva", level: "Thành thạo", category: "technical" },
      { name: "Giao tiếp", level: "", category: "soft" },
      { name: "Làm việc nhóm", level: "", category: "soft" },
    ],
  };
}

export type CvSampleLanguage = "vi" | "en";

export interface CvSampleContent {
  targetPosition: string;
  targetCategory: string;
  personalInfo: CvPersonalInfo;
  experiences: CvExperienceItem[];
  educations: CvEducationItem[];
  projects: CvProjectItem[];
  skills: CvSkillItem[];
}

/** Kỹ năng mềm dùng lại cho mọi vị trí để nội dung mẫu gọn và dễ đọc. */
const SOFT_SKILLS_VI: CvSkillItem[] = [
  { name: "Giao tiếp", level: "", category: "soft" },
  { name: "Làm việc nhóm", level: "", category: "soft" },
];

const SOFT_SKILLS_EN: CvSkillItem[] = [
  { name: "Communication", level: "", category: "soft" },
  { name: "Teamwork", level: "", category: "soft" },
];

function emptyInfo(overrides: Partial<CvPersonalInfo>): CvPersonalInfo {
  return {
    fullName: "",
    email: "",
    phone: "",
    address: "",
    avatarUrl: "",
    linkedin: "",
    website: "",
    desiredPosition: "",
    summary: "",
    ...overrides,
  };
}

/**
 * Nội dung CV mẫu gợi ý theo vị trí ứng tuyển, dùng cho hộp thoại
 * "Bạn muốn tạo CV từ?" giống các nền tảng tạo CV phổ biến.
 * Mỗi vị trí có bản tiếng Việt và tiếng Anh.
 */
const SAMPLE_CONTENT: Record<
  CvPositionSlug,
  Record<CvSampleLanguage, CvSampleContent>
> = {
  "kinh-doanh": {
    vi: {
      targetPosition: "Nhân viên kinh doanh",
      targetCategory: "Kinh doanh / Bán hàng",
      personalInfo: emptyInfo({
        fullName: "Trần Quốc Hưng",
        desiredPosition: "Nhân viên kinh doanh",
        email: "quochung.tran@gmail.com",
        phone: "0987 654 321",
        address: "Thanh Xuân, Hà Nội",
        linkedin: "linkedin.com/in/quochung",
        summary:
          "Nhân viên kinh doanh 3 năm kinh nghiệm B2B, từng đạt 128% chỉ tiêu năm 2025 và xây dựng mạng lưới hơn 200 khách hàng doanh nghiệp. Thế mạnh: tư vấn giải pháp, đàm phán hợp đồng và chăm sóc khách hàng dài hạn.",
      }),
      experiences: [
        {
          company: "Công ty Cổ phần Nội thất HLT",
          position: "Nhân viên kinh doanh",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Tư vấn và chốt 45 hợp đồng/năm, doanh thu 6,8 tỷ đồng.\n- Phát triển 120 khách hàng mới qua LinkedIn, Zalo và giới thiệu nội bộ.",
        },
      ],
      educations: [
        {
          school: "Đại học Kinh tế Quốc dân",
          degree: "Cử nhân",
          major: "Quản trị kinh doanh",
          startDate: "2017",
          endDate: "2021",
          description: "GPA 3.3/4.0 — Học bổng khuyến khích học tập năm 2020.",
        },
      ],
      projects: [
        {
          name: "Mở rộng thị trường miền Bắc",
          role: "Trưởng nhóm kinh doanh",
          startDate: "01/2025",
          endDate: "06/2025",
          description:
            "- Mở 3 đại lý mới, tăng 22% doanh thu khu vực.\n- Xây dựng quy trình chăm sóc khách hàng sau bán.",
          technologies: "CRM, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "Tư vấn bán hàng", level: "Thành thạo", category: "technical" },
        { name: "Đàm phán hợp đồng", level: "Khá", category: "technical" },
        { name: "Chăm sóc khách hàng", level: "Thành thạo", category: "technical" },
        { name: "CRM", level: "Khá", category: "technical" },
        ...SOFT_SKILLS_VI,
      ],
    },
    en: {
      targetPosition: "Sales Executive",
      targetCategory: "Kinh doanh / Bán hàng",
      personalInfo: emptyInfo({
        fullName: "Tran Quoc Hung",
        desiredPosition: "Sales Executive",
        email: "quochung.tran@gmail.com",
        phone: "0987 654 321",
        address: "Thanh Xuan, Ha Noi",
        linkedin: "linkedin.com/in/quochung",
        summary:
          "B2B sales executive with 3 years of experience, achieved 128% of the annual target in 2025 and built a network of 200+ corporate customers. Strong in solution consulting, contract negotiation and long-term account care.",
      }),
      experiences: [
        {
          company: "HLT Furniture JSC",
          position: "Sales Executive",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Closed 45 contracts per year, generating VND 6.8 billion in revenue.\n- Acquired 120 new customers through LinkedIn, Zalo and referrals.",
        },
      ],
      educations: [
        {
          school: "National Economics University",
          degree: "Bachelor",
          major: "Business Administration",
          startDate: "2017",
          endDate: "2021",
          description: "GPA 3.3/4.0 — Academic scholarship in 2020.",
        },
      ],
      projects: [
        {
          name: "Northern market expansion",
          role: "Sales team lead",
          startDate: "01/2025",
          endDate: "06/2025",
          description:
            "- Opened 3 new dealers, lifting regional revenue by 22%.\n- Built an after-sales care process.",
          technologies: "CRM, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "Solution selling", level: "Advanced", category: "technical" },
        { name: "Contract negotiation", level: "Intermediate", category: "technical" },
        { name: "Customer care", level: "Advanced", category: "technical" },
        { name: "CRM", level: "Intermediate", category: "technical" },
        ...SOFT_SKILLS_EN,
      ],
    },
  },

  "lap-trinh-vien": {
    vi: {
      targetPosition: "Frontend Developer",
      targetCategory: "Công nghệ thông tin",
      personalInfo: emptyInfo({
        fullName: "Nguyễn Đức Anh",
        desiredPosition: "Frontend Developer",
        email: "ducanh.dev@gmail.com",
        phone: "0912 888 777",
        address: "Cầu Giấy, Hà Nội",
        website: "ducanh.dev",
        linkedin: "linkedin.com/in/ducanhdev",
        summary:
          "Frontend Developer 4 năm kinh nghiệm với React, TypeScript và Next.js. Đã xây dựng dashboard cho 20.000 người dùng, tối ưu điểm Lighthouse từ 62 lên 96 và dẫn dắt 3 bạn junior.",
      }),
      experiences: [
        {
          company: "Công ty Cổ phần Công nghệ Sao Mai",
          position: "Frontend Developer",
          startDate: "02/2022",
          endDate: "",
          current: true,
          description:
            "- Phát triển 12 module dashboard bằng React, TypeScript và Next.js.\n- Tối ưu bundle, giảm 41% thời gian tải trang đầu tiên.\n- Review code và hướng dẫn 3 thực tập sinh.",
        },
      ],
      educations: [
        {
          school: "Đại học Bách khoa Hà Nội",
          degree: "Kỹ sư",
          major: "Công nghệ thông tin",
          startDate: "2016",
          endDate: "2021",
          description: "GPA 3.4/4.0 — Đồ án tốt nghiệp loại Giỏi.",
        },
      ],
      projects: [
        {
          name: "Nền tảng quản lý vận hành FindWork",
          role: "Frontend Lead",
          startDate: "04/2024",
          endDate: "12/2024",
          description:
            "- Thiết kế kiến trúc component và design token dùng chung.\n- Áp dụng React Query, giảm 60% mã quản lý state thủ công.",
          technologies: "Next.js, TypeScript, Tailwind CSS",
          link: "github.com/ducanh/findwork-dashboard",
        },
      ],
      skills: [
        { name: "React", level: "Thành thạo", category: "technical" },
        { name: "TypeScript", level: "Thành thạo", category: "technical" },
        { name: "Next.js", level: "Khá", category: "technical" },
        { name: "Tailwind CSS", level: "Khá", category: "technical" },
        { name: "Git", level: "Khá", category: "technical" },
        ...SOFT_SKILLS_VI,
      ],
    },
    en: {
      targetPosition: "Frontend Developer",
      targetCategory: "Công nghệ thông tin",
      personalInfo: emptyInfo({
        fullName: "Nguyen Duc Anh",
        desiredPosition: "Frontend Developer",
        email: "ducanh.dev@gmail.com",
        phone: "0912 888 777",
        address: "Cau Giay, Ha Noi",
        website: "ducanh.dev",
        linkedin: "linkedin.com/in/ducanhdev",
        summary:
          "Frontend developer with 4 years of experience in React, TypeScript and Next.js. Built dashboards used by 20,000 users, improved Lighthouse performance from 62 to 96 and mentored 3 junior developers.",
      }),
      experiences: [
        {
          company: "Sao Mai Technology JSC",
          position: "Frontend Developer",
          startDate: "02/2022",
          endDate: "",
          current: true,
          description:
            "- Built 12 dashboard modules with React, TypeScript and Next.js.\n- Reduced first-load time by 41% through bundle optimisation.\n- Reviewed code and mentored 3 interns.",
        },
      ],
      educations: [
        {
          school: "Hanoi University of Science and Technology",
          degree: "Engineer",
          major: "Information Technology",
          startDate: "2016",
          endDate: "2021",
          description: "GPA 3.4/4.0 — Graduated with distinction.",
        },
      ],
      projects: [
        {
          name: "FindWork operations dashboard",
          role: "Frontend Lead",
          startDate: "04/2024",
          endDate: "12/2024",
          description:
            "- Designed the shared component architecture and design tokens.\n- Introduced React Query, cutting manual state code by 60%.",
          technologies: "Next.js, TypeScript, Tailwind CSS",
          link: "github.com/ducanh/findwork-dashboard",
        },
      ],
      skills: [
        { name: "React", level: "Advanced", category: "technical" },
        { name: "TypeScript", level: "Advanced", category: "technical" },
        { name: "Next.js", level: "Intermediate", category: "technical" },
        { name: "Tailwind CSS", level: "Intermediate", category: "technical" },
        { name: "Git", level: "Intermediate", category: "technical" },
        ...SOFT_SKILLS_EN,
      ],
    },
  },

  "ke-toan": {
    vi: {
      targetPosition: "Nhân viên kế toán",
      targetCategory: "Tài chính / Kế toán",
      personalInfo: emptyInfo({
        fullName: "Lê Thu Trang",
        desiredPosition: "Nhân viên kế toán",
        email: "thutrang.le@gmail.com",
        phone: "0936 222 111",
        address: "Hai Bà Trưng, Hà Nội",
        linkedin: "linkedin.com/in/thutrangle",
        summary:
          "Kế toán tổng hợp 5 năm kinh nghiệm, phụ trách sổ sách cho 3 công ty thành viên với tổng doanh thu 400 tỷ đồng/năm. Thành thạo lập báo cáo tài chính, quyết toán thuế và làm việc với cơ quan thuế.",
      }),
      experiences: [
        {
          company: "Công ty TNHH Kiểm toán Immanuel",
          position: "Kế toán tổng hợp",
          startDate: "07/2021",
          endDate: "",
          current: true,
          description:
            "- Lập báo cáo tài chính quý/năm cho 3 công ty thành viên.\n- Hoàn thành quyết toán thuế đúng hạn 5 năm liên tiếp, không phát sinh phạt.",
        },
      ],
      educations: [
        {
          school: "Học viện Tài chính",
          degree: "Cử nhân",
          major: "Kế toán",
          startDate: "2015",
          endDate: "2019",
          description: "GPA 3.5/4.0 — Chứng chỉ Kế toán trưởng (2022).",
        },
      ],
      projects: [
        {
          name: "Chuyển đổi số quy trình kế toán",
          role: "Kế toán chính",
          startDate: "03/2024",
          endDate: "09/2024",
          description:
            "- Chuẩn hóa 120 nghiệp vụ và chuyển toàn bộ sổ sách lên MISA.\n- Giảm 35% thời gian đối soát cuối tháng.",
          technologies: "MISA, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "Kế toán tổng hợp", level: "Thành thạo", category: "technical" },
        { name: "Báo cáo tài chính", level: "Thành thạo", category: "technical" },
        { name: "Thuế", level: "Khá", category: "technical" },
        { name: "MISA", level: "Khá", category: "technical" },
        { name: "Excel", level: "Thành thạo", category: "technical" },
        ...SOFT_SKILLS_VI,
      ],
    },
    en: {
      targetPosition: "Accountant",
      targetCategory: "Tài chính / Kế toán",
      personalInfo: emptyInfo({
        fullName: "Le Thu Trang",
        desiredPosition: "Accountant",
        email: "thutrang.le@gmail.com",
        phone: "0936 222 111",
        address: "Hai Ba Trung, Ha Noi",
        linkedin: "linkedin.com/in/thutrangle",
        summary:
          "General accountant with 5 years of experience managing the books of 3 subsidiaries with combined annual revenue of VND 400 billion. Skilled in financial statements, tax finalisation and working with tax authorities.",
      }),
      experiences: [
        {
          company: "Immanuel Audit Co., Ltd",
          position: "General Accountant",
          startDate: "07/2021",
          endDate: "",
          current: true,
          description:
            "- Prepared quarterly and annual financial statements for 3 subsidiaries.\n- Completed tax finalisation on time for 5 consecutive years with no penalties.",
        },
      ],
      educations: [
        {
          school: "Academy of Finance",
          degree: "Bachelor",
          major: "Accounting",
          startDate: "2015",
          endDate: "2019",
          description: "GPA 3.5/4.0 — Chief Accountant certificate (2022).",
        },
      ],
      projects: [
        {
          name: "Accounting process digitalisation",
          role: "Lead accountant",
          startDate: "03/2024",
          endDate: "09/2024",
          description:
            "- Standardised 120 workflows and migrated all books to MISA.\n- Cut month-end reconciliation time by 35%.",
          technologies: "MISA, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "General accounting", level: "Advanced", category: "technical" },
        { name: "Financial reporting", level: "Advanced", category: "technical" },
        { name: "Taxation", level: "Intermediate", category: "technical" },
        { name: "MISA", level: "Intermediate", category: "technical" },
        { name: "Excel", level: "Advanced", category: "technical" },
        ...SOFT_SKILLS_EN,
      ],
    },
  },

  marketing: {
    vi: {
      targetPosition: "Chuyên viên Marketing",
      targetCategory: "Marketing / Truyền thông",
      personalInfo: emptyInfo({
        fullName: "Nguyễn Minh Anh",
        desiredPosition: "Chuyên viên Marketing",
        email: "minhanh.nguyen@gmail.com",
        phone: "0912 345 678",
        address: "Cầu Giấy, Hà Nội",
        linkedin: "linkedin.com/in/minhanh",
        website: "minhanh.design",
        summary:
          "Chuyên viên marketing 4 năm kinh nghiệm về content và performance. Đã dẫn dắt 12 chiến dịch đa kênh, tăng 38% lượng đăng ký tư vấn cho doanh nghiệp B2B.",
      }),
      experiences: [
        {
          company: "Công ty Cổ phần An Phát",
          position: "Chuyên viên Marketing",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Xây dựng kế hoạch nội dung đa kênh, tăng 38% lượng đăng ký tư vấn.\n- Quản lý ngân sách quảng cáo 400 triệu/tháng, tối ưu CPL giảm 22%.",
        },
      ],
      educations: [
        {
          school: "Đại học Kinh tế Quốc dân",
          degree: "Cử nhân",
          major: "Quản trị Marketing",
          startDate: "2017",
          endDate: "2021",
          description: "GPA 3.4/4.0 — Học bổng khuyến khích học tập 2 năm liên tiếp.",
        },
      ],
      projects: [
        {
          name: "Chiến dịch “Sống khỏe mỗi ngày”",
          role: "Trưởng nhóm nội dung",
          startDate: "01/2024",
          endDate: "05/2024",
          description:
            "- Điều phối 6 thành viên, sản xuất 40 video ngắn.\n- Đạt 2,4 triệu lượt xem hữu cơ và 8.000 lượt đăng ký mới.",
          technologies: "Facebook Ads, Google Analytics, Canva",
          link: "",
        },
      ],
      skills: [
        { name: "SEO Content", level: "Thành thạo", category: "technical" },
        { name: "Google Ads", level: "Khá", category: "technical" },
        { name: "Facebook Ads", level: "Thành thạo", category: "technical" },
        { name: "Phân tích dữ liệu", level: "Khá", category: "technical" },
        ...SOFT_SKILLS_VI,
      ],
    },
    en: {
      targetPosition: "Marketing Executive",
      targetCategory: "Marketing / Truyền thông",
      personalInfo: emptyInfo({
        fullName: "Nguyen Minh Anh",
        desiredPosition: "Marketing Executive",
        email: "minhanh.nguyen@gmail.com",
        phone: "0912 345 678",
        address: "Cau Giay, Ha Noi",
        linkedin: "linkedin.com/in/minhanh",
        website: "minhanh.design",
        summary:
          "Marketing executive with 4 years in content and performance marketing. Led 12 multi-channel campaigns and increased B2B consultation sign-ups by 38%.",
      }),
      experiences: [
        {
          company: "An Phat JSC",
          position: "Marketing Executive",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Built the multi-channel content plan, lifting consultation sign-ups by 38%.\n- Managed a VND 400 million monthly ad budget, cutting CPL by 22%.",
        },
      ],
      educations: [
        {
          school: "National Economics University",
          degree: "Bachelor",
          major: "Marketing Management",
          startDate: "2017",
          endDate: "2021",
          description: "GPA 3.4/4.0 — Academic scholarship for two consecutive years.",
        },
      ],
      projects: [
        {
          name: "“Live Well Every Day” campaign",
          role: "Content team lead",
          startDate: "01/2024",
          endDate: "05/2024",
          description:
            "- Coordinated 6 members and produced 40 short videos.\n- Reached 2.4 million organic views and 8,000 new sign-ups.",
          technologies: "Facebook Ads, Google Analytics, Canva",
          link: "",
        },
      ],
      skills: [
        { name: "SEO Content", level: "Advanced", category: "technical" },
        { name: "Google Ads", level: "Intermediate", category: "technical" },
        { name: "Facebook Ads", level: "Advanced", category: "technical" },
        { name: "Data analysis", level: "Intermediate", category: "technical" },
        ...SOFT_SKILLS_EN,
      ],
    },
  },
};

export function sampleContent(
  position: CvPositionSlug = "marketing",
  language: CvSampleLanguage = "vi",
): CvSampleContent {
  return SAMPLE_CONTENT[position]?.[language] ?? SAMPLE_CONTENT.marketing.vi;
}

/** Ghép nội dung mẫu theo vị trí với thiết kế của mẫu CV đang chọn. */
export function sampleDraftFor(
  meta: CvTemplateMeta,
  position: CvPositionSlug = "marketing",
  language: CvSampleLanguage = "vi",
): CvDraft {
  const content = sampleContent(position, language);
  return {
    name: `CV ${meta.name}`,
    templateCode: meta.code,
    accentColor: meta.accentColor,
    fontFamily: meta.serif ? "Georgia" : "Nunito Sans",
    targetPosition: content.targetPosition,
    targetCategory: content.targetCategory,
    language,
    personalInfo: { ...content.personalInfo },
    experiences: content.experiences.map((item) => ({ ...item })),
    educations: content.educations.map((item) => ({ ...item })),
    projects: content.projects.map((item) => ({ ...item })),
    skills: content.skills.map((item) => ({ ...item })),
  };
}
