"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BookOpen,
  Box,
  Briefcase,
  ChevronDown,
  FileBadge,
  FileSignature,
  FileStack,
  LayoutTemplate,
  PenLine,
  PenTool,
  Star,
  Upload,
} from "lucide-react";

interface CvMenuLink {
  href: string;
  label: string;
  icon: typeof Box;
}

export const CV_MENU_STYLES: CvMenuLink[] = [
  {
    href: "/cv/templates?style=don-gian",
    label: "Mẫu CV Đơn giản",
    icon: Box,
  },
  {
    href: "/cv/templates?style=an-tuong",
    label: "Mẫu CV Ấn tượng",
    icon: Star,
  },
  {
    href: "/cv/templates?style=chuyen-nghiep",
    label: "Mẫu CV Chuyên nghiệp",
    icon: FileBadge,
  },
  {
    href: "/cv/templates?style=harvard",
    label: "Mẫu CV Harvard",
    icon: PenLine,
  },
];

export const CV_MENU_POSITIONS: CvMenuLink[] = [
  {
    href: "/cv/templates?position=kinh-doanh",
    label: "Nhân viên kinh doanh",
    icon: Briefcase,
  },
  {
    href: "/cv/templates?position=lap-trinh-vien",
    label: "Lập trình viên",
    icon: Briefcase,
  },
  {
    href: "/cv/templates?position=ke-toan",
    label: "Nhân viên kế toán",
    icon: Briefcase,
  },
  {
    href: "/cv/templates?position=marketing",
    label: "Chuyên viên marketing",
    icon: Briefcase,
  },
];

export const CV_MENU_ACCOUNT: CvMenuLink[] = [
  { href: "/cv", label: "Quản lý CV", icon: FileStack },
  { href: "/tools/ats-check", label: "Tải CV lên", icon: Upload },
  {
    href: "/career-guide/cach-viet-cv-an-tuong",
    label: "Hướng dẫn viết CV",
    icon: BookOpen,
  },
  {
    href: "/tools/cover-letter",
    label: "Quản lý Cover Letter",
    icon: FileSignature,
  },
  {
    href: "/tools/cover-letter#mau-cover-letter",
    label: "Mẫu Cover Letter",
    icon: PenTool,
  },
];

function GroupLabel({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-1.5 rounded-md px-2.5 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-wider text-brand transition-colors duration-150 hover:text-brand-strong"
    >
      {children}
      <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}

function MenuLinkItem({ item }: { item: CvMenuLink }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      role="menuitem"
      className="group flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium text-ink-soft transition-colors duration-150 hover:bg-sky hover:text-brand-strong focus-visible:bg-sky focus-visible:text-brand-strong focus-visible:outline-none"
    >
      <Icon className="h-4 w-4 shrink-0 text-muted transition-colors duration-150 group-hover:text-brand" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function CvMegaMenu({ active }: { active: boolean }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  // Giữ menu mở thêm một nhịp khi rê chuột ra ngoài để thao tác không bị giật.
  const openMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Link
        href="/cv/templates"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(false)}
        onFocus={openMenu}
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200",
          active || open
            ? "bg-sky text-brand-strong"
            : "text-ink-soft hover:bg-sky hover:text-brand-strong",
        )}
      >
        {t("createCv")}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Link>

      {open && (
        <div
          className="absolute right-0 top-full z-50 origin-top-right animate-[fw-fade-up_0.16s_ease-out] pt-2"
          role="menu"
          onClick={() => setOpen(false)}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
        >
          <div className="relative w-[600px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_45px_rgba(15,23,42,0.14)] ring-1 ring-black/5">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
              style={{
                background:
                  "linear-gradient(90deg, #0866d9 0%, rgba(8,102,217,0.35) 45%, transparent 100%)",
              }}
            />
            <div className="grid grid-cols-[1.1fr_1fr] p-1.5">
              <div className="p-1">
                <GroupLabel href="/cv/templates">Mẫu CV theo style</GroupLabel>
                {CV_MENU_STYLES.map((item) => (
                  <MenuLinkItem key={item.href} item={item} />
                ))}

                <GroupLabel href="/cv/templates">
                  Mẫu CV theo vị trí ứng tuyển
                </GroupLabel>
                {CV_MENU_POSITIONS.map((item) => (
                  <MenuLinkItem key={item.href} item={item} />
                ))}
              </div>

              <div className="rounded-xl border border-line/70 bg-canvas/70 p-1.5">
                {CV_MENU_ACCOUNT.map((item) => (
                  <MenuLinkItem key={`${item.href}-${item.label}`} item={item} />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/50 px-3 py-2.5">
              <Link
                href="/cv/templates"
                className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-brand transition-colors duration-150 hover:bg-white hover:text-brand-strong"
              >
                <LayoutTemplate className="h-3.5 w-3.5" />
                Xem tất cả 45 mẫu CV
              </Link>
              <Link
                href="/cv/create"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.24)] transition-colors duration-150 hover:bg-brand-strong"
              >
                Tạo CV mới <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
