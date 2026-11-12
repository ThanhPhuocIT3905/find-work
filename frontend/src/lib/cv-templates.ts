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
  | "skills"
  | "certifications"
  | "awards"
  | "activities"
  | "interests"
  | "references";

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
  | "defaultJunior"
  /* 25 mẫu bổ sung — mỗi mẫu dùng một tổ hợp header / sidebar / màu riêng. */
  | "aurora"
  | "lotus"
  | "sapphire"
  | "emerald"
  | "sunset"
  | "graphite"
  | "rosewood"
  | "ocean"
  | "lavender"
  | "sand"
  | "midnight"
  | "mint"
  | "coral"
  | "sky"
  | "olive"
  | "plum"
  | "slate"
  | "amber"
  | "forest"
  | "denim"
  | "peach"
  | "charcoal"
  | "orchid"
  | "teal"
  | "crimson";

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
 * Bộ 45 mẫu CV độc quyền trên hệ thống FindWork:
 * bao gồm 6 phong cách (Đơn giản, Chuyên nghiệp, Hiện đại, Ấn tượng, Harvard, ATS)
 * với bố cục 1 cột, 2 cột, timeline và màu sắc đồng bộ giữa bản xem trước & PDF.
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
  /* ------------------------------------------------------------------ */
  /* 25 mẫu bổ sung: khác biệt về header, sidebar, màu sắc và kiểu mục. */
  /* ------------------------------------------------------------------ */
  {
    code: "aurora",
    name: "CV Aurora",
    description:
      "Dải tím chuyển sắc với ảnh tròn, cột kỹ năng bên phải dạng thẻ — trẻ trung và nổi bật.",
    style: "hien-dai",
    design: "aurora",
    layout: "twoCol",
    heading: "pill",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#6d28d9",
    secondaryColor: "#ede9fe",
    positions: ["marketing", "lap-trinh-vien"],
    badge: "Mới",
  },
  {
    code: "lotus",
    name: "CV Lotus",
    description:
      "Ảnh tròn căn giữa, tên serif mềm mại và dòng thời gian kinh nghiệm thanh thoát.",
    style: "don-gian",
    design: "lotus",
    layout: "single",
    heading: "accentRule",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#be185d",
    secondaryColor: "#fce7f3",
    serif: true,
    positions: ["ke-toan", "marketing"],
    badge: "Phổ biến",
  },
  {
    code: "sapphire",
    name: "CV Sapphire",
    description:
      "Sidebar xanh sapphire đậm bên phải, ảnh vuông gọn gàng, kỹ năng dạng thanh trình độ.",
    style: "chuyen-nghiep",
    design: "sapphire",
    layout: "sidebar",
    heading: "railLight",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#1d4ed8",
    secondaryColor: "#dbeafe",
    positions: ["lap-trinh-vien", "ke-toan"],
  },
  {
    code: "emerald",
    name: "CV Emerald",
    description:
      "Header dải xanh ngọc, ảnh bo góc và hai cột cân đối với thẻ học vấn, kỹ năng.",
    style: "hien-dai",
    design: "emerald",
    layout: "twoCol",
    heading: "bar",
    skills: "tags",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#047857",
    secondaryColor: "#d1fae5",
    positions: ["kinh-doanh", "marketing"],
    badge: "Mới",
  },
  {
    code: "sunset",
    name: "CV Sunset",
    description:
      "Ảnh bên phải, tên lớn màu cam hoàng hôn, tiêu đề mục đánh số hiện đại.",
    style: "an-tuong",
    design: "sunset",
    layout: "single",
    heading: "number",
    skills: "chips",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#ea580c",
    secondaryColor: "#ffedd5",
    positions: ["kinh-doanh", "marketing"],
  },
  {
    code: "graphite",
    name: "CV Graphite",
    description:
      "Tên lớn tối giản, ảnh nhỏ bên phải và sidebar than chì đậm — chuẩn ATS, dễ đọc.",
    style: "don-gian",
    design: "graphite",
    layout: "sidebar",
    heading: "rail",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#1f2937",
    secondaryColor: "#e5e7eb",
    positions: ["lap-trinh-vien", "ke-toan"],
    badge: "ATS",
  },
  {
    code: "rosewood",
    name: "CV Rosewood",
    description:
      "Banner đỏ mận sang trọng, ảnh vuông bên trái, bố cục hai cột với điểm nhấn serif.",
    style: "chuyen-nghiep",
    design: "rosewood",
    layout: "twoCol",
    heading: "accentRule",
    skills: "grid",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#9f1239",
    secondaryColor: "#ffe4e6",
    serif: true,
    positions: ["kinh-doanh", "marketing"],
  },
  {
    code: "ocean",
    name: "CV Ocean",
    description:
      "Header chia đôi xanh teal, sidebar trái nhạt và tiêu đề mục có thanh nhấn dọc.",
    style: "hien-dai",
    design: "ocean",
    layout: "sidebar",
    heading: "leftBorder",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#0f766e",
    secondaryColor: "#ccfbf1",
    positions: ["lap-trinh-vien", "marketing"],
  },
  {
    code: "lavender",
    name: "CV Lavender",
    description:
      "Ảnh tròn căn giữa trên nền tím nhạt, thẻ mục bo tròn và kỹ năng dạng tag.",
    style: "hien-dai",
    design: "lavender",
    layout: "twoCol",
    heading: "card",
    skills: "tags",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#7e22ce",
    secondaryColor: "#f3e8ff",
    positions: ["marketing", "ke-toan"],
    badge: "Mới",
  },
  {
    code: "sand",
    name: "CV Sand",
    description:
      "Tông cát ấm với ảnh bên phải, chữ serif và bố cục một cột trang nhã.",
    style: "don-gian",
    design: "sand",
    layout: "single",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#92400e",
    secondaryColor: "#fef3c7",
    serif: true,
    positions: ["ke-toan", "kinh-doanh"],
  },
  {
    code: "midnight",
    name: "CV Midnight",
    description:
      "Banner đen sang trọng, điểm nhấn vàng kim, tiêu đề mục đánh số — dành cho vị trí cấp cao.",
    style: "chuyen-nghiep",
    design: "midnight",
    layout: "single",
    heading: "number",
    skills: "chips",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#111827",
    secondaryColor: "#f59e0b",
    positions: ["kinh-doanh", "marketing"],
    badge: "Phổ biến",
  },
  {
    code: "mint",
    name: "CV Mint",
    description:
      "Header dải bạc hà, thẻ mục mềm mại và sidebar phải chứa học vấn, kỹ năng.",
    style: "hien-dai",
    design: "mint",
    layout: "twoCol",
    heading: "card",
    skills: "tags",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#059669",
    secondaryColor: "#d1fae5",
    positions: ["marketing", "lap-trinh-vien"],
  },
  {
    code: "coral",
    name: "CV Coral",
    description:
      "Sidebar trái đỏ san hô, ảnh vuông, kỹ năng dạng thanh và bố cục cân bằng.",
    style: "hien-dai",
    design: "coral",
    layout: "sidebar",
    heading: "rail",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#e11d48",
    secondaryColor: "#ffe4e6",
    positions: ["kinh-doanh", "marketing"],
    badge: "Mới",
  },
  {
    code: "sky",
    name: "CV Sky",
    description:
      "Ảnh tròn căn giữa, header xanh trời nhẹ nhàng và sidebar phải tối giản.",
    style: "hien-dai",
    design: "sky",
    layout: "twoCol",
    heading: "accentRule",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#0284c7",
    secondaryColor: "#e0f2fe",
    positions: ["lap-trinh-vien", "marketing"],
  },
  {
    code: "olive",
    name: "CV Olive",
    description:
      "Ảnh bên phải, sidebar phải xanh ô-liu nhạt, chữ serif và kỹ năng dạng văn bản.",
    style: "chuyen-nghiep",
    design: "olive",
    layout: "sidebar",
    heading: "railLight",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#4d7c0f",
    secondaryColor: "#ecfccb",
    serif: true,
    positions: ["ke-toan", "kinh-doanh"],
  },
  {
    code: "plum",
    name: "CV Plum",
    description:
      "Header chia đôi màu mận, ảnh tròn, tiêu đề mục dạng viên thuốc và sidebar trái.",
    style: "an-tuong",
    design: "plum",
    layout: "twoCol",
    heading: "pill",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#7e22ce",
    secondaryColor: "#f3e8ff",
    positions: ["marketing", "lap-trinh-vien"],
  },
  {
    code: "slate",
    name: "CV Slate",
    description:
      "Header dải xám slate, một cột tối giản, kỹ năng dạng dòng — tối ưu ATS.",
    style: "ats",
    design: "slate",
    layout: "single",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#334155",
    secondaryColor: "#e2e8f0",
    positions: ["lap-trinh-vien", "ke-toan"],
    badge: "ATS",
  },
  {
    code: "amber",
    name: "CV Amber",
    description:
      "Banner hổ phách, ảnh bo góc, tiêu đề mục đánh số và sidebar phải chứa học vấn.",
    style: "hien-dai",
    design: "amber",
    layout: "twoCol",
    heading: "number",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#b45309",
    secondaryColor: "#fef3c7",
    positions: ["kinh-doanh", "marketing"],
    badge: "Mới",
  },
  {
    code: "forest",
    name: "CV Forest",
    description:
      "Sidebar trái xanh rừng đậm, ảnh vuông, tiêu đề mục có gạch chân trắng.",
    style: "chuyen-nghiep",
    design: "forest",
    layout: "sidebar",
    heading: "rail",
    skills: "text",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#166534",
    secondaryColor: "#dcfce7",
    positions: ["kinh-doanh", "ke-toan"],
  },
  {
    code: "denim",
    name: "CV Denim",
    description:
      "Header chia đôi xanh denim, ảnh tròn và dòng thời gian kinh nghiệm rõ ràng.",
    style: "don-gian",
    design: "denim",
    layout: "single",
    heading: "accentRule",
    skills: "inline",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    accentColor: "#1e40af",
    secondaryColor: "#dbeafe",
    positions: ["lap-trinh-vien", "kinh-doanh"],
  },
  {
    code: "peach",
    name: "CV Peach",
    description:
      "Ảnh tròn căn giữa trên nền đào, thẻ mục bo tròn và sidebar trái mềm mại.",
    style: "hien-dai",
    design: "peach",
    layout: "twoCol",
    heading: "card",
    skills: "tags",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#c2410c",
    secondaryColor: "#ffedd5",
    positions: ["marketing", "kinh-doanh"],
    badge: "Mới",
  },
  {
    code: "charcoal",
    name: "CV Charcoal",
    description:
      "Tên lớn tối giản, ảnh nhỏ bên phải, một cột than chì — trang nghiêm và dễ đọc.",
    style: "ats",
    design: "charcoal",
    layout: "single",
    heading: "rule",
    skills: "inline",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#1f2937",
    secondaryColor: "#f3f4f6",
    positions: ["lap-trinh-vien", "ke-toan"],
    badge: "ATS",
  },
  {
    code: "orchid",
    name: "CV Orchid",
    description:
      "Ảnh bên phải, sidebar phải tím orchid đậm và kỹ năng dạng thanh trình độ.",
    style: "an-tuong",
    design: "orchid",
    layout: "sidebar",
    heading: "rail",
    skills: "bars",
    sectionOrder: ["summary", "experience", "education", "projects", "skills"],
    sidebarSections: ["skills", "projects"],
    accentColor: "#a21caf",
    secondaryColor: "#fae8ff",
    positions: ["marketing", "kinh-doanh"],
  },
  {
    code: "teal",
    name: "CV Teal",
    description:
      "Header dải teal, ảnh tròn, sidebar trái dạng thẻ và tiêu đề mục có thanh nhấn.",
    style: "hien-dai",
    design: "teal",
    layout: "twoCol",
    heading: "leftBorder",
    skills: "tags",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    sidebarSections: ["education", "skills"],
    accentColor: "#0d9488",
    secondaryColor: "#ccfbf1",
    positions: ["marketing", "lap-trinh-vien"],
  },
  {
    code: "crimson",
    name: "CV Crimson",
    description:
      "Ảnh tròn căn giữa, chữ serif và sắc đỏ crimson mạnh mẽ, bố cục một cột.",
    style: "harvard",
    design: "crimson",
    layout: "single",
    heading: "accentRule",
    skills: "text",
    sectionOrder: ["summary", "education", "experience", "projects", "skills"],
    accentColor: "#b91c1c",
    secondaryColor: "#fee2e2",
    serif: true,
    positions: ["kinh-doanh", "ke-toan"],
    badge: "Phổ biến",
  },
];

