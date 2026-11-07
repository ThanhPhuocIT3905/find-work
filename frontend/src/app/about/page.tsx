import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Về FindWork",
  description:
    "FindWork là nền tảng kết nối ứng viên tài năng với các doanh nghiệp hàng đầu Việt Nam, minh bạch và miễn phí cho ứng viên.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Minh bạch & tin cậy",
    description:
      "Thông tin tuyển dụng rõ ràng, hồ sơ được bảo mật và quy trình ứng tuyển công khai để cả hai bên yên tâm.",
  },
  {
    icon: Zap,
    title: "Nhanh chóng & hiệu quả",
    description:
      "Ứng viên nộp hồ sơ trong vài phút, nhà tuyển dụng tiếp cận đúng người và theo dõi tiến trình ngay trên nền tảng.",
  },
  {
    icon: HeartHandshake,
    title: "Đồng hành lâu dài",
    description:
      "Chúng tôi không chỉ kết nối một lần mà còn hỗ trợ phát triển sự nghiệp và xây dựng đội ngũ bền vững.",
  },
];

const STEPS = [
  {
    icon: Users,
    title: "Tạo tài khoản",
    description:
      "Đăng ký miễn phí với vai trò ứng viên hoặc nhà tuyển dụng chỉ trong một phút.",
  },
  {
    icon: Briefcase,
    title: "Kết nối cơ hội",
    description:
      "Ứng viên tìm việc phù hợp và nộp hồ sơ; nhà tuyển dụng đăng tin và tiếp cận nhân tài.",
  },
  {
    icon: CheckCircle2,
    title: "Theo dõi & thành công",
    description:
      "Cập nhật trạng thái hồ sơ theo thời gian thực, trao đổi minh bạch và sẵn sàng cho bước tiếp theo.",
  },
];

export default function AboutPage() {
  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Về FindWork"
        title="Kết nối đúng người, đúng cơ hội"
        description="FindWork ra đời với mục tiêu đơn giản: giúp ứng viên tìm được công việc phù hợp và giúp doanh nghiệp xây dựng đội ngũ tài năng một cách nhanh chóng, minh bạch và nhân văn."
        icon={Sparkles}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            Khám phá việc làm
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            Tham gia ngay
          </Link>
        </div>
      </PageHero>

      {/* Sứ mệnh */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Target className="h-5 w-5 text-brand" />
            Sứ mệnh của chúng tôi
          </h2>
          <p className="text-sm leading-relaxed text-ink-soft">
            Chúng tôi tin rằng mỗi người đều xứng đáng có một công việc ý nghĩa
            và mỗi doanh nghiệp đều cần đúng người để phát triển. FindWork được
            xây dựng để rút ngắn khoảng cách giữa hai bên bằng công nghệ hiện
            đại, dữ liệu rõ ràng và trải nghiệm thân thiện.
          </p>
          <p className="text-sm leading-relaxed text-ink-soft">
            Nền tảng tập trung vào lĩnh vực công nghệ và kinh doanh, nơi nhu cầu
            tuyển dụng thay đổi nhanh và ứng viên cần thông tin minh bạch để đưa
            ra quyết định đúng đắn.
          </p>
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            {[
              { icon: Globe2, label: "Phạm vi toàn quốc" },
              { icon: ShieldCheck, label: "Thông tin xác thực" },
              { icon: Zap, label: "Ứng tuyển tức thì" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-semibold text-ink-soft"
              >
                <item.icon className="h-4 w-4 text-brand" />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-brand">
              <Building2 className="h-4 w-4" />
            </span>
            FindWork hôm nay
          </h3>
          <div className="space-y-2.5">
            {[
              { value: "Miễn phí", label: "cho ứng viên tìm việc" },
              { value: "24/7", label: "truy cập mọi lúc, mọi nơi" },
              {
                value: "1 nền tảng",
                label: "cho cả ứng viên & nhà tuyển dụng",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-line bg-canvas px-3 py-2.5"
              >
                <p className="text-base font-bold text-ink">
                  {stat.value}
                </p>
                <p className="text-[11px] text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Giá trị */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Giá trị chúng tôi theo đuổi
          </h2>
          <p className="mt-1 text-sm text-muted">
            Những nguyên tắc định hướng mọi sản phẩm và dịch vụ của FindWork.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VALUES.map((value) => (
            <article
              key={value.title}
              className="cl-card cl-card-hover p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
                <value.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Cách hoạt động */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-ink">
            FindWork hoạt động như thế nào?
          </h2>
          <p className="mt-1 text-sm text-muted">
            Ba bước đơn giản để bắt đầu hành trình.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <article
              key={step.title}
              className="cl-card relative p-6"
            >
              <span className="absolute right-5 top-5 text-3xl font-bold text-slate-100">
                0{index + 1}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-10">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky"
        />
        <div className="relative">
          <h2 className="text-xl font-bold text-ink sm:text-2xl">
            Sẵn sàng cho bước tiếp theo?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            Dù bạn đang tìm việc hay tìm người, FindWork luôn có một nơi dành cho
            bạn.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
            >
              Tìm việc làm
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              Liên hệ với chúng tôi
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
