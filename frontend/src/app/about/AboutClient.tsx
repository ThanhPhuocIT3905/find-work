"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/layout/PageHero";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";

const VALUE_KEYS = [
  { icon: ShieldCheck, titleKey: "v1Title", descKey: "v1Desc" },
  { icon: Zap, titleKey: "v2Title", descKey: "v2Desc" },
  { icon: HeartHandshake, titleKey: "v3Title", descKey: "v3Desc" },
] as const;

const STEP_KEYS = [
  { icon: Users, titleKey: "s1Title", descKey: "s1Desc" },
  { icon: Briefcase, titleKey: "s2Title", descKey: "s2Desc" },
  { icon: CheckCircle2, titleKey: "s3Title", descKey: "s3Desc" },
] as const;

export function AboutClient() {
  const t = useTranslations("aboutPage");

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={Sparkles}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            {t("exploreJobsBtn")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            {t("joinNowBtn")}
          </Link>
        </div>
      </PageHero>

      {/* Sứ mệnh */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Target className="h-5 w-5 text-brand" />
            {t("missionTitle")}
          </h2>
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("missionP1")}
          </p>
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("missionP2")}
          </p>
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            {[
              { icon: Globe2, label: t("highlight1") },
              { icon: ShieldCheck, label: t("highlight2") },
              { icon: Zap, label: t("highlight3") },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-semibold text-ink-soft"
              >
                <item.icon className="h-4 w-4 text-brand" />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-brand">
              <Building2 className="h-4 w-4" />
            </span>
            {t("todayTitle")}
          </h3>
          <div className="space-y-2.5">
            {[
              { value: t("stat1Value"), label: t("stat1Label") },
              { value: t("stat2Value"), label: t("stat2Label") },
              { value: t("stat3Value"), label: t("stat3Label") },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-line bg-canvas px-3 py-2.5"
              >
                <p className="text-base font-bold text-ink">{stat.value}</p>
                <p className="text-[11px] text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Giá trị */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-ink">{t("valuesTitle")}</h2>
          <p className="mt-1 text-sm text-muted">{t("valuesSubtitle")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VALUE_KEYS.map((value) => (
            <article key={value.titleKey} className="cl-card cl-card-hover p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
                <value.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">
                {t(value.titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {t(value.descKey)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Cách hoạt động */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-ink">{t("howTitle")}</h2>
          <p className="mt-1 text-sm text-muted">{t("howSubtitle")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEP_KEYS.map((step, index) => (
            <article key={step.titleKey} className="cl-card relative p-6">
              <span className="absolute right-5 top-5 text-3xl font-bold text-slate-100">
                0{index + 1}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky text-brand">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">
                {t(step.titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {t(step.descKey)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-10">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky"
        />
        <div className="relative">
          <h2 className="text-xl font-bold text-ink sm:text-2xl">
            {t("ctaTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            {t("ctaDesc")}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
            >
              {t("ctaFindJobs")}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              {t("ctaContact")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
