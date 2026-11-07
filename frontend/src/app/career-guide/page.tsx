import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { CAREER_GUIDES } from "@/lib/career-guide";
import { guideVisual } from "@/lib/guide-visuals";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cẩm nang nghề nghiệp",
  description:
    "Hướng dẫn viết CV, phỏng vấn, thương lượng lương và định hướng sự nghiệp từ FindWork.",
};

export default function CareerGuidePage() {
  const [featured, ...rest] = CAREER_GUIDES;

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Cẩm nang nghề nghiệp"
        title="Kiến thức giúp bạn tiến xa hơn"
        description="Tổng hợp hướng dẫn thực tế về CV, phỏng vấn, lương thưởng và phát triển sự nghiệp, được biên soạn dành riêng cho ứng viên Việt Nam."
        icon={BookOpen}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-brand" />{" "}
            {CAREER_GUIDES.length} bài viết
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Clock className="h-3.5 w-3.5 text-brand" /> Nội dung ngắn gọn, dễ
            áp dụng
          </span>
        </div>
      </PageHero>

      {featured && (
        <section>
          <Link
            href={`/career-guide/${featured.slug}`}
            className="cl-card cl-card-hover group grid grid-cols-1 gap-6 overflow-hidden p-5 sm:p-7 lg:grid-cols-[1.4fr_1fr] lg:items-center"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
                <Sparkles className="h-3.5 w-3.5" /> Bài viết nổi bật
              </span>
              <h2 className="mt-3 text-xl font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-2xl">
                {featured.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {featured.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span className="rounded-full bg-canvas px-2.5 py-1 font-semibold text-ink-soft ring-1 ring-line">
                  {featured.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {featured.readTime}
                </span>
              </div>
              <span className="cl-btn cl-btn-primary mt-5">
                Đọc bài viết <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <div className="relative hidden h-48 items-center justify-center overflow-hidden rounded-xl bg-sky lg:flex">
              <span
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/70"
              />
              {(() => {
                const FeaturedIcon = guideVisual(featured.category).icon;
                return (
                  <FeaturedIcon className="relative h-16 w-16 text-brand/40" />
                );
              })()}
            </div>
          </Link>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-line pb-3">
          <h2 className="cl-section-title">Tất cả bài viết</h2>
          <span className="text-xs text-muted">
            Chọn chủ đề bạn đang quan tâm
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((guide) => {
            const visual = guideVisual(guide.category);
            const Icon = visual.icon;
            return (
              <Link
                key={guide.slug}
                href={`/career-guide/${guide.slug}`}
                className="cl-card cl-card-hover group flex h-full flex-col overflow-hidden"
              >
                <div className="relative flex h-28 items-center justify-center bg-sky">
                  <Icon className="h-10 w-10 text-brand/40" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-strong">
                    {guide.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition-colors group-hover:text-brand">
                    {guide.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-xs leading-5 text-muted">
                    {guide.excerpt}
                  </p>
                  <span className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[11px] text-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {guide.readTime}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-brand">
                      Đọc tiếp <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
