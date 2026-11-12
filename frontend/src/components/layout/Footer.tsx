"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Globe,
  Share2,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Smartphone,
} from "lucide-react";

const REGIONS = [
  { key: "hanoi", value: "Hà Nội" },
  { key: "hcm", value: "Hồ Chí Minh" },
  { key: "danang", value: "Đà Nẵng" },
  { key: "haiphong", value: "Hải Phòng" },
  { key: "cantho", value: "Cần Thơ" },
  { key: "binhduong", value: "Bình Dương" },
  { key: "dongnai", value: "Đồng Nai" },
  { key: "khanhhoa", value: "Khánh Hòa" },
];

const INDUSTRIES = [
  { key: "it", value: "IT - Phần mềm" },
  { key: "sales", value: "Kinh doanh / Bán hàng" },
  { key: "marketing", value: "Marketing / Truyền thông" },
  { key: "finance", value: "Kế toán / Tài chính" },
  { key: "hr", value: "Hành chính / Nhân sự" },
  { key: "cs", value: "Chăm sóc khách hàng" },
  { key: "education", value: "Giáo dục / Đào tạo" },
  { key: "logistics", value: "Logistics / Vận tải" },
];

export function Footer() {
  const pathname = usePathname();
  const t = useTranslations("footer");

  // Employer Portal và Admin Portal có layout riêng, không hiển thị footer công khai.
  if (pathname.startsWith("/recruiter") || pathname.startsWith("/admin")) return null;

  const groups = [
    {
      title: t("aboutGroup"),
      links: [
        { label: t("aboutUs"), href: "/about" },
        { label: t("operatingRegulations"), href: "/terms" },
        { label: t("privacyPolicy"), href: "/privacy" },
        { label: t("termsOfUse"), href: "/terms" },
        { label: t("contact"), href: "/contact" },
        { label: t("faq"), href: "/faq" },
      ],
    },
    {
      title: t("candidateGroup"),
      links: [
        { label: t("jobs"), href: "/jobs" },
        { label: t("fastJobs"), href: "/jobs" },
        { label: t("companies"), href: "/companies" },
        { label: t("careerGuide"), href: "/career-guide" },
        { label: t("createCv"), href: "/cv" },
        { label: t("savedJobs"), href: "/saved-jobs" },
      ],
    },
    {
      title: t("toolsGroup"),
      links: [
        { label: t("aiCv"), href: "/cv" },
        { label: t("atsCheck"), href: "/tools/ats-check" },
        { label: t("cvMatching"), href: "/tools/cv-matching" },
        { label: t("aiCoverLetter"), href: "/tools/cover-letter" },
        { label: t("salaryCalc"), href: "/tools/salary-calculator" },
        { label: t("allTools"), href: "/tools" },
      ],
    },
    {
      title: t("employerGroup"),
      links: [
        { label: t("postJob"), href: "/recruiter/jobs/create" },
        { label: t("manageJobs"), href: "/recruiter/jobs" },
        { label: t("companyProfile"), href: "/recruiter/company" },
        { label: t("registerHr"), href: "/register?role=recruiter" },
        { label: t("companyList"), href: "/companies" },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="cl-wide py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3 lg:grid-cols-6">
          {/* Thương hiệu */}
          <div className="col-span-2 space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-[0_4px_12px_rgba(8,102,217,0.24)]">
                <Image src="/images/logo.svg" alt="FindWork" width={24} height={24} className="h-5 w-5" />
              </span>
              <span className="text-[21px] font-extrabold text-ink">
                Find<span className="text-brand">Work</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              {t("description")}
            </p>
            <div className="space-y-2 pt-1 text-sm text-muted">
              <a
                href="mailto:contact@findwork.vn"
                className="flex items-center gap-2 transition hover:text-brand"
              >
                <Mail className="h-4 w-4 text-brand" /> contact@findwork.vn
              </a>
              <a
                href="tel:+842812345678"
                className="flex items-center gap-2 transition hover:text-brand"
              >
                <Phone className="h-4 w-4 text-brand" /> (028) 1234 5678
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand" /> {t("address")}
              </p>
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {group.title}
              </h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Việc làm theo khu vực / ngành nghề */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-line pt-8 lg:grid-cols-2">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("jobsByRegion")}
            </h4>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {REGIONS.map((region) => (
                <Link
                  key={region.key}
                  href={`/jobs?location=${encodeURIComponent(region.value)}`}
                  className="text-sm text-muted transition hover:text-brand"
                >
                  {t("jobsIn", { region: t(`regions.${region.key}`) })}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("jobsByIndustry")}
            </h4>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {INDUSTRIES.map((industry) => (
                <Link
                  key={industry.key}
                  href={`/jobs?category=${encodeURIComponent(industry.value)}`}
                  className="text-sm text-muted transition hover:text-brand"
                >
                  {t(`industries.${industry.key}`)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Tải ứng dụng + chứng nhận + kết nối */}
        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("downloadApp")}
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft">
                <Smartphone className="h-4 w-4 text-brand" /> Google Play
              </span>
              <span className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft">
                <Smartphone className="h-4 w-4 text-brand" /> App Store
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("certifications")}
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-2xl border border-line bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                {t("moitRegistered")}
              </span>
              <span className="rounded-2xl border border-line bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                {t("sslSecured")}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t("connectWithUs")}
            </h4>
            <div className="mt-3 flex items-center gap-2">
              {[
                {
                  href: "https://facebook.com",
                  label: "Facebook",
                  icon: Globe,
                },
                {
                  href: "https://linkedin.com",
                  label: "LinkedIn",
                  icon: Share2,
                },
                {
                  href: "https://youtube.com",
                  label: "YouTube",
                  icon: MessageCircle,
                },
                {
                  href: "mailto:contact@findwork.vn",
                  label: "Email",
                  icon: Mail,
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={
                    social.href.startsWith("mailto:") ? undefined : "_blank"
                  }
                  rel={
                    social.href.startsWith("mailto:")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-muted lg:flex-row">
          <p>© 2026 FindWork Platform. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/terms" className="transition hover:text-brand">
              {t("termsShort")}
            </Link>
            <Link href="/privacy" className="transition hover:text-brand">
              {t("privacyShort")}
            </Link>
            <Link href="/contact" className="transition hover:text-brand">
              {t("support")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}