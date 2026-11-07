import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { FileText, Mail } from "lucide-react";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface LegalDocumentProps {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
}

export function LegalDocument({
  title,
  description,
  updatedAt,
  sections,
}: LegalDocumentProps) {
  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Văn bản pháp lý"
        title={title}
        description={description}
        icon={FileText}
      >
        <p className="mt-4 inline-flex items-center rounded border border-line bg-white px-3 py-1 text-[11px] font-medium text-ink-soft">
          Cập nhật lần cuối: {updatedAt}
        </p>
      </PageHero>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Mục lục */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 ">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Mục lục
            </h2>
            <ol className="mt-3 space-y-1.5 text-xs">
              {sections.map((section, index) => (
                <li key={section.title}>
                  <a
                    href={`#muc-${index + 1}`}
                    className="block rounded-lg px-2 py-1.5 text-ink-soft transition hover:bg-sky hover:text-brand"
                  >
                    {index + 1}. {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        {/* Nội dung */}
        <article className="space-y-6 lg:col-span-3">
          {sections.map((section, index) => (
            <section
              key={section.title}
              id={`muc-${index + 1}`}
              className="scroll-mt-24 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-6 sm:p-8"
            >
              <h2 className="flex items-start gap-2 text-base font-bold text-ink sm:text-lg">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky text-xs font-bold text-brand">
                  {index + 1}
                </span>
                {section.title}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-sm leading-relaxed text-ink-soft"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 space-y-2">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2 text-sm leading-relaxed text-ink-soft"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="rounded-xl border border-line bg-canvas p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Mail className="h-4 w-4 text-brand" />
              Cần giải thích thêm?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Nếu bạn có câu hỏi về văn bản này, vui lòng liên hệ{" "}
              <a
                href="mailto:contact@findwork.vn"
                className="font-semibold underline"
              >
                contact@findwork.vn
              </a>{" "}
              hoặc gửi yêu cầu qua{" "}
              <Link href="/contact" className="font-semibold underline">
                trang liên hệ
              </Link>
              .
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
