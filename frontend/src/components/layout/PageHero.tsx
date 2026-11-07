import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: ReactNode;
}

/**
 * Khối tiêu đề trang theo phong cách Modern Professional SaaS:
 * nền trắng, viền mảnh, nhãn xanh nhạt và khoảng thở rộng.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-white px-5 py-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-8 sm:py-9">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-sky"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 right-24 h-40 w-40 rounded-full bg-brand-soft"
      />
      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
          <Icon className="h-3.5 w-3.5" />
          {eyebrow}
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {description}
        </p>
        {children}
      </div>
    </section>
  );
}
