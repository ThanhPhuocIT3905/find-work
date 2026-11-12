"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";
import { useSavedJobs } from "@/lib/saved-jobs";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { MobileNav } from "@/components/layout/MobileNav";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import {
  CV_MENU_ACCOUNT,
  CV_MENU_POSITIONS,
  CV_MENU_STYLES,
  CvMegaMenu,
} from "@/components/layout/CvMenu";
import {
  JobsMegaMenu,
  JobsMobileMenu,
} from "@/components/layout/JobsMegaMenu";
import {
  Briefcase,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  Menu,
  X,
  FileText,
  Building2,
  LayoutDashboard,
  ChevronDown,
  Plus,
  Bookmark,
  Search,
  Mail,
  Sparkles,
  Users,
  CalendarDays,
  Settings,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/jobs", key: "jobs" },
  { href: "/companies", key: "companies" },
  { href: "/cv/templates", key: "createCv" },
  { href: "/tools", key: "tools" },
  { href: "/career-guide", key: "guide" },
] as const;

function roleLabel(role: string | undefined, t: ReturnType<typeof useTranslations<"nav">>) {
  if (role === "ROLE_RECRUITER") return t("roleRecruiter");
  if (role === "ROLE_ADMIN") return t("roleAdmin");
  return t("roleCandidate");
}

