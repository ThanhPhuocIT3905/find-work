"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CAREER_GUIDES, getCareerGuide } from "@/lib/career-guide";
import { formatDate } from "@/lib/format";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronRight,
  Clock,
  Lightbulb,
  Sparkles,
} from "lucide-react";

export default function CareerGuideDetail() {
  const params = useParams<{ slug: string }>();
  const guide = getCareerGuide(params.slug);

  if (!guide) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <BookOpen className="mx-auto h-12 w-12 text-line" />
        <h1 className="mt-4 text-xl font-bold text-ink">
          Không tìm thấy bài viết
        </h1>
        <p className="mt-2 text-sm text-muted">
          Bài viết có thể đã được di chuyển hoặc không còn tồn tại.
        </p>
        <Link
          href="/career-guide"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          <ArrowLeft className="h-4 w-4" /> Về cẩm nang nghề nghiệp
        </Link>
      </div>
    );
  }

  const related = CAREER_GUIDES.filter(
    (item) => item.slug !== guide.slug,
  ).slice(0, 3);

  return (
    <div className="cl-container py-6">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="transition hover:text-brand">
          Trang chủ
        </Link>
        <ChevronRight className="h-3 w-3 text-line" />
        <Link href="/career-guide" className="transition hover:text-brand">
          Cẩm nang nghề nghiệp
        </Link>
        <ChevronRight className="h-3 w-3 text-line" />
        <span className="line-clamp-1 font-medium text-ink-soft">
          {guide.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <header className="cl-card relative overflow-hidden px-6 py-8 sm:px-10 sm:py-10">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
                <Sparkles className="h-3.5 w-3.5" />
                {guide.category}
              </span>
              <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
                {guide.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {guide.excerpt}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-[11px] text-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {guide.readTime}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" /> Cập nhật{" "}
                  {formatDate(guide.updatedAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" /> FindWork Editorial
                </span>
              </div>
            </div>
          </header>

          <div className="cl-card mt-6 space-y-8 p-6 sm:p-8">
            {guide.sections.map((section, index) => (
              <section key={section.heading} className="scroll-mt-24">
                <h2 className="flex items-start gap-2.5 text-lg font-bold text-ink">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky text-xs font-bold text-brand">
                    {index + 1}
                  </span>
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 pl-8">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                      className="text-sm leading-relaxed text-ink-soft"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-xl bg-canvas p-4 ring-1 ring-line">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2 text-sm text-ink-soft"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Lời khuyên từ FindWork
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Mỗi hành trình nghề nghiệp là khác nhau. Hãy chọn lọc thông
                  tin phù hợp với hoàn cảnh của bạn và bắt đầu từ những bước
                  nhỏ, kiên trì mỗi ngày.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/career-guide"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              <ArrowLeft className="h-4 w-4" /> Tất cả bài viết
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
            >
              Tìm việc làm ngay <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-20 lg:h-fit">
          <div className="cl-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <BookOpen className="h-4 w-4 text-brand" /> Bài viết liên quan
            </h2>
            <div className="mt-3 space-y-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/career-guide/${item.slug}`}
                  className="group block rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-sky/50"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                    {item.category}
                  </span>
                  <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-ink-soft transition group-hover:text-brand">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-brand/40 blur-2xl"
            />
            <div className="relative">
              <Briefcase className="h-7 w-7 text-blue-200" />
              <h2 className="mt-2 text-base font-bold">Sẵn sàng ứng tuyển?</h2>
              <p className="mt-1 text-xs leading-relaxed text-blue-100">
                Hàng trăm vị trí đang mở từ các doanh nghiệp hàng đầu đang chờ
                bạn.
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-brand transition hover:bg-sky"
              >
                Khám phá việc làm <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
