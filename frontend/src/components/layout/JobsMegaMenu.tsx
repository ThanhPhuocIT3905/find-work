"use client";

import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { CategoryStat, JobType, PublicStats } from "@/types/job";
import {
  JOB_CATEGORIES,
  getCategoryMeta,
  translateCategory,
  translateLocation,
} from "@/lib/job-categories";
import { getJobTypeLabel } from "@/lib/format";
import { useSavedJobs } from "@/lib/saved-jobs";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ClipboardList,
  Coins,
  Laptop,
  MapPin,
  Search,
} from "lucide-react";

const LOCATION_LINKS = [
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
];

const JOB_TYPE_ORDER: JobType[] = [
  "FULL_TIME",
  "PART_TIME",
  "REMOTE",
  "HYBRID",
  "INTERNSHIP",
];

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-wider text-brand">
      {children}
    </p>
  );
}

function MenuLinkItem({
  href,
  label,
  icon: Icon,
  badge,
}: {
  href: string;
  label: string;
  icon: typeof Search;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="group flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium text-ink-soft transition-colors duration-150 hover:bg-sky hover:text-brand-strong focus-visible:bg-sky focus-visible:text-brand-strong focus-visible:outline-none"
    >
      <Icon className="h-4 w-4 shrink-0 text-muted transition-colors duration-150 group-hover:text-brand" />
      <span className="min-w-0 flex-1 truncate" title={label}>
        {label}
      </span>
      {typeof badge === "number" && badge > 0 && (
        <span className="shrink-0 rounded-full bg-sky px-1.5 py-0.5 text-[10px] font-bold text-brand">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

export function JobsMegaMenu({ active }: { active: boolean }) {
  const t = useTranslations("nav");
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const { saved } = useSavedJobs();

  const categoriesQuery = useQuery<CategoryStat[]>({
    queryKey: ["public-categories"],
    queryFn: async () => {
      const res = await api.get<CategoryStat[]>("/public/categories");
      return res.data;
    },
    enabled: open,
    staleTime: 5 * 60_000,
  });

  const statsQuery = useQuery<PublicStats>({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const res = await api.get<PublicStats>("/public/stats");
      return res.data;
    },
    enabled: open,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const openMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  const counts = new Map(
    (categoriesQuery.data ?? []).map((item) => [item.name, item.jobCount]),
  );
  const categories = [...JOB_CATEGORIES]
    .map((name) => ({
      name,
      count: counts.get(name) ?? 0,
      icon: getCategoryMeta(name).icon,
    }))
    .filter((item) => item.name !== "Khác" || item.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count ||
        JOB_CATEGORIES.indexOf(a.name) - JOB_CATEGORIES.indexOf(b.name),
    )
    .slice(0, 12);

  const totalActiveJobs = statsQuery.data?.totalActiveJobs;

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
        href="/jobs"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(false)}
        onFocus={openMenu}
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200",
          active || open
            ? "bg-sky text-brand-strong"
            : "text-ink-soft hover:bg-slate-100 hover:text-ink",
        )}
      >
        {t("jobs")}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Link>

      {open && (
        <div
          className="absolute left-1/2 top-full z-50 origin-top animate-[fw-fade-up_0.16s_ease-out] -translate-x-1/2 pt-2"
          role="menu"
          onClick={() => setOpen(false)}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
        >
          <div className="relative w-[900px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_45px_rgba(15,23,42,0.14)] ring-1 ring-black/5">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
              style={{
                background:
                  "linear-gradient(90deg, #0866d9 0%, rgba(8,102,217,0.35) 45%, transparent 100%)",
              }}
            />

            <div className="grid grid-cols-[208px_minmax(0,1fr)_236px] gap-1 p-1.5">
              {/* Lối tắt */}
              <div className="p-1">
                <GroupLabel>{t("jobsMenu.groupJobs")}</GroupLabel>
                <MenuLinkItem
                  href="/jobs"
                  label={t("jobsMenu.findJobs")}
                  icon={Search}
                />
                <MenuLinkItem
                  href="/saved-jobs"
                  label={t("jobsMenu.savedJobs")}
                  icon={Bookmark}
                  badge={saved.length}
                />
                <MenuLinkItem
                  href="/candidate/applications"
                  label={t("jobsMenu.appliedJobs")}
                  icon={ClipboardList}
                />
                <MenuLinkItem
                  href="/jobs?jobType=REMOTE"
                  label={t("jobsMenu.remoteJobs")}
                  icon={Laptop}
                />
                <MenuLinkItem
                  href="/jobs?sort=salaryMax,desc"
                  label={t("jobsMenu.highSalaryJobs")}
                  icon={Coins}
                />
              </div>

              {/* Ngành nghề lấy từ API */}
              <div className="border-x border-line/70 px-2.5 py-1">
                <GroupLabel>{t("jobsMenu.groupIndustry")}</GroupLabel>
                <div className="grid grid-cols-2 gap-x-2">
                  {categories.map((item) => {
                    const Icon = item.icon;
                    const displayCategory = translateCategory(item.name, locale);
                    return (
                      <Link
                        key={item.name}
                        href={`/jobs?category=${encodeURIComponent(item.name)}`}
                        role="menuitem"
                        className="group flex items-center gap-2 rounded-lg px-2 py-[7px] text-[13px] font-medium text-ink-soft transition-colors duration-150 hover:bg-sky hover:text-brand-strong focus-visible:bg-sky focus-visible:text-brand-strong focus-visible:outline-none"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-muted transition-colors duration-150 group-hover:text-brand" />
                        <span
                          className="min-w-0 flex-1 truncate"
                          title={displayCategory}
                        >
                          {displayCategory}
                        </span>
                        {item.count > 0 && (
                          <span className="shrink-0 text-[11px] font-medium text-muted group-hover:text-brand/80">
                            {item.count}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Địa điểm + hình thức */}
              <div className="rounded-xl border border-line/70 bg-canvas/70 p-1.5">
                <GroupLabel>{t("jobsMenu.groupLocation")}</GroupLabel>
                <div className="grid grid-cols-1 gap-0.5">
                  {LOCATION_LINKS.map((location) => (
                    <Link
                      key={location}
                      href={`/jobs?location=${encodeURIComponent(location)}`}
                      role="menuitem"
                      className="group flex items-center gap-2.5 rounded-lg px-2.5 py-[5px] text-[13px] font-medium text-ink-soft transition-colors duration-150 hover:bg-white hover:text-brand-strong focus-visible:bg-white focus-visible:text-brand-strong focus-visible:outline-none"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-muted transition-colors duration-150 group-hover:text-brand" />
                      <span className="truncate">
                        {t("jobsMenu.jobsIn", { location: translateLocation(location, locale) })}
                      </span>
                    </Link>
                  ))}
                </div>

                <GroupLabel>{t("jobsMenu.groupType")}</GroupLabel>
                <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
                  {JOB_TYPE_ORDER.map((type) => (
                    <Link
                      key={type}
                      href={`/jobs?jobType=${type}`}
                      role="menuitem"
                      className="rounded-lg px-2.5 py-[5px] text-[12px] font-medium text-ink-soft transition-colors duration-150 hover:bg-white hover:text-brand-strong focus-visible:bg-white focus-visible:text-brand-strong focus-visible:outline-none"
                    >
                      {getJobTypeLabel(type, locale)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/50 px-3 py-2.5">
              <p className="px-2 text-xs text-muted">
                {typeof totalActiveJobs === "number"
                  ? t("jobsMenu.activeJobsCount", {
                      count: totalActiveJobs.toLocaleString(locale === "en" ? "en-US" : "vi-VN"),
                    })
                  : t("jobsMenu.updatedDaily")}
              </p>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.24)] transition-colors duration-150 hover:bg-brand-strong"
              >
                {t("jobsMenu.viewAllJobs")} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MobileMenuLink({
  href,
  label,
  icon: Icon,
  badge,
  onClick,
}: {
  href: string;
  label: string;
  icon: typeof Search;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-slate-100 hover:text-brand"
    >
      <Icon className="h-4 w-4 shrink-0 text-muted group-hover:text-brand" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof badge === "number" && badge > 0 && (
        <span className="shrink-0 rounded-full bg-sky px-1.5 py-0.5 text-[10px] font-bold text-brand">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

/**
 * Phiên bản accordion của mega menu "Việc làm" dành cho drawer di động.
 * Dùng chung nguồn dữ liệu ngành nghề/địa điểm/hình thức với desktop.
 */
export function JobsMobileMenu({
  open,
  active,
  onToggle,
  onNavigate,
}: {
  open: boolean;
  active?: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const t = useTranslations("nav");
  const { locale } = useLanguage();
  const { saved } = useSavedJobs();

  const categoriesQuery = useQuery<CategoryStat[]>({
    queryKey: ["public-categories"],
    queryFn: async () => {
      const res = await api.get<CategoryStat[]>("/public/categories");
      return res.data;
    },
    enabled: open,
    staleTime: 5 * 60_000,
  });

  const counts = new Map(
    (categoriesQuery.data ?? []).map((item) => [item.name, item.jobCount]),
  );
  const categories = [...JOB_CATEGORIES]
    .map((name) => ({
      name,
      count: counts.get(name) ?? 0,
      icon: getCategoryMeta(name).icon,
    }))
    .filter((item) => item.name !== "Khác" || item.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count ||
        JOB_CATEGORIES.indexOf(a.name) - JOB_CATEGORIES.indexOf(b.name),
    )
    .slice(0, 12);

  const groupLabel =
    "px-2 pt-2 text-[10px] font-bold uppercase tracking-wider text-brand";

  return (
    <div>
      <div className="flex items-center gap-1">
        <Link
          href="/jobs"
          onClick={onNavigate}
          className={cn(
            "flex flex-1 items-center rounded-lg px-3 py-2.5 text-sm font-semibold transition",
            active
              ? "bg-sky text-brand-strong"
              : "text-ink-soft hover:bg-slate-100",
          )}
        >
          {t("jobs")}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? t("jobsMenu.collapse") : t("jobsMenu.expand")}
          className="rounded-lg p-2 text-ink-soft transition hover:bg-slate-100"
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      </div>

      {open && (
        <div className="mt-1 space-y-0.5 border-l border-line pb-2 pl-2">
          <p className={groupLabel}>{t("jobsMenu.groupJobs")}</p>
          <MobileMenuLink
            href="/jobs"
            label={t("jobsMenu.findJobs")}
            icon={Search}
            onClick={onNavigate}
          />
          <MobileMenuLink
            href="/saved-jobs"
            label={t("jobsMenu.savedJobs")}
            icon={Bookmark}
            badge={saved.length}
            onClick={onNavigate}
          />
          <MobileMenuLink
            href="/candidate/applications"
            label={t("jobsMenu.appliedJobs")}
            icon={ClipboardList}
            onClick={onNavigate}
          />
          <MobileMenuLink
            href="/jobs?jobType=REMOTE"
            label={t("jobsMenu.remoteJobs")}
            icon={Laptop}
            onClick={onNavigate}
          />
          <MobileMenuLink
            href="/jobs?sort=salaryMax,desc"
            label={t("jobsMenu.highSalaryJobs")}
            icon={Coins}
            onClick={onNavigate}
          />

          <p className={groupLabel}>{t("jobsMenu.groupIndustry")}</p>
          {categoriesQuery.isLoading ? (
            <p className="px-2 py-1 text-[13px] text-muted">
              {t("jobsMenu.loadingCategories")}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-0.5">
              {categories.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={`/jobs?category=${encodeURIComponent(item.name)}`}
                    onClick={onNavigate}
                    className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-slate-100 hover:text-brand"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted group-hover:text-brand" />
                    <span className="min-w-0 flex-1 truncate">
                      {translateCategory(item.name, locale)}
                    </span>
                    {item.count > 0 && (
                      <span className="shrink-0 text-[11px] font-medium text-muted">
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          <p className={groupLabel}>{t("jobsMenu.groupLocation")}</p>
          <div className="grid grid-cols-1 gap-0.5">
            {LOCATION_LINKS.map((location) => (
              <Link
                key={location}
                href={`/jobs?location=${encodeURIComponent(location)}`}
                onClick={onNavigate}
                className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-slate-100 hover:text-brand"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-brand" />
                <span className="truncate">
                  {t("jobsMenu.jobsIn", { location: translateLocation(location, locale) })}
                </span>
              </Link>
            ))}
          </div>

          <p className={groupLabel}>{t("jobsMenu.groupType")}</p>
          <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
            {JOB_TYPE_ORDER.map((type) => (
              <Link
                key={type}
                href={`/jobs?jobType=${type}`}
                onClick={onNavigate}
                className="rounded-lg px-2 py-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:bg-slate-100 hover:text-brand"
              >
                {getJobTypeLabel(type, locale)}
              </Link>
            ))}
          </div>

          <Link
            href="/jobs"
            onClick={onNavigate}
            className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
          >
            {t("jobsMenu.viewAllJobs")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
