"use client";

import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  ClipboardList,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  UserSearch,
} from "lucide-react";

const TOOLS = [
  {
    href: "/recruiter/tools/ai-job-description",
    icon: Briefcase,
    title: "Tạo JD bằng AI",
    description:
      "Tạo bản nháp tin tuyển dụng rõ ràng, hấp dẫn và có cảnh báo chất lượng trước khi đăng.",
    badge: "JD",
    tone: "bg-sky text-brand",
  },
  {
    href: "/recruiter/tools/candidate-screening",
    icon: ShieldCheck,
    title: "Sàng lọc CV",
    description:
      "Chấm điểm mức độ phù hợp của ứng viên dựa trên bằng chứng trong CV, AI chỉ giải thích kết quả.",
    badge: "Screening",
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    href: "/recruiter/tools/talent-search",
    icon: UserSearch,
    title: "Tìm nhân tài",
    description:
      "Tìm ứng viên trong kho hồ sơ bằng câu lệnh tự nhiên, AI chuyển thành tiêu chí kỹ năng.",
    badge: "Search",
    tone: "bg-indigo-50 text-indigo-600",
  },
  {
    href: "/recruiter/tools/interview-generator",
    icon: ClipboardList,
    title: "Tạo câu hỏi phỏng vấn",
    description:
      "Tạo bộ câu hỏi theo vị trí, cấp bậc và nhóm năng lực, kèm dàn ý trả lời và thang điểm.",
    badge: "Interview",
    tone: "bg-purple-50 text-purple-600",
  },
];

export default function RecruiterAiToolsPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-brand/20 bg-gradient-to-br from-brand-soft via-white to-white p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong ring-1 ring-brand/20">
          <Sparkles className="h-3.5 w-3.5" />
          AI tuyển dụng
        </span>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Trợ lý AI cho nhà tuyển dụng
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Tăng tốc các bước tuyển dụng lặp lại: viết JD, sàng lọc CV, tìm nhân
          tài và chuẩn bị câu hỏi phỏng vấn. Kết quả AI chỉ mang tính hỗ trợ,
          quyết định cuối cùng thuộc về bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${tool.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft ring-1 ring-line">
                  {tool.badge}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-ink transition-colors group-hover:text-brand">
                {tool.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                {tool.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                Sử dụng ngay <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      <section className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900">
          <Lightbulb className="h-4 w-4" />
          Lưu ý khi dùng AI
        </h3>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-800">
          <li>
            • Luôn kiểm tra lại nội dung AI tạo ra trước khi gửi ứng viên hoặc
            đăng tin.
          </li>
          <li>
            • Không đưa thông tin cá nhân nhạy cảm của ứng viên vào nội dung
            không cần thiết.
          </li>
          <li>
            • Điểm số và gợi ý chỉ là tham khảo, không thay thế đánh giá của
            con người.
          </li>
        </ul>
      </section>
    </div>
  );
}