/** Mã mẫu cũ được ánh xạ sang mẫu chuẩn FindWork gần nhất để CV đã lưu vẫn mở đúng. */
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

/** Ảnh chân dung mẫu (ảnh thật, giấy phép tự do) dùng cho thumbnail và CV mẫu. */
const SAMPLE_AVATARS = [
  "/images/cv/avatar-1.jpg",
  "/images/cv/avatar-2.jpg",
  "/images/cv/avatar-3.jpg",
  "/images/cv/avatar-4.jpg",
  "/images/cv/avatar-5.jpg",
  "/images/cv/avatar-6.jpg",
];

/** Chọn ảnh mẫu ổn định theo mã mẫu để mỗi mẫu có một gương mặt riêng. */
export function sampleAvatar(code: string): string {
  let hash = 0;
  for (let index = 0; index < code.length; index += 1) {
    hash = (hash * 31 + code.charCodeAt(index)) >>> 0;
  }
  return SAMPLE_AVATARS[hash % SAMPLE_AVATARS.length];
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
      avatarUrl: sampleAvatar(meta.code),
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
          "- Xây dựng kế hoạch nội dung đa kênh, tăng 38% lượng đăng ký tư vấn.\n- Quản lý ngân sách quảng cáo 400 triệu/tháng, tối ưu CPL giảm 22%.\n- Phối hợp 4 nhóm để triển khai 12 chiến dịch ra mắt sản phẩm đúng hạn.\n- Xây dựng bộ KPI và dashboard theo dõi hiệu quả nội dung cho toàn bộ kênh.\n- Đào tạo 3 nhân sự mới về quy trình content và quảng cáo.",
      },
      {
        company: "Agency Sao Việt",
        position: "Content Executive",
        startDate: "06/2021",
        endDate: "02/2023",
        current: false,
        description:
          "- Viết và biên tập hơn 300 bài cho 8 thương hiệu khách hàng.\n- Chạy chiến dịch ra mắt sản phẩm đạt 1,2 triệu lượt hiển thị hữu cơ.\n- Theo dõi và báo cáo hiệu quả nội dung theo tuần cho khách hàng.\n- Phối hợp designer và media để hoàn thiện ấn phẩm đúng deadline.\n- Đề xuất 5 ý tưởng nội dung mới được khách hàng duyệt triển khai.",
      },
      {
        company: "Công ty TNHH Truyền thông Minh Việt",
        position: "Marketing Intern",
        startDate: "07/2020",
        endDate: "05/2021",
        current: false,
        description:
          "- Hỗ trợ sản xuất nội dung Facebook, Instagram và website.\n- Tổng hợp dữ liệu chiến dịch, chuẩn bị báo cáo tháng cho trưởng nhóm.\n- Quản lý lịch đăng bài và phối hợp cùng cộng tác viên nội dung.\n- Theo dõi phản hồi khách hàng và chuyển thông tin cho bộ phận CSKH.",
      },
      {
        company: "CLB Marketing Đại học Kinh tế Quốc dân",
        position: "Trưởng ban Truyền thông",
        startDate: "09/2018",
        endDate: "06/2020",
        current: false,
        description:
          "- Dẫn dắt nhóm 12 thành viên triển khai truyền thông cho 8 sự kiện.\n- Tăng 60% lượt tương tác trên fanpage của câu lạc bộ.\n- Xây dựng quy trình duyệt nội dung và quản lý ấn phẩm sự kiện.",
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
      {
        school: "Học viện Phát triển Nghề nghiệp FindWork",
        degree: "Chứng chỉ",
        major: "Digital Marketing & Performance",
        startDate: "2022",
        endDate: "2022",
        description:
          "Hoàn thành khóa học chuyên sâu 6 tháng; chứng chỉ Google Ads và Meta Blueprint.",
      },
    ],
    projects: [
      {
        name: "Chiến dịch “Sống khỏe mỗi ngày”",
        role: "Trưởng nhóm nội dung",
        startDate: "01/2024",
        endDate: "05/2024",
        description:
          "- Điều phối 6 thành viên, sản xuất 40 video ngắn.\n- Đạt 2,4 triệu lượt xem hữu cơ và 8.000 lượt đăng ký mới.\n- Tối ưu tỷ lệ giữ chân người xem, tăng 35% thời lượng xem trung bình.",
        technologies: "Facebook Ads, Google Analytics, Canva",
        link: "",
      },
      {
        name: "Website thương hiệu An Phát",
        role: "Content Lead",
        startDate: "08/2023",
        endDate: "12/2023",
        description:
          "- Xây dựng cấu trúc nội dung 12 trang sản phẩm và 30 bài blog chuẩn SEO.\n- Tăng 45% lưu lượng truy cập hữu cơ sau 4 tháng.\n- Chuẩn hóa giọng điệu thương hiệu trên toàn bộ website.",
        technologies: "WordPress, SEO, Google Search Console",
        link: "",
      },
      {
        name: "Landing page ra mắt sản phẩm mới",
        role: "Performance Marketing",
        startDate: "03/2024",
        endDate: "06/2024",
        description:
          "- Thiết kế phễu chuyển đổi và 5 mẫu landing page A/B testing.\n- Tăng 28% tỷ lệ chuyển đổi và giảm 18% chi phí trên mỗi lead.\n- Phối hợp sales để đồng bộ thông điệp và kịch bản tư vấn.",
        technologies: "Google Ads, GA4, Hotjar",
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
      { name: "Email Marketing", level: "Khá", category: "technical" },
      { name: "Tối ưu chuyển đổi", level: "Khá", category: "technical" },
      { name: "Quản lý dự án", level: "Khá", category: "technical" },
      { name: "Giao tiếp", level: "", category: "soft" },
      { name: "Làm việc nhóm", level: "", category: "soft" },
      { name: "Tư duy sáng tạo", level: "", category: "soft" },
      { name: "IELTS 7.0 (Tiếng Anh thương mại)", level: "2023 · IDP Education", category: "certificate" },
      { name: "Google Ads Search & Display Certification", level: "2024 · Google Skillshop", category: "certificate" },
      { name: "Nhân viên xuất sắc Quý IV/2024", level: "2024 · Công ty Cổ phần An Phát", category: "award" },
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
        website: "",
        summary:
          "Nhân viên kinh doanh 4 năm kinh nghiệm B2B, từng đạt 128% chỉ tiêu năm 2025 và xây dựng mạng lưới hơn 200 khách hàng doanh nghiệp. Thế mạnh: tư vấn giải pháp, đàm phán hợp đồng và chăm sóc khách hàng dài hạn.",
      }),
      experiences: [
        {
          company: "Công ty Cổ phần Nội thất HLT",
          position: "Nhân viên kinh doanh",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Tư vấn và chốt 45 hợp đồng/năm, doanh thu 6,8 tỷ đồng.\\n- Phát triển 120 khách hàng mới qua LinkedIn, Zalo và giới thiệu nội bộ.\\n- Đào tạo 2 nhân viên mới về quy trình chăm sóc khách hàng.\\n- Xây dựng báo cáo doanh thu tuần và trình giám đốc điều hành.",
        },
        {
          company: "Công ty TNHH Thiết bị Việt Hà",
          position: "Kinh doanh đối tác",
          startDate: "06/2020",
          endDate: "02/2023",
          current: false,
          description:
            "- Quản lý 15 đối tác phân phối, duy trì tỷ lệ gia hạn 95%.\\n- Tổ chức 8 chương trình khuyến mãi, tăng 30% đơn hàng trong quý.\\n- Phối hợp bộ marketing để triển khai chiến dịch dẫn số khách hàng.",
        },
        {
          company: "Công ty Cổ phần Du lịch Phương Đông",
          position: "Tư vấn viên",
          startDate: "08/2018",
          endDate: "05/2020",
          current: false,
          description:
            "- Tư vấn và bán tour cho hơn 500 khách hàng cá nhân và đoàn thể.\\n- Xử lý khiếu nại, đảm bảo tỷ lệ hài lòng 98%.\\n- Lập hóa đơn và đối soát doanh thu hàng tháng.",
        },
        {
          company: "CLB Kinh doanh Đại học Kinh tế Quốc dân",
          position: "Trưởng ban Kinh doanh",
          startDate: "09/2016",
          endDate: "06/2018",
          current: false,
          description:
            "- Dẫn dắt nhóm 10 thành viên tổ chức 6 sự kiện bán hàng thí điểm.\\n- Thu hút 20 doanh nghiệp tham gia chợ việc làm của trường.",
        },
      ],
      educations: [
        {
          school: "Đại học Kinh tế Quốc dân",
          degree: "Cử nhân",
          major: "Quản trị kinh doanh",
          startDate: "2014",
          endDate: "2018",
          description: "GPA 3.3/4.0 — Học bổng khuyến khích học tập năm 2017, 2018.",
        },
        {
          school: "Trung tâm Ngoại ngữ Thành phố Hồ Chí Minh",
          degree: "Chứng chỉ",
          major: "Tiếng Anh giao tiếp",
          startDate: "2019",
          endDate: "2020",
          description: "Hoàn thành chương trình tiếng Anh cho doanh nghiệp, cấp B2.",
        },
      ],
      projects: [
        {
          name: "Mở rộng thị trường miền Bắc",
          role: "Trưởng nhóm kinh doanh",
          startDate: "01/2025",
          endDate: "06/2025",
          description:
            "- Mở 3 đại lý mới, tăng 22% doanh thu khu vực.\\n- Xây dựng quy trình chăm sóc khách hàng sau bán.\\n- Đào tạo đội ngũ 5 người về kỹ năng đàm phán.",
          technologies: "CRM, Excel",
          link: "",
        },
        {
          name: "Chương trình khách hàng thân thiết",
          role: "Dự án chính",
          startDate: "09/2024",
          endDate: "12/2024",
          description:
            "- Xây dựng cơ sở dữ liệu 500 khách hàng VIP và chăm sóc định kỳ.\\n- Tăng tỷ lệ mua lại từ 40% lên 56% sau 3 tháng.",
          technologies: "Zalo, Excel, Email Marketing",
          link: "",
        },
        {
          name: "Sản lượng quảng cáo trên Facebook",
          role: "Kế hoạch chiến dịch",
          startDate: "03/2024",
          endDate: "05/2024",
          description:
            "- Chạy 5 chiến dịch quảng cáo, đạt hơn 1 triệu lượt tiếp cận.\\n- Tìm thấy 120 khách hàng tiềm năng cho bộ phận kinh doanh.",
          technologies: "Facebook Ads, Meta Business Suite",
          link: "",
        },
      ],
      skills: [
        { name: "Tư vấn bán hàng", level: "Thành thạo", category: "technical" },
        { name: "Đàm phán hợp đồng", level: "Khá", category: "technical" },
        { name: "Chăm sóc khách hàng", level: "Thành thạo", category: "technical" },
        { name: "CRM", level: "Khá", category: "technical" },
        { name: "Tìm khách hàng tiềm năng", level: "Thành thạo", category: "technical" },
        { name: "Quản lý đối tác", level: "Khá", category: "technical" },
        { name: "Báo cáo doanh thu", level: "Khá", category: "technical" },
        { name: "Phân tích thị trường", level: "Khá", category: "technical" },
        { name: "Giao tiếp", level: "", category: "soft" },
        { name: "Làm việc nhóm", level: "", category: "soft" },
        { name: "Tư duy giải quyết vấn đề", level: "", category: "soft" },
        { name: "Quản lý thời gian", level: "", category: "soft" },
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
        website: "",
        summary:
          "B2B sales executive with 4 years of experience, achieved 128% of the annual target in 2025 and built a network of 200+ corporate customers. Strong in solution consulting, contract negotiation and long-term account care.",
      }),
      experiences: [
        {
          company: "HLT Furniture JSC",
          position: "Sales Executive",
          startDate: "03/2023",
          endDate: "",
          current: true,
          description:
            "- Closed 45 contracts per year, generating VND 6.8 billion in revenue.\\n- Acquired 120 new customers through LinkedIn, Zalo and referrals.\\n- Trained 2 new staff on the customer care process.\\n- Prepared weekly sales reports for the CEO.",
        },
        {
          company: "Viet Ha Equipment Co., Ltd",
          position: "Channel Partner Sales",
          startDate: "06/2020",
          endDate: "02/2023",
          current: false,
          description:
            "- Managed 15 distribution partners, maintaining a 95% renewal rate.\\n- Organised 8 promotion programmes, lifting quarterly orders by 30%.\\n- Cooperated with the marketing team to run lead-generation campaigns.",
        },
        {
          company: "Phuong Dong Travel JSC",
          position: "Travel Consultant",
          startDate: "08/2018",
          endDate: "05/2020",
          current: false,
          description:
            "- Consulted and sold tours to more than 500 individual and group customers.\\n- Handled complaints, maintaining a 98% satisfaction rate.\\n- Issued invoices and reconciled monthly revenue.",
        },
        {
          company: "National Economics University Business Club",
          position: "Head of Sales",
          startDate: "09/2016",
          endDate: "06/2018",
          current: false,
          description:
            "- Led a team of 10 members to organise 6 pilot sales events.\\n- Attracted 20 businesses to join the university job fair.",
        },
      ],
      educations: [
        {
          school: "National Economics University",
          degree: "Bachelor",
          major: "Business Administration",
          startDate: "2014",
          endDate: "2018",
          description: "GPA 3.3/4.0 — Academic scholarship in 2017, 2018.",
        },
        {
          school: "Ho Chi Minh City Language Center",
          degree: "Certificate",
          major: "Business English Communication",
          startDate: "2019",
          endDate: "2020",
          description: "Completed the business English programme, level B2.",
        },
      ],
      projects: [
        {
          name: "Northern market expansion",
          role: "Sales team lead",
          startDate: "01/2025",
          endDate: "06/2025",
          description:
            "- Opened 3 new dealers, lifting regional revenue by 22%.\\n- Built an after-sales care process.\\n- Trained a team of 5 on negotiation skills.",
          technologies: "CRM, Excel",
          link: "",
        },
        {
          name: "VIP customer loyalty programme",
          role: "Project lead",
          startDate: "09/2024",
          endDate: "12/2024",
          description:
            "- Built a database of 500 VIP customers and provided regular care.\\n- Increased repeat purchase rate from 40% to 56% within 3 months.",
          technologies: "Zalo, Excel, Email Marketing",
          link: "",
        },
        {
          name: "Facebook advertising campaign",
          role: "Campaign planner",
          startDate: "03/2024",
          endDate: "05/2024",
          description:
            "- Ran 5 advertising campaigns, reaching over 1 million people.\\n- Identified 120 prospective customers for the sales team.",
          technologies: "Facebook Ads, Meta Business Suite",
          link: "",
        },
      ],
      skills: [
        { name: "Solution selling", level: "Advanced", category: "technical" },
        { name: "Contract negotiation", level: "Intermediate", category: "technical" },
        { name: "Customer care", level: "Advanced", category: "technical" },
        { name: "CRM", level: "Intermediate", category: "technical" },
        { name: "Lead generation", level: "Advanced", category: "technical" },
        { name: "Partner management", level: "Intermediate", category: "technical" },
        { name: "Sales reporting", level: "Intermediate", category: "technical" },
        { name: "Market analysis", level: "Intermediate", category: "technical" },
        { name: "Communication", level: "", category: "soft" },
        { name: "Teamwork", level: "", category: "soft" },
        { name: "Problem solving", level: "", category: "soft" },
        { name: "Time management", level: "", category: "soft" },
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
            "- Phát triển 12 module dashboard bằng React, TypeScript và Next.js.\\n- Tối ưu bundle, giảm 41% thời gian tải trang đầu tiên.\\n- Review code và hướng dẫn 3 thực tập sinh.\\n- Tham gia thiết kế kiến trúc front-end cho 2 sản phẩm mới.",
        },
        {
          company: "Công ty TNHH Phần mềm Bách Khoa",
          position: "Frontend Engineer",
          startDate: "06/2019",
          endDate: "01/2022",
          current: false,
          description:
            "- Xây dựng giao diện web responsive cho 5 dự án khách hàng.\\n- Tối ưu hiệu năng trang web, giảm thời gian tải xuống 35%.\\n- Làm việc với UI/UX designer để chuyển mẫu thiết kế thành code.",
        },
        {
          company: "Công ty TNHH Truyền thông Số",
          position: "Web Developer Intern",
          startDate: "01/2019",
          endDate: "05/2019",
          current: false,
          description:
            "- Hỗ trợ phát triển các tính năng nhỏ trên website công ty.\\n- Viết kiểm thử đơn vị cho module giao diện.\\n- Cập nhật nội dung qua hệ thống quản lý nội dung (CMS).",
        },
        {
          company: "Hội Sinh viên Công nghệ thông tin Đại học Bách khoa Hà Nội",
          position: "Trưởng ban Thiết kế web",
          startDate: "09/2015",
          endDate: "06/2019",
          current: false,
          description:
            "- Thiết kế và bảo trì trang web của hội sinh viên.\\n- Huấn luyện 5 thành viên mới về HTML, CSS và JavaScript.",
        },
      ],
      educations: [
        {
          school: "Đại học Bách khoa Hà Nội",
          degree: "Kỹ sư",
          major: "Công nghệ thông tin",
          startDate: "2015",
          endDate: "2019",
          description: "GPA 3.4/4.0 — Đồ án tốt nghiệp loại Giỏi.",
        },
        {
          school: "Trung tâm Đào tạo Công nghệ FPT",
          degree: "Chứng chỉ",
          major: "Phát triển ứng dụng web",
          startDate: "2020",
          endDate: "2020",
          description: "Khóa học React và TypeScript, 3 tháng.",
        },
      ],
      projects: [
        {
          name: "Nền tảng quản lý vận hành FindWork",
          role: "Frontend Lead",
          startDate: "04/2024",
          endDate: "12/2024",
          description:
            "- Thiết kế kiến trúc component và design token dùng chung.\\n- Áp dụng React Query, giảm 60% mã quản lý state thủ công.\\n- Triển khai dark mode cho toàn bộ hệ thống.",
          technologies: "Next.js, TypeScript, Tailwind CSS",
          link: "github.com/ducanh/findwork-dashboard",
        },
        {
          name: "Ứng dụng quản lý công việc cá nhân",
          role: "Đầu tư phát triển",
          startDate: "10/2023",
          endDate: "01/2024",
          description:
            "- Xây dựng ứng dụng quản lý công việc (todo list) dùng React.\\n- Tích hợp Firebase làm backend và xác thực người dùng.\\n- Triển khai lên Vercel, có hơn 1.000 lượt sử dụng thử.",
          technologies: "React, Firebase, Tailwind CSS",
          link: "github.com/ducanh/todo-app",
        },
        {
          name: "Dashboard phân tích doanh thu",
          role: "Frontend Developer",
          startDate: "07/2023",
          endDate: "09/2023",
          description:
            "- Xây dựng biểu đồ tương tác hiển thị doanh thu theo thời gian.\\n- Tích hợp API backend và xử lý dữ liệu real-time.",
          technologies: "React, Chart.js, TypeScript",
          link: "github.com/ducanh/revenue-dashboard",
        },
      ],
      skills: [
        { name: "React", level: "Thành thạo", category: "technical" },
        { name: "TypeScript", level: "Thành thạo", category: "technical" },
        { name: "Next.js", level: "Khá", category: "technical" },
        { name: "Tailwind CSS", level: "Khá", category: "technical" },
        { name: "Git", level: "Khá", category: "technical" },
        { name: "JavaScript (ES6+)", level: "Thành thạo", category: "technical" },
        { name: "REST API", level: "Khá", category: "technical" },
        { name: "Responsive Web Design", level: "Thành thạo", category: "technical" },
        { name: "Giao tiếp", level: "", category: "soft" },
        { name: "Làm việc nhóm", level: "", category: "soft" },
        { name: "Tự học công nghệ mới", level: "", category: "soft" },
        { name: "Quản lý dự án", level: "", category: "soft" },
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
            "- Built 12 dashboard modules with React, TypeScript and Next.js.\\n- Reduced first-load time by 41% through bundle optimisation.\\n- Reviewed code and mentored 3 interns.\\n- Participated in front-end architecture design for 2 new products.",
        },
        {
          company: "Bach Khoa Software Co., Ltd",
          position: "Frontend Engineer",
          startDate: "06/2019",
          endDate: "01/2022",
          current: false,
          description:
            "- Built responsive web interfaces for 5 client projects.\\n- Optimised website performance, cutting load time by 35%.\\n- Worked with UI/UX designers to convert designs into code.",
        },
        {
          company: "Digital Media Co., Ltd",
          position: "Web Developer Intern",
          startDate: "01/2019",
          endDate: "05/2019",
          current: false,
          description:
            "- Assisted in developing small features on the company website.\\n- Wrote unit tests for front-end modules.\\n- Updated content via the content management system (CMS).",
        },
        {
          company: "Hanoi University of Science and Technology IT Student Club",
          position: "Head of Web Design",
          startDate: "09/2015",
          endDate: "06/2019",
          current: false,
          description:
            "- Designed and maintained the student club website.\\n- Trained 5 new members on HTML, CSS and JavaScript.",
        },
      ],
      educations: [
        {
          school: "Hanoi University of Science and Technology",
          degree: "Engineer",
          major: "Information Technology",
          startDate: "2015",
          endDate: "2019",
          description: "GPA 3.4/4.0 — Graduated with distinction.",
        },
        {
          school: "FPT Technology Training Center",
          degree: "Certificate",
          major: "Web Application Development",
          startDate: "2020",
          endDate: "2020",
          description: "React and TypeScript course, 3 months.",
        },
      ],
      projects: [
        {
          name: "FindWork operations dashboard",
          role: "Frontend Lead",
          startDate: "04/2024",
          endDate: "12/2024",
          description:
            "- Designed the shared component architecture and design tokens.\\n- Introduced React Query, cutting manual state code by 60%.\\n- Implemented dark mode across the whole system.",
          technologies: "Next.js, TypeScript, Tailwind CSS",
          link: "github.com/ducanh/findwork-dashboard",
        },
        {
          name: "Personal task management app",
          role: "Full-stack developer",
          startDate: "10/2023",
          endDate: "01/2024",
          description:
            "- Built a to-do list application using React.\\n- Integrated Firebase as backend and user authentication.\\n- Deployed on Vercel with over 1,000 trial users.",
          technologies: "React, Firebase, Tailwind CSS",
          link: "github.com/ducanh/todo-app",
        },
        {
          name: "Revenue analytics dashboard",
          role: "Frontend Developer",
          startDate: "07/2023",
          endDate: "09/2023",
          description:
            "- Built interactive charts displaying revenue over time.\\n- Integrated with backend API and handled real-time data.",
          technologies: "React, Chart.js, TypeScript",
          link: "github.com/ducanh/revenue-dashboard",
        },
      ],
      skills: [
        { name: "React", level: "Advanced", category: "technical" },
        { name: "TypeScript", level: "Advanced", category: "technical" },
        { name: "Next.js", level: "Intermediate", category: "technical" },
        { name: "Tailwind CSS", level: "Intermediate", category: "technical" },
        { name: "Git", level: "Intermediate", category: "technical" },
        { name: "JavaScript (ES6+)", level: "Advanced", category: "technical" },
        { name: "REST API", level: "Intermediate", category: "technical" },
        { name: "Responsive Web Design", level: "Advanced", category: "technical" },
        { name: "Communication", level: "", category: "soft" },
        { name: "Teamwork", level: "", category: "soft" },
        { name: "Self-learning new technology", level: "", category: "soft" },
        { name: "Project management", level: "", category: "soft" },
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
            "- Lập báo cáo tài chính quý/năm cho 3 công ty thành viên.\\n- Hoàn thành quyết toán thuế đúng hạn 5 năm liên tiếp, không phát sinh phạt.\\n- Làm việc trực tiếp với cơ quan thuế khi thanh tra, giải quyết phát sinh.\\n- Hướng dẫn kế toán mới về quy trình sổ sách.",
        },
        {
          company: "Công ty Cổ phần Du Lịch Saigon",
          position: "Kế toán",
          startDate: "03/2018",
          endDate: "06/2021",
          current: false,
          description:
            "- Lập phiếu thu chi, đối soát ngân hàng hàng ngày.\\n- Tính lương và bảo hiểm xã hội cho 150 nhân viên.\\n- Lưu trữ hóa đơn chứng từ theo quy định luật kế toán.",
        },
        {
          company: "Công ty TNHH Thương mại Đại Việt",
          position: "Kế toán thực tập",
          startDate: "06/2017",
          endDate: "02/2018",
          current: false,
          description:
            "- Hỗ trợ nhập liệu chứng từ và sổ sách đầu vào.\\n- Sao lưu dữ liệu phần mềm kế toán hàng tuần.\\n- Lập báo cáo hàng hóa tồn kho hàng tháng.",
        },
        {
          company: "Hội Kế toán viên Hà Nội",
          position: "Thành viên Chi hội",
          startDate: "01/2019",
          endDate: "",
          current: false,
          description:
            "- Tham gia các khóa đào tạo về luật thuế và kế toán mới nhất.\\n- Chia sẻ kinh nghiệm thực hành giữa các thành viên.",
        },
      ],
      educations: [
        {
          school: "Học viện Tài chính",
          degree: "Cử nhân",
          major: "Kế toán",
          startDate: "2013",
          endDate: "2017",
          description: "GPA 3.5/4.0 — Chứng chỉ Kế toán trưởng (2022).",
        },
        {
          school: "Viện Đào tạo Kế toán & Kiểm toán Thực hành",
          degree: "Chứng chỉ",
          major: "Phần mềm kế toán MISA",
          startDate: "2018",
          endDate: "2018",
          description: "Khóa học sử dụng MISA kế toán, 2 tháng.",
        },
      ],
      projects: [
        {
          name: "Chuyển đổi số quy trình kế toán",
          role: "Kế toán chính",
          startDate: "03/2024",
          endDate: "09/2024",
          description:
            "- Chuẩn hóa 120 nghiệp vụ và chuyển toàn bộ sổ sách lên MISA.\\n- Giảm 35% thời gian đối soát cuối tháng.\\n- Đào tạo 4 thành viên về phần mềm mới.",
          technologies: "MISA, Excel",
          link: "",
        },
        {
          name: "Quyết toán thuế năm 2023",
          role: "Phụ trách chính",
          startDate: "01/2024",
          endDate: "03/2024",
          description:
            "- Hoàn thành quyết toán thuế thu nhập doanh nghiệp và thuế GTGT.\\n- Đóng góp báo cáo cho giám đốc và cơ quan thuế.",
          technologies: "Excel, MISA, Etax",
          link: "",
        },
        {
          name: "Hệ thống lưu trữ chứng từ điện tử",
          role: "Thành viên",
          startDate: "10/2023",
          endDate: "12/2023",
          description:
            "- Quét và lưu trữ hơn 2.000 chứng từ lên hệ thống điện tử.\\n- Xây dựng thư mục lưu trữ theo tháng và loại chứng từ.",
          technologies: "Google Drive, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "Kế toán tổng hợp", level: "Thành thạo", category: "technical" },
        { name: "Báo cáo tài chính", level: "Thành thạo", category: "technical" },
        { name: "Thuế", level: "Khá", category: "technical" },
        { name: "MISA", level: "Khá", category: "technical" },
        { name: "Excel", level: "Thành thạo", category: "technical" },
        { name: "Tính lương", level: "Khá", category: "technical" },
        { name: "Đối soát tài khoản", level: "Khá", category: "technical" },
        { name: "Quản lý chứng từ", level: "Thành thạo", category: "technical" },
        { name: "Giao tiếp", level: "", category: "soft" },
        { name: "Cẩn thận, tỉ mỉ", level: "", category: "soft" },
        { name: "Làm việc độc lập", level: "", category: "soft" },
        { name: "Quản lý thời gian", level: "", category: "soft" },
        { name: "Chứng chỉ Kế toán trưởng Bộ Tài chính", level: "2022 · Bộ Tài chính", category: "certificate" },
        { name: "TOEIC 780 (Tiếng Anh thương mại)", level: "2023 · IIG Việt Nam", category: "certificate" },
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
            "- Prepared quarterly and annual financial statements for 3 subsidiaries.\\n- Completed tax finalisation on time for 5 consecutive years with no penalties.\\n- Worked directly with tax authorities during audits and resolved issues.\\n- Guided new accountants on bookkeeping processes.",
        },
        {
          company: "Saigon Tourism JSC",
          position: "Accountant",
          startDate: "03/2018",
          endDate: "06/2021",
          current: false,
          description:
            "- Prepared receipts and payments vouchers, reconciled bank accounts daily.\\n- Calculated salaries and social insurance for 150 employees.\\n- Archived invoices and vouchers in compliance with the Accounting Law.",
        },
        {
          company: "Dai Viet Trading Co., Ltd",
          position: "Accounting Intern",
          startDate: "06/2017",
          endDate: "02/2018",
          current: false,
          description:
            "- Assisted with voucher entry and initial bookkeeping.\\n- Backed up accounting software data weekly.\\n- Prepared monthly inventory reports.",
        },
        {
          company: "Hanoi Accountants Association",
          position: "Club Member",
          startDate: "01/2019",
          endDate: "",
          current: false,
          description:
            "- Attended training courses on the latest tax and accounting laws.\\n- Shared practical experience among members.",
        },
      ],
      educations: [
        {
          school: "Academy of Finance",
          degree: "Bachelor",
          major: "Accounting",
          startDate: "2013",
          endDate: "2017",
          description: "GPA 3.5/4.0 — Chief Accountant certificate (2022).",
        },
        {
          school: "Practical Accounting Training Center",
          degree: "Certificate",
          major: "MISA Accounting Software",
          startDate: "2018",
          endDate: "2018",
          description: "MISA accounting software course, 2 months.",
        },
      ],
      projects: [
        {
          name: "Accounting process digitalisation",
          role: "Lead accountant",
          startDate: "03/2024",
          endDate: "09/2024",
          description:
            "- Standardised 120 workflows and migrated all books to MISA.\\n- Cut month-end reconciliation time by 35%.\\n- Trained 4 members on the new software.",
          technologies: "MISA, Excel",
          link: "",
        },
        {
          name: "2023 tax finalisation",
          role: "Lead accountant",
          startDate: "01/2024",
          endDate: "03/2024",
          description:
            "- Completed corporate income tax and VAT finalisation.\\n- Contributed reports to the CEO and tax authorities.",
          technologies: "Excel, MISA, Etax",
          link: "",
        },
        {
          name: "Electronic voucher archiving system",
          role: "Team member",
          startDate: "10/2023",
          endDate: "12/2023",
          description:
            "- Scanned and archived over 2,000 vouchers in the electronic system.\\n- Built an archive folder structure by month and voucher type.",
          technologies: "Google Drive, Excel",
          link: "",
        },
      ],
      skills: [
        { name: "General accounting", level: "Advanced", category: "technical" },
        { name: "Financial reporting", level: "Advanced", category: "technical" },
        { name: "Taxation", level: "Intermediate", category: "technical" },
        { name: "MISA", level: "Intermediate", category: "technical" },
        { name: "Excel", level: "Advanced", category: "technical" },
        { name: "Payroll calculation", level: "Intermediate", category: "technical" },
        { name: "Account reconciliation", level: "Intermediate", category: "technical" },
        { name: "Voucher management", level: "Advanced", category: "technical" },
        { name: "Communication", level: "", category: "soft" },
        { name: "Attention to detail", level: "", category: "soft" },
        { name: "Independent work", level: "", category: "soft" },
        { name: "Time management", level: "", category: "soft" },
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
            "- Xây dựng kế hoạch nội dung đa kênh, tăng 38% lượng đăng ký tư vấn.\\n- Quản lý ngân sách quảng cáo 400 triệu/tháng, tối ưu CPL giảm 22%.\\n- Phối hợp 4 nhóm để triển khai 12 chiến dịch ra mắt sản phẩm đúng hạn.\\n- Xây dựng bộ KPI và dashboard theo dõi hiệu quả nội dung.",
        },
        {
          company: "Agency Sao Việt",
          position: "Content Executive",
          startDate: "06/2021",
          endDate: "02/2023",
          current: false,
          description:
            "- Viết và biên tập hơn 300 bài cho 8 thương hiệu khách hàng.\\n- Chạy chiến dịch ra mắt sản phẩm đạt 1,2 triệu lượt hiển thị hữu cơ.\\n- Theo dõi và báo cáo hiệu quả nội dung theo tuần cho khách hàng.",
        },
        {
          company: "Công ty TNHH Truyền thông Minh Việt",
          position: "Marketing Intern",
          startDate: "07/2020",
          endDate: "05/2021",
          current: false,
          description:
            "- Hỗ trợ sản xuất nội dung Facebook, Instagram và website.\\n- Tổng hợp dữ liệu chiến dịch, chuẩn bị báo cáo tháng cho trưởng nhóm.",
        },
        {
          company: "CLB Marketing Đại học Kinh tế Quốc dân",
          position: "Trưởng ban Truyền thông",
          startDate: "09/2018",
          endDate: "06/2020",
          current: false,
          description:
            "- Dẫn dắt nhóm 12 thành viên triển khai truyền thông cho 8 sự kiện.\\n- Tăng 60% lượt tương tác trên fanpage của câu lạc bộ.",
        },
      ],
      educations: [
        {
          school: "Đại học Kinh tế Quốc dân",
          degree: "Cử nhân",
          major: "Quản trị Marketing",
          startDate: "2014",
          endDate: "2018",
          description: "GPA 3.4/4.0 — Học bổng khuyến khích học tập 2 năm liên tiếp.",
        },
        {
          school: "Học viện Phát triển Nghề nghiệp FindWork",
          degree: "Chứng chỉ",
          major: "Digital Marketing & Performance",
          startDate: "2021",
          endDate: "2022",
          description: "Hoàn thành khóa học chuyên sâu 6 tháng; chứng chỉ Google Ads và Meta Blueprint.",
        },
      ],
      projects: [
        {
          name: "Chiến dịch “Sống khỏe mỗi ngày”",
          role: "Trưởng nhóm nội dung",
          startDate: "01/2024",
          endDate: "05/2024",
          description:
            "- Điều phối 6 thành viên, sản xuất 40 video ngắn.\\n- Đạt 2,4 triệu lượt xem hữu cơ và 8.000 lượt đăng ký mới.\\n- Tối ưu tỷ lệ giữ chân người xem, tăng 35% thời lượng xem trung bình.",
          technologies: "Facebook Ads, Google Analytics, Canva",
          link: "",
        },
        {
          name: "Website thương hiệu An Phát",
          role: "Content Lead",
          startDate: "08/2023",
          endDate: "12/2023",
          description:
            "- Xây dựng cấu trúc nội dung 12 trang sản phẩm và 30 bài blog chuẩn SEO.\\n- Tăng 45% lưu lượng truy cập hữu cơ sau 4 tháng.\\n- Chuẩn hóa giọng điệu thương hiệu trên toàn bộ website.",
          technologies: "WordPress, SEO, Google Search Console",
          link: "",
        },
        {
          name: "Landing page ra mắt sản phẩm mới",
          role: "Performance Marketing",
          startDate: "03/2024",
          endDate: "06/2024",
          description:
            "- Thiết kế phễu chuyển đổi và 5 mẫu landing page A/B testing.\\n- Tăng 28% tỷ lệ chuyển đổi và giảm 18% chi phí trên mỗi lead.\\n- Phối hợp sales để đồng bộ thông điệp và kịch bản tư vấn.",
          technologies: "Google Ads, GA4, Hotjar",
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
        { name: "Email Marketing", level: "Khá", category: "technical" },
        { name: "Tối ưu chuyển đổi", level: "Khá", category: "technical" },
        { name: "Quản lý dự án", level: "Khá", category: "technical" },
        { name: "Giao tiếp", level: "", category: "soft" },
        { name: "Làm việc nhóm", level: "", category: "soft" },
        { name: "Tư duy sáng tạo", level: "", category: "soft" },
        { name: "IELTS 7.0 (Tiếng Anh thương mại)", level: "2023 · IDP Education", category: "certificate" },
        { name: "Google Ads Search & Display Certification", level: "2024 · Google Skillshop", category: "certificate" },
        { name: "Nhân viên xuất sắc Quý IV/2024", level: "2024 · Công ty Cổ phần An Phát", category: "award" },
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
            "- Built the multi-channel content plan, lifting consultation sign-ups by 38%.\\n- Managed a VND 400 million monthly ad budget, cutting CPL by 22%.\\n- Coordinated 4 teams to launch 12 product campaigns on schedule.\\n- Built KPIs and dashboards to track content performance.",
        },
        {
          company: "Sao Viet Agency",
          position: "Content Executive",
          startDate: "06/2021",
          endDate: "02/2023",
          current: false,
          description:
            "- Wrote and edited over 300 articles for 8 client brands.\\n- Ran product launch campaigns reaching 1.2 million organic impressions.\\n- Tracked and reported weekly content performance to clients.",
        },
        {
          company: "Minh Viet Communications Co., Ltd",
          position: "Marketing Intern",
          startDate: "07/2020",
          endDate: "05/2021",
          current: false,
          description:
            "- Assisted content production for Facebook, Instagram and the website.\\n- Compiled campaign data and prepared monthly reports for the team lead.",
        },
        {
          company: "National Economics University Marketing Club",
          position: "Head of Communications",
          startDate: "09/2018",
          endDate: "06/2020",
          current: false,
          description:
            "- Led a team of 12 members to run communications for 8 events.\\n- Increased club fanpage engagement by 60%.",
        },
      ],
      educations: [
        {
          school: "National Economics University",
          degree: "Bachelor",
          major: "Marketing Management",
          startDate: "2014",
          endDate: "2018",
          description: "GPA 3.4/4.0 — Academic scholarship for two consecutive years.",
        },
        {
          school: "FindWork Career Academy",
          degree: "Certificate",
          major: "Digital Marketing & Performance",
          startDate: "2021",
          endDate: "2022",
          description: "Completed a 6-month intensive course; Google Ads and Meta Blueprint certified.",
        },
      ],
      projects: [
        {
          name: "“Live Well Every Day” campaign",
          role: "Content team lead",
          startDate: "01/2024",
          endDate: "05/2024",
          description:
            "- Coordinated 6 members and produced 40 short videos.\\n- Reached 2.4 million organic views and 8,000 new sign-ups.\\n- Optimised view retention, increasing average watch time by 35%.",
          technologies: "Facebook Ads, Google Analytics, Canva",
          link: "",
        },
        {
          name: "An Phat brand website",
          role: "Content Lead",
          startDate: "08/2023",
          endDate: "12/2023",
          description:
            "- Built content structure for 12 product pages and 30 SEO-optimised blog posts.\\n- Increased organic traffic by 45% after 4 months.\\n- Standardised brand voice across the whole website.",
          technologies: "WordPress, SEO, Google Search Console",
          link: "",
        },
        {
          name: "New product landing page",
          role: "Performance Marketing",
          startDate: "03/2024",
          endDate: "06/2024",
          description:
            "- Designed conversion funnels and 5 A/B test landing pages.\\n- Increased conversion rate by 28% and cut cost per lead by 18%.\\n- Synced messaging and sales scripts with the sales team.",
          technologies: "Google Ads, GA4, Hotjar",
          link: "",
        },
      ],
      skills: [
        { name: "SEO Content", level: "Advanced", category: "technical" },
        { name: "Google Ads", level: "Intermediate", category: "technical" },
        { name: "Facebook Ads", level: "Advanced", category: "technical" },
        { name: "Data analysis", level: "Intermediate", category: "technical" },
        { name: "Google Analytics", level: "Intermediate", category: "technical" },
        { name: "Canva", level: "Advanced", category: "technical" },
        { name: "Email Marketing", level: "Intermediate", category: "technical" },
        { name: "Conversion rate optimisation", level: "Intermediate", category: "technical" },
        { name: "Project management", level: "Intermediate", category: "technical" },
        { name: "Communication", level: "", category: "soft" },
        { name: "Teamwork", level: "", category: "soft" },
        { name: "Creative thinking", level: "", category: "soft" },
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
    personalInfo: {
      ...content.personalInfo,
      avatarUrl: sampleAvatar(meta.code),
    },
    experiences: content.experiences.map((item) => ({ ...item })),
    educations: content.educations.map((item) => ({ ...item })),
    projects: content.projects.map((item) => ({ ...item })),
    skills: content.skills.map((item) => ({ ...item })),
  };
}
