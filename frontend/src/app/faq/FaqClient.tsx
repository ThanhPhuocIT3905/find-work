"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/layout/PageHero";
import {
  ChevronDown,
  HelpCircle,
  Mail,
  MessageCircleQuestion,
  Search,
} from "lucide-react";

const FAQ_GROUP_KEYS = [
  {
    titleKey: "g1Title",
    icon: Search,
    items: [
      { qKey: "g1q1", aKey: "g1a1" },
      { qKey: "g1q2", aKey: "g1a2" },
      { qKey: "g1q3", aKey: "g1a3" },
      { qKey: "g1q4", aKey: "g1a4" },
      { qKey: "g1q5", aKey: "g1a5" },
    ],
  },
  {
    titleKey: "g2Title",
    icon: MessageCircleQuestion,
    items: [
      { qKey: "g2q1", aKey: "g2a1" },
      { qKey: "g2q2", aKey: "g2a2" },
      { qKey: "g2q3", aKey: "g2a3" },
      { qKey: "g2q4", aKey: "g2a4" },
    ],
  },
  {
    titleKey: "g3Title",
    icon: HelpCircle,
    items: [
      { qKey: "g3q1", aKey: "g3a1" },
      { qKey: "g3q2", aKey: "g3a2" },
      { qKey: "g3q3", aKey: "g3a3" },
    ],
  },
] as const;

export function FaqClient() {
  const t = useTranslations("faqPage");

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={HelpCircle}
      />

      {FAQ_GROUP_KEYS.map((group) => (
        <section key={group.titleKey} className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <group.icon className="h-5 w-5 text-brand" />
            {t(group.titleKey)}
          </h2>
          <div className="space-y-2">
            {group.items.map((item) => (
              <details
                key={item.qKey}
                className="group rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] px-5 py-4 transition open:border-brand/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink marker:hidden">
                  {t(item.qKey)}
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
                  {t(item.aKey)}
                </p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="cl-card p-6 text-center">
        <Mail className="mx-auto h-8 w-8 text-brand" />
        <h2 className="mt-2 text-lg font-bold text-ink">{t("ctaTitle")}</h2>
        <p className="mx-auto mt-1 max-w-lg text-sm text-ink-soft">
          {t("ctaDesc")}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            {t("ctaContactBtn")}
          </Link>
          <a
            href="mailto:contact@findwork.vn"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            contact@findwork.vn
          </a>
        </div>
      </section>
    </div>
  );
}
