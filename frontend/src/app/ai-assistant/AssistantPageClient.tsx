"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileText,
  Lock,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

const CAPABILITIES: Record<
  string,
  { icon: typeof Sparkles; titleKey: string; descKey: string }[]
> = {
  ROLE_CANDIDATE: [
    { icon: Briefcase, titleKey: "c1Title", descKey: "c1Desc" },
    { icon: FileText, titleKey: "c2Title", descKey: "c2Desc" },
    { icon: Target, titleKey: "c3Title", descKey: "c3Desc" },
    { icon: Mic, titleKey: "c4Title", descKey: "c4Desc" },
  ],
  ROLE_RECRUITER: [
    { icon: FileText, titleKey: "r1Title", descKey: "r1Desc" },
    { icon: BarChart3, titleKey: "r2Title", descKey: "r2Desc" },
    { icon: Users, titleKey: "r3Title", descKey: "r3Desc" },
    { icon: Target, titleKey: "r4Title", descKey: "r4Desc" },
  ],
  ROLE_ADMIN: [
    { icon: BarChart3, titleKey: "a1Title", descKey: "a1Desc" },
    { icon: Users, titleKey: "a2Title", descKey: "a2Desc" },
    { icon: ShieldCheck, titleKey: "a3Title", descKey: "a3Desc" },
    { icon: Target, titleKey: "a4Title", descKey: "a4Desc" },
  ],
  GUEST: [
    { icon: Briefcase, titleKey: "g1Title", descKey: "g1Desc" },
    { icon: FileText, titleKey: "g2Title", descKey: "g2Desc" },
    { icon: Target, titleKey: "g3Title", descKey: "g3Desc" },
    { icon: ShieldCheck, titleKey: "g4Title", descKey: "g4Desc" },
  ],
};

const ROLE_LABEL_KEYS: Record<string, string> = {
  ROLE_CANDIDATE: "roleCandidate",
  ROLE_RECRUITER: "roleRecruiter",
  ROLE_ADMIN: "roleAdmin",
  GUEST: "roleGuest",
};

export function AssistantPageClient() {
  const t = useTranslations("assistantPage");
  const { user, isLoading } = useAuth();
  const role = user?.role ?? "GUEST";
  const capabilities = CAPABILITIES[role] ?? CAPABILITIES.GUEST;
  const roleLabelKey = ROLE_LABEL_KEYS[role] ?? "roleGuest";

  return (
    <div className="bg-canvas">
      <div className="cl-container py-6 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-[0_6px_16px_rgba(8,102,217,0.3)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">
                  {t("title")}
                </h1>
                {!isLoading && (
                  <span className="rounded-full bg-sky px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-strong">
                    {t(roleLabelKey)}
                  </span>
                )}
              </div>
              <p className="mt-1 max-w-[560px] text-[13px] leading-relaxed text-ink-soft">
                {t("subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink-soft">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              {t("badgeRealData")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <Lock className="h-3.5 w-3.5 text-brand" />
              {t("badgePrivate")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              {t("badgeConfirm")}
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_296px]">
          <div className="h-[calc(100vh-250px)] min-h-[520px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
            <AssistantChat variant="page" />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                {t("capabilitiesTitle")}
              </p>
              <ul className="mt-3 space-y-3">
                {capabilities.map((item) => (
                  <li key={item.titleKey} className="flex gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
                      <item.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-ink">{t(item.titleKey)}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                        {t(item.descKey)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                {t("quickLinksTitle")}
              </p>
              <div className="mt-2.5 space-y-1">
                {quickLinks(role).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center justify-between rounded-lg px-2 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-sky hover:text-brand-strong"
                  >
                    {t(link.labelKey)}
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-brand" />
                  </Link>
                ))}
              </div>
            </div>

            <p className="px-1 text-[10.5px] leading-relaxed text-muted">
              {t("privacyNote")}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function quickLinks(role: string) {
  if (role === "ROLE_RECRUITER") {
    return [
      { href: "/recruiter/jobs", labelKey: "qlRecruiterJobs" },
      { href: "/recruiter/ai-tools", labelKey: "qlRecruiterAi" },
      { href: "/recruiter/company", labelKey: "qlRecruiterCompany" },
    ];
  }
  if (role === "ROLE_ADMIN") {
    return [
      { href: "/admin/dashboard", labelKey: "qlAdminDash" },
      { href: "/admin/jobs", labelKey: "qlAdminJobs" },
      { href: "/admin/users", labelKey: "qlAdminUsers" },
    ];
  }
  return [
    { href: "/jobs", labelKey: "qlJobs" },
    { href: "/cv", labelKey: "qlCv" },
    { href: "/tools", labelKey: "qlTools" },
  ];
}
