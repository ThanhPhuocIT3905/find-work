"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileText,
  Lock,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

const CAPABILITIES: Record<
  string,
  { icon: typeof Sparkles; title: string; description: string }[]
> = {
  ROLE_CANDIDATE: [
    {
      icon: Briefcase,
      title: "Tìm việc bằng câu tự nhiên",
      description: "Lọc theo vị trí, địa điểm, mức lương ngay trong cuộc trò chuyện.",
    },
    {
      icon: FileText,
      title: "Đọc và cải thiện CV",
      description: "Gợi ý nội dung, kỹ năng còn thiếu dựa trên CV thật của bạn.",
    },
    {
      icon: Target,
      title: "Theo dõi ứng tuyển",
      description: "Giải thích trạng thái hồ sơ và bước tiếp theo cần làm.",
    },
    {
      icon: Mic,
      title: "Chuẩn bị phỏng vấn",
      description: "Gợi ý câu hỏi và cách trả lời theo đúng vị trí ứng tuyển.",
    },
  ],
  ROLE_RECRUITER: [
    {
      icon: FileText,
      title: "Soạn JD nhanh",
      description: "Tạo mô tả công việc, kỹ năng và quyền lợi từ yêu cầu ngắn.",
    },
    {
      icon: BarChart3,
      title: "Đọc số liệu tuyển dụng",
      description: "Tin nào nhiều ứng viên, tin nào đang ế — trả lời từ dữ liệu thật.",
    },
    {
      icon: Users,
      title: "Phân tích ứng viên",
      description: "Tổng hợp hồ sơ và trạng thái xử lý của từng tin tuyển dụng.",
    },
    {
      icon: Target,
      title: "Gợi ý cải thiện tin",
      description: "Chỉ ra điểm chưa ổn trong JD và cách thu hút ứng viên.",
    },
  ],
  ROLE_ADMIN: [
    {
      icon: BarChart3,
      title: "Thống kê tuyển dụng",
      description: "Tổng hợp tin đang tuyển, đơn ứng tuyển và ngành nổi bật.",
    },
    {
      icon: Users,
      title: "Số liệu người dùng",
      description: "Ứng viên, nhà tuyển dụng và tài khoản bị khóa.",
    },
    {
      icon: ShieldCheck,
      title: "Hỗ trợ quản trị",
      description: "Tra cứu nhanh tình hình hệ thống trước khi ra quyết định.",
    },
    {
      icon: Target,
      title: "Phát hiện bất thường",
      description: "Gợi ý các tin cần kiểm tra dựa trên dữ liệu hiện có.",
    },
  ],
  GUEST: [
    {
      icon: Briefcase,
      title: "Khám phá việc làm",
      description: "Tìm hiểu cách trợ lý hỗ trợ tìm việc theo nhu cầu.",
    },
    {
      icon: FileText,
      title: "Tư vấn CV",
      description: "Đăng nhập để trợ lý đọc CV và gợi ý cải thiện cụ thể.",
    },
    {
      icon: Target,
      title: "Định hướng nghề nghiệp",
      description: "Gợi ý hướng đi dựa trên kỹ năng và dữ liệu tuyển dụng.",
    },
    {
      icon: ShieldCheck,
      title: "Riêng tư & an toàn",
      description: "Chỉ truy cập dữ liệu của chính tài khoản đang đăng nhập.",
    },
  ],
};

const ROLE_LABEL: Record<string, string> = {
  ROLE_CANDIDATE: "Ứng viên",
  ROLE_RECRUITER: "Nhà tuyển dụng",
  ROLE_ADMIN: "Quản trị viên",
  GUEST: "Khách",
};

export function AssistantPageClient() {
  const { user, isLoading } = useAuth();
  const role = user?.role ?? "GUEST";
  const capabilities = CAPABILITIES[role] ?? CAPABILITIES.GUEST;

  return (
    <div className="bg-canvas">
      <div className="cl-container py-6 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-[0_6px_16px_rgba(8,102,217,0.3)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">
                  FindWork AI Assistant
                </h1>
                {!isLoading && (
                  <span className="rounded-full bg-sky px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-strong">
                    {ROLE_LABEL[role]}
                  </span>
                )}
              </div>
              <p className="mt-1 max-w-[560px] text-[13px] leading-relaxed text-ink-soft">
                Trợ lý tuyển dụng và phát triển sự nghiệp — hiểu hồ sơ của bạn và kết
                nối trực tiếp với việc làm, CV, ứng tuyển trên FindWork.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink-soft">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              Dữ liệu thật
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <Lock className="h-3.5 w-3.5 text-brand" />
              Riêng tư
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              Có xác nhận
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_296px]">
          <div className="h-[calc(100vh-250px)] min-h-[520px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
            <AssistantChat variant="page" />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                Trợ lý có thể làm
              </p>
              <ul className="mt-3 space-y-3">
                {capabilities.map((item) => (
                  <li key={item.title} className="flex gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
                      <item.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                Đi nhanh
              </p>
              <div className="mt-2.5 space-y-1">
                {quickLinks(role).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center justify-between rounded-lg px-2 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-sky hover:text-brand-strong"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-brand" />
                  </Link>
                ))}
              </div>
            </div>

            <p className="px-1 text-[10.5px] leading-relaxed text-muted">
              Trợ lý chỉ truy cập dữ liệu của tài khoản đang đăng nhập. Các thao tác
              quan trọng như đăng tin hay ứng tuyển luôn cần bạn xác nhận.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function quickLinks(role: string) {
  if (role === "ROLE_RECRUITER") {
    return [
      { href: "/recruiter/jobs", label: "Quản lý tin tuyển dụng" },
      { href: "/recruiter/ai-tools", label: "Công cụ AI tuyển dụng" },
      { href: "/recruiter/company", label: "Hồ sơ công ty" },
    ];
  }
  if (role === "ROLE_ADMIN") {
    return [
      { href: "/admin/dashboard", label: "Bảng điều khiển" },
      { href: "/admin/jobs", label: "Quản lý tin tuyển dụng" },
      { href: "/admin/users", label: "Quản lý người dùng" },
    ];
  }
  return [
    { href: "/jobs", label: "Tìm việc làm" },
    { href: "/cv", label: "CV của tôi" },
    { href: "/tools", label: "Công cụ AI & nghề nghiệp" },
  ];
}
