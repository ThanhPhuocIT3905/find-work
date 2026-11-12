import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { CvTemplatePreview } from "@/components/cv/CvTemplatePreview";
import { CvStartDialog } from "@/components/cv/CvStartDialog";
import {
  CV_POSITION_OPTIONS,
  CV_STYLE_OPTIONS,
  CV_TEMPLATES,
  styleLabel,
  type CvPositionSlug,
  type CvStyleSlug,
} from "@/lib/cv-templates";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

export const metadata: Metadata = {
  title: "45 mẫu CV xin việc chuẩn 2026",
  description:
    "Thư viện 45 mẫu CV tiếng Việt: Harvard, Đơn giản, chuyên nghiệp, hiện đại, ấn tượng, ATS và mẫu theo vị trí ứng tuyển. Chọn mẫu, Điền thông tin và xuất PDF miễn phí.",
};

// Trang Đọc searchParams để lọc mẫu, cần render blocking thay vì instant shell.

interface CvTemplatesPageProps {
  searchParams: Promise<{ style?: string; position?: string }>;
}

function filterHref(params: {
  style?: CvStyleSlug;
  position?: CvPositionSlug;
}) {
  const search = new URLSearchParams();
  if (params.style) search.set("style", params.style);
  if (params.position) search.set("position", params.position);
  const query = search.toString();
  return `/cv/templates${query ? `?${query}` : ""}`;
}

export default async function CvTemplatesPage({
  searchParams,
}: CvTemplatesPageProps) {
  const params = await searchParams;
  const style = CV_STYLE_OPTIONS.find((item) => item.slug === params.style)
    ?.slug;
  const position = CV_POSITION_OPTIONS.find(
    (item) => item.slug === params.position,
  )?.slug;

  const templates = CV_TEMPLATES.filter((template) => {
    if (style && template.style !== style) return false;
    if (position && !template.positions.includes(position)) return false;
    return true;
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Thư viện mẫu CV"
        title="45 mẫu CV xin việc chuẩn cho mọi ngành nghề"
        description="Tham khảo bộ mẫu CV tiếng Việt được thiết kế cho thị trường tuyển dụng Việt Nam: Harvard, Đơn giản, chuyên nghiệp, hiện đại, ấn tượng, ATS và mẫu theo vị trí ứng tuyển. Chọn mẫu, nhập thông tin và xuất PDF miễn phí."
        icon={LayoutTemplate}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            {CV_TEMPLATES.length} mẫu dạng sẵn
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Có mẫu
            chuẩn ATS
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <FileText className="h-3.5 w-3.5 text-brand" /> Xuất PDF một trang
            A4
          </span>
        </div>
      </PageHero>

      <section className="cl-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Theo style
          </span>
          <Link
            href={filterHref({ position })}
            className={
              style
                ? "rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
                : "rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"
            }
            scroll={false}
          >
            Tất cả
          </Link>
          {CV_STYLE_OPTIONS.map((item) => (
            <Link
              key={item.slug}
              href={filterHref({ style: item.slug })}
              className={
                style === item.slug
                  ? "rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"
                  : "rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
              }
              scroll={false}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Theo vị trí
          </span>
          <Link
            href={filterHref({ style })}
            className={
              position
                ? "rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
                : "rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"
            }
            scroll={false}
          >
            Tất cả
          </Link>
          {CV_POSITION_OPTIONS.map((item) => (
            <Link
              key={item.slug}
              href={filterHref({ position: item.slug })}
              className={
                position === item.slug
                  ? "rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"
                  : "rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
              }
              scroll={false}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <p className="text-xs text-muted">
          Hiển thị <strong className="text-ink">{templates.length}</strong> mẫu
          {style ? ` cho style ${styleLabel(style)}` : ""}
          {position
            ? ` cho vị trí ${
                CV_POSITION_OPTIONS.find((item) => item.slug === position)
                  ?.label
              }`
            : ""}
          .
        </p>
      </section>

      {templates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <LayoutTemplate className="mx-auto h-10 w-10 text-brand/50" />
          <p className="mt-3 text-sm font-bold text-ink">
            Chưa có mẫu phù hợp lọc này
          </p>
          <p className="mt-1 text-xs text-muted">
            Thử chọn style khác hoặc vị trí khác, hoặc xem toàn bộ thư viện mẫu CV.
          </p>
          <Link href="/cv/templates" className="cl-btn cl-btn-primary mt-4">
            Xem tất cả mẫu CV
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((template) => (
            <article
              key={template.code}
              className="cl-card cl-card-hover group flex flex-col overflow-hidden"
            >
              <div className="relative bg-canvas p-3">
                <div className="overflow-hidden rounded-lg border border-line bg-white shadow-[0_2px_10px_rgba(15,23,42,0.06)]">
                  <CvTemplatePreview template={template} />
                </div>
                {template.badge && (
                  <span
                    className={
                      template.badge === "ATS"
                        ? "absolute right-5 top-5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                        : "absolute right-5 top-5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                    }
                  >
                    {template.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold leading-snug text-ink">
                    {template.name}
                  </h2>
                  <span className="shrink-0 rounded-full bg-sky px-2 py-0.5 text-[10px] font-bold text-brand-strong">
                    {styleLabel(template.style)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 flex-1 text-[11px] leading-relaxed text-muted">
                  {template.description}
                </p>
                <CvStartDialog template={template} className="mt-3" />
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Link
          href="/cv/create"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Tạo CV từ đầu</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Bắt đầu với khung trắng, tự nhập nội dung và chọn mẫu bất cứ lúc nào.
            </p>
          </div>
        </Link>
        <Link
          href="/tools/ats-check"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Upload className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Tải CV lên để kiểm tra</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Tải CV hiện có và xem gợi ý từ khóa, chuẩn ATS trước khi nộp.
            </p>
          </div>
        </Link>
        <Link
          href="/career-guide/cach-viet-cv-an-tuong"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Hướng dẫn viết CV</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Cách viết tiêu đề, bố cục dữ liệu và lỗi thường gặp cần tránh.
            </p>
          </div>
        </Link>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="cl-section-title">Chọn mẫu CV nào cho phù hợp?</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 text-xs leading-relaxed text-ink-soft sm:grid-cols-2">
          {[
            "Nộp qua hệ thống tuyển dụng lớn: ưu tiên mẫu ATS một cột, không bảng phức tạp, tối ưu máy quét từ khóa.",
            "Vị trí quản lý, tài chính, kế toán: chọn mẫu Chuyên nghiệp hoặc Harvard để thể hiện sự chỉn chu, chuẩn mực.",
            "Marketing, thiết kế, truyền thông: mẫu Ấn tượng hoặc Hiện đại giúp hồ sơ nổi bật cá tính sáng tạo nhưng vẫn dễ đọc.",
            "Sinh viên mới ra trường, ít kinh nghiệm: đưa Học vấn, Dự án và Chứng chỉ lên trước; thử mẫu CV Basic 3 hoặc CV Tiêu chuẩn (ít kinh nghiệm).",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
