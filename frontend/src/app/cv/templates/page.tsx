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
  title: "45 máº«u CV xin viá»‡c chuáº©n 2026",
  description:
    "ThÆ° viá»‡n 45 máº«u CV tiáº¿ng Viá»‡t: Harvard, Ä‘Æ¡n giáº£n, chuyÃªn nghiá»‡p, hiá»‡n Ä‘áº¡i, áº¥n tÆ°á»£ng, ATS vÃ  máº«u theo vá»‹ trÃ­ á»©ng tuyá»ƒn. Chá»n máº«u, Ä‘iá»n thÃ´ng tin vÃ  xuáº¥t PDF miá»…n phÃ­.",
};

// Trang Ä‘á»c searchParams Ä‘á»ƒ lá»c máº«u, cáº§n render blocking thay vÃ¬ instant shell.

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
        eyebrow="ThÆ° viá»‡n máº«u CV"
        title="45 máº«u CV xin viá»‡c chuáº©n cho má»i ngÃ nh nghá»"
        description="Tham kháº£o bá»™ máº«u CV tiáº¿ng Viá»‡t Ä‘Æ°á»£c thiáº¿t káº¿ cho thá»‹ trÆ°á»ng tuyá»ƒn dá»¥ng Viá»‡t Nam: Harvard, Ä‘Æ¡n giáº£n, chuyÃªn nghiá»‡p, hiá»‡n Ä‘áº¡i, áº¥n tÆ°á»£ng, ATS vÃ  máº«u theo vá»‹ trÃ­ á»©ng tuyá»ƒn. Chá»n máº«u, nháº­p thÃ´ng tin vÃ  xuáº¥t PDF miá»…n phÃ­."
        icon={LayoutTemplate}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            {CV_TEMPLATES.length} máº«u dá»±ng sáºµn
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> CÃ³ máº«u
            chuáº©n ATS
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <FileText className="h-3.5 w-3.5 text-brand" /> Xuáº¥t PDF má»™t trang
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
            Táº¥t cáº£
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
            Theo vá»‹ trÃ­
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
            Táº¥t cáº£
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
          Hiá»ƒn thá»‹ <strong className="text-ink">{templates.length}</strong> máº«u
          {style ? ` cho style ${styleLabel(style)}` : ""}
          {position
            ? ` cho vá»‹ trÃ­ ${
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
            ChÆ°a cÃ³ máº«u phÃ¹ há»£p bá»™ lá»c nÃ y
          </p>
          <p className="mt-1 text-xs text-muted">
            Thá»­ chá»n style hoáº·c vá»‹ trÃ­ khÃ¡c, hoáº·c xem toÃ n bá»™ thÆ° viá»‡n máº«u CV.
          </p>
          <Link href="/cv/templates" className="cl-btn cl-btn-primary mt-4">
            Xem táº¥t cáº£ máº«u CV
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
            <p className="text-sm font-bold text-ink">Táº¡o CV tá»« Ä‘áº§u</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Báº¯t Ä‘áº§u vá»›i khung tráº¯ng, tá»± nháº­p ná»™i dung vÃ  chá»n máº«u báº¥t cá»© lÃºc
              nÃ o.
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
            <p className="text-sm font-bold text-ink">Táº£i CV lÃªn Ä‘á»ƒ kiá»ƒm tra</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Táº£i CV hiá»‡n cÃ³ vÃ  xem gá»£i Ã½ tá»« khÃ³a, chuáº©n ATS trÆ°á»›c khi ná»™p.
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
            <p className="text-sm font-bold text-ink">HÆ°á»›ng dáº«n viáº¿t CV</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              CÃ¡ch viáº¿t tá»«ng má»¥c, máº¹o dÃ¹ng sá»‘ liá»‡u vÃ  lá»—i thÆ°á»ng gáº·p cáº§n trÃ¡nh.
            </p>
          </div>
        </Link>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="cl-section-title">Chá»n máº«u CV nÃ o cho phÃ¹ há»£p?</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 text-xs leading-relaxed text-ink-soft sm:grid-cols-2">
          {[
            "Ná»™p qua há»‡ thá»‘ng tuyá»ƒn dá»¥ng lá»›n: Æ°u tiÃªn máº«u ATS má»™t cá»™t, khÃ´ng báº£ng, khÃ´ng icon.",
            "Vá»‹ trÃ­ quáº£n lÃ½, tÃ i chÃ­nh, káº¿ toÃ¡n: chá»n ChuyÃªn nghiá»‡p hoáº·c Harvard Ä‘á»ƒ thá»ƒ hiá»‡n sá»± chá»‰n chu.",
            "Marketing, thiáº¿t káº¿, truyá»n thÃ´ng: máº«u áº¤n tÆ°á»£ng giÃºp báº¡n ná»•i báº­t nhÆ°ng váº«n dá»… Ä‘á»c.",
            "Má»›i ra trÆ°á»ng, Ã­t kinh nghiá»‡m: Ä‘Æ°a há»c váº¥n vÃ  dá»± Ã¡n lÃªn trÆ°á»›c, thá»­ máº«u Basic 3 hoáº·c CV TiÃªu chuáº©n (Ã­t kinh nghiá»‡m).",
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

