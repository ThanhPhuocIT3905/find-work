"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  ClipboardList,
  Compass,
  FileSearch,
  FileText,
  Gauge,
  LineChart,
  Mail,
  Mic,
  ShieldCheck,
  Sparkles,
  UserSearch,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ToolItem {
  href: string;
  icon: LucideIcon;
  titleKey: string;
  descriptionKey: string;
  tagKey?: string;
  tagLiteral?: string;
  highlight?: boolean;
}

interface ToolGroup {
  id: string;
  titleKey: string;
  descriptionKey: string;
  tools: ToolItem[];
}

const CANDIDATE_GROUPS: ToolGroup[] = [
  {
    id: "01",
    titleKey: "g01Title",
    descriptionKey: "g01Desc",
    tools: [
      {
        href: "/cv",
        icon: FileText,
        titleKey: "tCvTitle",
        descriptionKey: "tCvDesc",
        tagKey: "tagNew",
        highlight: true,
      },
      {
        href: "/tools/ats-check",
        icon: ShieldCheck,
        titleKey: "tAtsTitle",
        descriptionKey: "tAtsDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/cv-matching",
        icon: FileSearch,
        titleKey: "tMatchTitle",
        descriptionKey: "tMatchDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/cover-letter",
        icon: Mail,
        titleKey: "tCoverTitle",
        descriptionKey: "tCoverDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/interview-coach",
        icon: Mic,
        titleKey: "tCoachTitle",
        descriptionKey: "tCoachDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/skill-gap",
        icon: Gauge,
        titleKey: "tGapTitle",
        descriptionKey: "tGapDesc",
        tagLiteral: "AI",
      },
    ],
  },
  {
    id: "02",
    titleKey: "g02Title",
    descriptionKey: "g02Desc",
    tools: [
      {
        href: "/tools/career-advisor",
        icon: Compass,
        titleKey: "tAdvisorTitle",
        descriptionKey: "tAdvisorDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/learning-roadmap",
        icon: BookOpen,
        titleKey: "tRoadmapTitle",
        descriptionKey: "tRoadmapDesc",
        tagLiteral: "AI",
      },
      {
        href: "/tools/salary-calculator",
        icon: Calculator,
        titleKey: "tSalaryCalcTitle",
        descriptionKey: "tSalaryCalcDesc",
        tagKey: "tagPopular",
      },
    ],
  },
  {
    id: "03",
    titleKey: "g03Title",
    descriptionKey: "g03Desc",
    tools: [
      {
        href: "/tools/salary-survey",
        icon: LineChart,
        titleKey: "tSalarySurveyTitle",
        descriptionKey: "tSalarySurveyDesc",
        tagKey: "tagData",
      },
      {
        href: "/career-guide",
        icon: BookOpen,
        titleKey: "tGuideTitle",
        descriptionKey: "tGuideDesc",
        tagKey: "tagKnowledge",
      },
    ],
  },
];

const RECRUITER_TOOLS: ToolItem[] = [
  {
    href: "/recruiter/tools/ai-job-description",
    icon: Briefcase,
    titleKey: "rJdTitle",
    descriptionKey: "rJdDesc",
    tagLiteral: "AI",
    highlight: true,
  },
  {
    href: "/recruiter/tools/candidate-screening",
    icon: ShieldCheck,
    titleKey: "rScreenTitle",
    descriptionKey: "rScreenDesc",
    tagLiteral: "AI",
  },
  {
    href: "/recruiter/tools/talent-search",
    icon: UserSearch,
    titleKey: "rTalentTitle",
    descriptionKey: "rTalentDesc",
    tagLiteral: "AI",
  },
  {
    href: "/recruiter/tools/interview-generator",
    icon: ClipboardList,
    titleKey: "rInterviewTitle",
    descriptionKey: "rInterviewDesc",
    tagLiteral: "AI",
  },
];

function ToolCard({ tool }: { tool: ToolItem }) {
  const t = useTranslations("toolsHub");
  const tagText = tool.tagKey ? t(tool.tagKey) : tool.tagLiteral;
  return (
    <Link
      href={tool.href}
      className={
        tool.highlight
          ? "cl-card cl-card-hover group flex h-full flex-col border-brand/30 bg-white p-5 ring-1 ring-brand/10"
          : "cl-card cl-card-hover group flex h-full flex-col p-5"
      }
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
          <tool.icon className="h-5 w-5" />
        </span>
        <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft ring-1 ring-line">
          {tagText}
        </span>
      </div>
      <h3 className="mt-4 text-base font-bold text-ink transition-colors group-hover:text-brand">
        {t(tool.titleKey)}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {t(tool.descriptionKey)}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
        {t("useNow")}{" "}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function GroupSection({ group }: { group: ToolGroup }) {
  const t = useTranslations("toolsHub");
  return (
    <section className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
          {group.id}
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink">{t(group.titleKey)}</h2>
          <p className="text-xs leading-relaxed text-muted">
            {t(group.descriptionKey)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.tools.map((tool) => (
          <ToolCard key={tool.href} tool={tool} />
        ))}
      </div>
    </section>
  );
}

export function ToolsHub() {
  const t = useTranslations("toolsHub");
  const { user, isLoading } = useAuth();
  const role = user?.role;
  const isRecruiter = role === "ROLE_RECRUITER";
  const isAdmin = role === "ROLE_ADMIN";

  return (
    <div className="cl-container space-y-8 py-6">
      <PageHero
        eyebrow={
          isRecruiter
            ? t("eyebrowRecruiter")
            : t("eyebrowCandidate")
        }
        title={
          isRecruiter
            ? t("titleRecruiter")
            : t("titleCandidate")
        }
        description={
          isRecruiter
            ? t("descRecruiter")
            : t("descCandidate")
        }
        icon={Sparkles}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Wallet className="h-3.5 w-3.5 text-brand" /> {t("badgeFree")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> {t("badgeUpdated")}
          </span>
        </div>
      </PageHero>

      {!isLoading && isRecruiter && (
        <>
          <section className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
                AI
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {t("recruiterSectionTitle")}
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                  {t("recruiterSectionDesc")}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RECRUITER_TOOLS.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </section>

          <div className="cl-card flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-ink-soft">
              {t("recruiterCtaText")}
            </p>
            <Link
              href="/recruiter/jobs"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
            >
              <Briefcase className="h-4 w-4" />
              {t("recruiterCtaBtn")}
            </Link>
          </div>
        </>
      )}

      {!isLoading && !isRecruiter && !isAdmin && (
        <>
          {CANDIDATE_GROUPS.map((group) => (
            <GroupSection key={group.id} group={group} />
          ))}
        </>
      )}

      {!isLoading && isAdmin && (
        <>
          <div className="rounded-xl border border-line bg-canvas p-4 text-xs leading-relaxed text-muted">
            {t("adminBanner")}
          </div>
          {CANDIDATE_GROUPS.map((group) => (
            <GroupSection key={group.id} group={group} />
          ))}
          <section className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white">
                AI
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {t("recruiterSectionTitle")}
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                  {t("adminRecruiterDesc")}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RECRUITER_TOOLS.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
