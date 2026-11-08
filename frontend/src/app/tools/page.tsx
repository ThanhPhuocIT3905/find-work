import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  FileSearch,
  FileText,
  LineChart,
  Mail,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Công cụ nghề nghiệp",
  description:
    "Bộ công cụ miễn phí giúp ứng viên tạo CV, kiểm tra ATS, so khớp việc làm, viết thư xin việc và tính lương.",
};

const TOOLS = [
  {
    href: "/cv",
    icon: FileText,
    title: "Tạo CV AI",
    description:
      "Tạo CV chuyên nghiệp theo 20 mẫu có sẵn (Harvard, ATS, chuyên nghiệp, ấn tượng...), xem trước trực tiếp và xuất PDF. AI là tùy chọn, bạn hoàn toàn có thể tự viết.",
    tag: "Mới",
    highlight: true,
  },
  {
    href: "/tools/ats-check",
    icon: ShieldCheck,
    title: "Kiểm tra CV chuẩn ATS",
    description:
      "Phát hiện từ khóa còn thiếu, nội dung chung chung và nhận gợi ý cải thiện để vượt qua hệ thống lọc hồ sơ tự động.",
    tag: "AI",
  },
  {
    href: "/tools/cv-matching",
    icon: FileSearch,
    title: "So khớp CV với việc làm",
    description:
      "Chọn CV và tin tuyển dụng để xem mức độ phù hợp, kỹ năng đã đáp ứng và kỹ năng cần bổ sung.",
    tag: "AI",
  },
  {
    href: "/tools/cover-letter",
    icon: Mail,
    title: "AI viết thư xin việc",
    description:
      "Tạo cover letter cá nhân hóa dựa trên CV và mô tả công việc, có thể chỉnh sửa trước khi gửi.",
    tag: "AI",
  },
  {
    href: "/tools/salary-calculator",
    icon: Calculator,
    title: "Tính lương Gross - Net",
    description:
      "Quy đổi lương Gross sang Net và ngược lại, bao gồm bảo hiểm bắt buộc và thuế thu nhập cá nhân.",
    tag: "Phổ biến",
  },
  {
    href: "/career-guide",
    icon: BookOpen,
    title: "Cẩm nang nghề nghiệp",
    description:
      "Hướng dẫn viết CV, phỏng vấn, thương lượng lương và định hướng phát triển sự nghiệp.",
    tag: "Kiến thức",
  },
  {
    href: "/jobs",
    icon: LineChart,
    title: "Khảo sát lương thị trường",
    description:
      "Xem mức lương thực tế từ các tin tuyển dụng đang mở để đưa ra kỳ vọng hợp lý.",
    tag: "Dữ liệu",
  },
];

export default function ToolsPage() {
  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ nghề nghiệp"
        title="Chuẩn bị tốt hơn cho bước tiếp theo"
        description="Các công cụ miễn phí giúp bạn tạo hồ sơ nổi bật, hiểu rõ thu nhập và đưa ra quyết định nghề nghiệp tự tin hơn."
        icon={Sparkles}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Wallet className="h-3.5 w-3.5 text-brand" /> Miễn phí 100%
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> Cập nhật liên tục
          </span>
        </div>
      </PageHero>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className={
              tool.highlight
                ? "cl-card cl-card-hover group flex h-full flex-col border-brand/30 bg-white p-5 ring-1 ring-brand/10"
                : "cl-card cl-card-hover group flex h-full flex-col p-5"
            }
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
                <tool.icon className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft ring-1 ring-line">
                {tool.tag}
              </span>
            </div>
            <h2 className="mt-4 text-base font-bold text-ink transition-colors group-hover:text-brand">
              {tool.title}
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
              {tool.description}
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
              Sử dụng ngay{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