export function Navbar() {
  const t = useTranslations("nav");
  const { user, logout, isLoading } = useAuth();
  const { saved } = useSavedJobs();
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cvDrawerOpen, setCvDrawerOpen] = useState(false);
  const [jobsDrawerOpen, setJobsDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const closeMenus = () => {
    setMobileOpen(false);
    setMenuOpen(false);
  };

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isActive = (href: string) => {
    if (href === "/jobs")
      return pathname === "/jobs" || pathname.startsWith("/jobs/");
    // "Tạo CV" trỏ tới thư viện mẫu CV nhưng vẫn sáng khi ở khu vực CV.
    if (href === "/cv/templates") return pathname.startsWith("/cv");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const keyword = searchRef.current?.value.trim() ?? "";
    if (keyword) params.append("keyword", keyword);
    closeMenus();
    router.push(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const handleLogout = () => {
    closeMenus();
    logout();
  };

  const employerHref =
    mounted && user?.role === "ROLE_RECRUITER"
      ? "/recruiter/dashboard"
      : "/register?role=recruiter";

  // Khu vực Employer Portal và Admin Portal có layout điều hướng riêng (sidebar + header).
  if (pathname.startsWith("/recruiter") || pathname.startsWith("/admin")) return null;

  return (
    <>
      <header className="sticky top-0 z-[1040] h-[58px] w-full border-b border-line bg-white/90 backdrop-blur-md">
        <nav
          aria-label={t("mainNavAria")}
          className="cl-wide flex h-full items-center gap-3"
        >
          {/* Hamburger mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="-ml-2 shrink-0 rounded-lg p-2 text-brand xl:hidden"
            aria-label={t("openMenuAria")}
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Logo */}
          <Link
            href="/"
            onClick={closeMenus}
            className="flex shrink-0 items-center gap-2"
            aria-label="FindWork"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
              <Image src="/images/logo.svg" alt="FindWork" width={32} height={32} className="h-6 w-6" />
            </span>
            <span className="hidden text-[21px] font-extrabold tracking-tight text-ink sm:block">
              Find<span className="text-brand">Work</span>
            </span>
          </Link>

          {/* Tìm kiếm desktop
          <form
            role="search"
            onSubmit={submitSearch}
            className="ml-1 hidden min-w-0 flex-1 items-center gap-2 md:flex lg:max-w-[620px]"
          >
            <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3 transition focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10">
              <Search className="h-[18px] w-[18px] shrink-0 text-brand" />
              <input
                ref={keywordRef}
                type="search"
                placeholder="Nhập tên vị trí, công ty, từ khoá"
                aria-label="Từ khóa tìm việc"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
            </label>
            <div className="relative hidden shrink-0 lg:block">
              <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-ink-soft" />
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                aria-label="Địa điểm"
                className="h-10 w-[150px] appearance-none rounded-xl border border-line bg-white pl-8 pr-7 text-sm text-ink-soft outline-none focus:border-brand"
              >
                {LOCATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            </div>
            <button
              type="submit"
              className="hidden h-10 shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-strong sm:inline-flex"
            >
              Tìm kiếm
            </button>
          </form> */}

          {/* Điều hướng desktop */}
          <div className="ml-auto hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => {
              if (item.href === "/jobs") {
                return (
                  <JobsMegaMenu
                    key={item.href}
                    active={isActive(item.href)}
                  />
                );
              }
              if (item.href === "/cv/templates") {
                return (
                  <CvMegaMenu key={item.href} active={isActive(item.href)} />
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-semibold transition",
                    isActive(item.href)
                      ? "bg-sky text-brand-strong"
                      : "text-ink-soft hover:bg-slate-100 hover:text-ink",
                  )}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </div>

          {/* Khu vực tài khoản */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 xl:ml-2">
            <LanguageSwitcher />

            <Link
              href="/contact"
              aria-label={t("contact")}
              className="hidden rounded-lg p-2 text-ink-soft transition hover:bg-slate-100 hover:text-brand lg:block"
            >
              <Mail className="h-5 w-5" />
            </Link>

            <Link
              href={employerHref}
              className="hidden rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand lg:block"
            >
              {t("recruiter")}
            </Link>

            {!mounted || isLoading ? (
              <div className="h-9 w-24 animate-pulse rounded-full bg-sky" />
            ) : user ? (
              <>
                <NotificationBell />
                {user.role === "ROLE_RECRUITER" && (
                  <Link
                    href="/recruiter/jobs/create"
                    className="hidden items-center gap-1 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.2)] transition hover:bg-brand-strong sm:flex"
                  >
                    <Plus className="h-4 w-4" />
                    {t("postJob")}
                  </Link>
                )}

                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((open) => !open)}
                    className="flex items-center gap-2 rounded-full border border-line bg-white py-0.5 pl-0.5 pr-2 transition hover:border-slate-300 hover:bg-slate-50"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                  >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand text-xs font-bold text-white">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials(user.fullName)
                      )}
                    </span>
                    <span className="hidden max-w-[120px] truncate text-sm font-semibold text-ink sm:block">
                      {user.fullName}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-ink-soft transition-transform",
                        menuOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      onClick={closeMenus}
                      className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-xl shadow-slate-900/10"
                    >
                      <div className="border-b border-line bg-canvas px-4 py-3">
                        <p className="truncate text-sm font-bold text-ink">
                          {user.fullName}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {user.email}
                        </p>
                        <span className="mt-1.5 inline-flex rounded-lg bg-sky px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-strong">
                          {roleLabel(user.role, t)}
                        </span>
                      </div>

                      <div className="p-1.5">
                        {user.role === "ROLE_CANDIDATE" && (
                          <>
                            <MenuLink
                              href="/candidate/profile"
                              icon={UserIcon}
                              label={t("myProfile")}
                            />
                            <MenuLink
                              href="/cv"
                              icon={FileText}
                              label={t("myCv")}
                            />
                            <MenuLink
                              href="/saved-jobs"
                              icon={Bookmark}
                              label={`${t("savedJobs")}${saved.length ? ` (${saved.length})` : ""}`}
                            />
                            <MenuLink
                              href="/candidate/applications"
                              icon={FileText}
                              label={t("appliedJobs")}
                            />
                          </>
                        )}
                        {user.role === "ROLE_RECRUITER" && (
                          <>
                            <MenuLink
                              href="/recruiter/dashboard"
                              icon={LayoutDashboard}
                              label={t("recruiterDashboard")}
                            />
                            <MenuLink
                              href="/recruiter/jobs"
                              icon={Briefcase}
                              label={t("manageJobs")}
                            />
                            <MenuLink
                              href="/recruiter/applications"
                              icon={Users}
                              label={t("manageCandidates")}
                            />
                            <MenuLink
                              href="/recruiter/candidates"
                              icon={Search}
                              label={t("searchCandidates")}
                            />
                            <MenuLink
                              href="/recruiter/interviews"
                              icon={CalendarDays}
                              label={t("interviews")}
                            />
                            <MenuLink
                              href="/recruiter/ai-tools"
                              icon={Sparkles}
                              label={t("recruiterAiTools")}
                            />
                            <MenuLink
                              href="/recruiter/company"
                              icon={Building2}
                              label={t("companyProfile")}
                            />
                            <MenuLink
                              href="/recruiter/settings"
                              icon={Settings}
                              label={t("accountSettings")}
                            />
                          </>
                        )}
                        {user.role === "ROLE_ADMIN" && (
                          <MenuLink
                            href="/admin/dashboard"
                            icon={LayoutDashboard}
                            label={t("adminDashboard")}
                          />
                        )}
                        <MenuLink
                          href="/ai-assistant"
                          icon={Sparkles}
                          label={t("aiAssistant")}
                        />
                        <MenuLink
                          href="/jobs"
                          icon={Briefcase}
                          label={t("findJobs")}
                        />
                      </div>

                      <div className="border-t border-line p-1.5">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-danger transition hover:bg-rose-50"
                          role="menuitem"
                        >
                          <LogOut className="h-4 w-4" />
                          {t("logout")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-slate-100 hover:text-ink"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.2)] transition hover:bg-brand-strong"
                >
                  {t("register")}
                </Link>
              </div>
            )}

            <Link
              href="/jobs"
              aria-label={t("findJobs")}
              className="rounded-lg p-2 text-brand md:hidden"
            >
              <Search className="h-5 w-5" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[1070] xl:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 flex w-[calc(100%-48px)] max-w-[360px] flex-col bg-white shadow-2xl">
            <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-line px-4">
              <Link
                href="/"
                onClick={closeMenus}
                className="flex items-center gap-2"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.28)]">
                  <Image src="/images/logo.svg" alt="FindWork" width={32} height={32} className="h-6 w-6" />
                </span>
                <span className="text-lg font-extrabold text-ink">
                  Find<span className="text-brand">Work</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-ink-soft hover:bg-sky"
                aria-label={t("closeMenu")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <form onSubmit={submitSearch} className="flex items-center gap-2">
                <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line px-3 focus-within:border-brand">
                  <Search className="h-[18px] w-[18px] shrink-0 text-brand" />
                  <input
                    ref={searchRef}
                    type="search"
                    placeholder={t("searchPlaceholder")}
                    aria-label={t("findJobs")}
                    className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                  />
                </label>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-brand px-3 text-sm font-semibold text-white"
                >
                  {t("searchBtn")}
                </button>
              </form>

              <nav className="mt-4 space-y-0.5">
                {NAV_ITEMS.map((item) => {
                  if (item.href === "/jobs") {
                    return (
                      <JobsMobileMenu
                        key={item.href}
                        open={jobsDrawerOpen}
                        active={isActive(item.href)}
                        onToggle={() => setJobsDrawerOpen((value) => !value)}
                        onNavigate={closeMenus}
                      />
                    );
                  }
                  return item.href === "/cv/templates" ? (
                    <div key={item.href}>
                      <div className="flex items-center gap-1">
                        <Link
                          href="/cv/templates"
                          onClick={closeMenus}
                          className={cn(
                            "flex flex-1 items-center rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                            isActive(item.href)
                              ? "bg-sky text-brand-strong"
                              : "text-ink-soft hover:bg-slate-100",
                          )}
                        >
                          {t(item.key)}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCvDrawerOpen((value) => !value)}
                          aria-expanded={cvDrawerOpen}
                          aria-label={t("cvMenu.expand")}
                          className="rounded-lg p-2 text-ink-soft transition hover:bg-slate-100"
                        >
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform",
                              cvDrawerOpen && "rotate-180",
                            )}
                          />
                        </button>
                      </div>

                      {cvDrawerOpen && (
                        <div className="mt-1 space-y-0.5 border-l border-line pb-1 pl-2">
                          <p className="px-2 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                            {t("cvMenu.groupStyles")}
                          </p>
                          {CV_MENU_STYLES.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              onClick={closeMenus}
                              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-slate-100 hover:text-brand"
                            >
                              {t(`cvMenu.${link.labelKey}`)}
                            </Link>
                          ))}
                          <p className="px-2 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                            {t("cvMenu.groupPositions")}
                          </p>
                          {CV_MENU_POSITIONS.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              onClick={closeMenus}
                              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-slate-100 hover:text-brand"
                            >
                              {t(`cvMenu.${link.labelKey}`)}
                            </Link>
                          ))}
                          <Link
                            href="/cv/templates"
                            onClick={closeMenus}
                            className="block rounded-lg px-2 py-1.5 text-[13px] font-semibold text-brand"
                          >
                            {t("cvMenu.allTemplatesShort")}
                          </Link>
                          <p className="px-2 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                            {t("cvMenu.cvTools")}
                          </p>
                          {CV_MENU_ACCOUNT.map((link) => (
                            <Link
                              key={`${link.href}-${link.labelKey}`}
                              href={link.href}
                              onClick={closeMenus}
                              className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-slate-100 hover:text-brand"
                            >
                              {t(`cvMenu.${link.labelKey}`)}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                        isActive(item.href)
                          ? "bg-sky text-brand-strong"
                          : "text-ink-soft hover:bg-slate-100",
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  );
                })}
                <Link
                  href={employerHref}
                  onClick={closeMenus}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-slate-100"
                >
                  <Building2 className="h-4 w-4" /> {t("recruiter")}
                </Link>
                <Link
                  href="/ai-assistant"
                  onClick={closeMenus}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-slate-100"
                >
                  <Sparkles className="h-4 w-4 text-brand" /> {t("aiAssistant")}
                </Link>
              </nav>

              {user?.role === "ROLE_RECRUITER" && (
                <Link
                  href="/recruiter/jobs/create"
                  onClick={closeMenus}
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.2)]"
                >
                  <Plus className="h-4 w-4" /> {t("postJobFull")}
                </Link>
              )}

              {user?.role === "ROLE_ADMIN" && (
                <Link
                  href="/admin/dashboard"
                  onClick={closeMenus}
                  className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-sky px-3 py-2.5 text-sm font-semibold text-brand"
                >
                  <ShieldAlert className="h-4 w-4" /> {t("adminDashboard")}
                </Link>
              )}
            </div>

            <div className="shrink-0 border-t border-line p-4">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-danger hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  {t("logout")} ({user.fullName})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeMenus}
                    className="rounded-xl border border-line px-3 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-slate-50"
                  >
                    {t("login")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMenus}
                    className="rounded-xl bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white shadow-[0_2px_8px_rgba(8,102,217,0.2)]"
                  >
                    {t("register")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MobileNav />
    </>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof UserIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-slate-100 hover:text-ink"
    >
      <Icon className="h-4 w-4 text-ink-soft/70" />
      {label}
    </Link>
  );
}
