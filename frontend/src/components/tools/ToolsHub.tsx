"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  ClipboardList,
  Compass,
  FileSearch,
  FileText,
  Gauge,
  LineChart,
  Mail,
  Mic,
  ShieldCheck,
  Sparkles,
  UserSearch,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ToolItem {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
  highlight?: boolean;
}

interface ToolGroup {
  id: string;
  title: string;
  description: string;
  tools: ToolItem[];
}

const CANDIDATE_GROUPS: ToolGroup[] = [
  {
    id: "01",
    title: "CV & Ứng tuyển",
    description:
      "Tạo hồ sơ nổi bật, kiểm tra chuẩn ATS và luyện phỏng vấn trước khi ứng tuyển.",
    tools: [
      {
        href: "/cv",
        icon: FileText,
        title: "Tạo CV AI",
        description:
          "Tạo CV chuyên nghiệp theo 45 mẫu có sẵn (Harvard, ATS, chuyên nghiệp, ấn tượng...), xem trước trực tiếp và xuất PDF. AI là tùy chọn, bạn hoàn toàn có thể tự viết.",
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
        href: "/tools/interview-coach",
        icon: Mic,
        title: "AI Interview Coach",
        description:
          "Luyện phỏng vấn theo đúng vị trí: AI tạo câu hỏi, chấm điểm từng câu trả lời và tổng kết điểm mạnh, điểm cần cải thiện.",
        tag: "AI",
      },
      {
        href: "/tools/skill-gap",
        icon: Gauge,
        title: "AI Skill Gap Analyzer",
        description:
          "So sánh kỹ năng hiện có với yêu cầu công việc mục tiêu. Điểm số tính từ bằng chứng trong CV, AI chỉ giải thích và gợi ý.",
        tag: "AI",
      },
    ],
  },
  {
    id: "02",
    title: "Phát triển sự nghiệp",
    description:
      "Hiểu rõ năng lực, chọn hướng đi phù hợp và lên kế hoạch học tập cụ thể.",
    tools: [
      {
        href: "/tools/career-advisor",
        icon: Compass,
        title: "AI Career Advisor",
        description:
          "Gợi ý hướng nghề nghiệp dựa trên học vấn, kỹ năng, sở thích và mục tiêu. Mức lương tham chiếu lấy từ tin tuyển dụng thật.",
        tag: "AI",
      },
      {
        href: "/tools/learning-roadmap",
        icon: BookOpen,
        title: "AI Learning Roadmap",
        description:
          "Tạo lộ trình học cá nhân hóa theo vị trí mục tiêu và quỹ thời gian, chia thành các giai đoạn có kết quả rõ ràng.",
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
    ],
  },
  {
    id: "03",
    title: "Công cụ & Kiến thức",
    description:
      "Dữ liệu thị trường và kiến thức nền tảng để đưa ra quyết định tự tin hơn.",
    tools: [
      {
        href: "/tools/salary-survey",
        icon: LineChart,
        title: "Khảo sát lương thị trường",
        description:
          "Tổng hợp mức lương thực tế từ các tin tuyển dụng đang mở, phân theo ngành nghề và khu vực.",
        tag: "Dữ liệu",
      },
      {
        href: "/career-guide",
        icon: BookOpen,
        title: "Cẩm nang nghề nghiệp",
        description:
          "Hướng dẫn viết CV, phỏng vấn, thương lượng lương và định hướng phát triển sự nghiệp.",
        tag: "Kiến thức",
      },
    ],
  },
];

const RECRUITER_TOOLS: ToolItem[] = [
  {
    href: "/recruiter/tools/ai-job-description",
    icon: Briefcase,
    title: "AI Job Description Generator",
    description:
      "Tạo bản nháp tin tuyển dụng rõ ràng, hấp dẫn, không phân biệt đối xử và có cảnh báo chất lượng trước khi đăng.",
    tag: "AI",
    highlight: true,
  },
  {
    href: "/recruiter/tools/candidate-screening",
    icon: ShieldCheck,
    title: "AI Candidate Screening",
    description:
      "Sàng lọc ứng viên đã ứng tuyển theo kỹ năng yêu cầu. Điểm số tính từ bằng chứng trong CV, AI chỉ giải thích.",
    tag: "AI",
  },
  {
    href: "/recruiter/tools/talent-search",
    icon: UserSearch,
    title: "AI Talent Search",
    description:
      "Tìm ứng viên trong kho hồ sơ đã ứng tuyển bằng câu lệnh tự nhiên, AI chuyển thành tiêu chí kỹ năng và từ khóa.",
    tag: "AI",
  },
  {
    href: "/recruiter/tools/interview-generator",
    icon: ClipboardList,
    title: "AI Interview Question Generator",
    description:
      "Tạo bộ câu hỏi phỏng vấn theo vị trí, cấp bậc và nhóm năng lực, kèm dàn ý trả lời tốt và thang điểm gợi ý.",
    tag: "AI",
  },
];

function ToolCard({ tool }: { tool: ToolItem }) {
  return (
    <Link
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
      <h3 className="mt-4 text-base font-bold text-ink transition-colors group-hover:text-brand">
        {tool.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {tool.description}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
        Sử dụng ngay{" "}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function GroupSection({ group }: { group: ToolGroup }) {
  return (
    <section className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
          {group.id}
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink">{group.title}</h2>
          <p className="text-xs leading-relaxed text-muted">
            {group.description}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.tools.map((tool) => (
          <ToolCard key={tool.href} tool={tool} />
        ))}
      </div>
    </section>
  );
}

export function ToolsHub() {
  const { user, isLoading } = useAuth();
  const role = user?.role;
  const isRecruiter = role === "ROLE_RECRUITER";
  const isAdmin = role === "ROLE_ADMIN";

  return (
    <div className="cl-container space-y-8 py-6">
      <PageHero
        eyebrow={
          isRecruiter
            ? "Công cụ AI cho nhà tuyển dụng"
            : "Công cụ AI & Nghề nghiệp"
        }
        title={
          isRecruiter
            ? "Tuyển đúng người, nhanh hơn"
            : "Chuẩn bị tốt hơn cho bước tiếp theo"
        }
        description={
          isRecruiter
            ? "Bộ công cụ AI giúp bạn viết tin tuyển dụng, sàng lọc hồ sơ, tìm ứng viên và chuẩn bị câu hỏi phỏng vấn hiệu quả."
            : "Các công cụ miễn phí giúp bạn tạo hồ sơ nổi bật, hiểu rõ thu nhập và đưa ra quyết định nghề nghiệp tự tin hơn."
        }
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

      {!isLoading && isRecruiter && (
        <>
          <section className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
                AI
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">
                  Công cụ AI tuyển dụng
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                  Chỉ dành cho nhà tuyển dụng. Dữ liệu ứng viên chỉ gồm những
                  người đã ứng tuyển vào tin của công ty bạn.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RECRUITER_TOOLS.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </section>

          <div className="cl-card flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-ink-soft">
              Quản lý tin tuyển dụng và hồ sơ ứng viên của bạn.
            </p>
            <Link
              href="/recruiter/jobs"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
            >
              <Briefcase className="h-4 w-4" />
              Quản lý tin tuyển dụng
            </Link>
          </div>
        </>
      )}

      {!isLoading && !isRecruiter && !isAdmin && (
        <>
          {CANDIDATE_GROUPS.map((group) => (
            <GroupSection key={group.id} group={group} />
          ))}
        </>
      )}

      {!isLoading && isAdmin && (
        <>
          <div className="rounded-xl border border-line bg-canvas p-4 text-xs leading-relaxed text-muted">
            Bạn đang xem với quyền quản trị viên: toàn bộ công cụ của ứng viên và
            nhà tuyển dụng được hiển thị để kiểm tra.
          </div>
          {CANDIDATE_GROUPS.map((group) => (
            <GroupSection key={group.id} group={group} />
          ))}
          <section className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
                AI
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">
                  Công cụ AI tuyển dụng
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                  Dành riêng cho nhà tuyển dụng.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RECRUITER_TOOLS.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
