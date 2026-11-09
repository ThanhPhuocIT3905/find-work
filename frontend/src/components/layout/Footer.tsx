"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Globe,
  Share2,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Smartphone,
} from "lucide-react";

const GROUPS = [
  {
    title: "Về FindWork",
    links: [
      { label: "Về chúng tôi", href: "/about" },
      { label: "Quy chế hoạt động", href: "/terms" },
      { label: "Quy định bảo mật", href: "/privacy" },
      { label: "Thoả thuận sử dụng", href: "/terms" },
      { label: "Liên hệ", href: "/contact" },
      { label: "Câu hỏi thường gặp", href: "/faq" },
    ],
  },
  {
    title: "Dành cho ứng viên",
    links: [
      { label: "Việc làm", href: "/jobs" },
      { label: "Tìm việc làm nhanh", href: "/jobs" },
      { label: "Công ty", href: "/companies" },
      { label: "Cẩm nang việc làm", href: "/career-guide" },
      { label: "Tạo CV", href: "/cv" },
      { label: "Việc làm đã lưu", href: "/saved-jobs" },
    ],
  },
  {
    title: "Công cụ cho người lao động",
    links: [
      { label: "Tạo CV AI", href: "/cv" },
      { label: "Kiểm tra CV chuẩn ATS", href: "/tools/ats-check" },
      { label: "So khớp CV với việc làm", href: "/tools/cv-matching" },
      { label: "AI viết thư xin việc", href: "/tools/cover-letter" },
      { label: "Tính lương Gross - Net", href: "/tools/salary-calculator" },
      { label: "Tất cả công cụ", href: "/tools" },
    ],
  },
  {
    title: "Nhà tuyển dụng",
    links: [
      { label: "Đăng tin tuyển dụng", href: "/recruiter/jobs/create" },
      { label: "Quản lý tin đăng", href: "/recruiter/jobs" },
      { label: "Hồ sơ doanh nghiệp", href: "/recruiter/company" },
      { label: "Đăng ký tài khoản HR", href: "/register?role=recruiter" },
      { label: "Danh sách công ty", href: "/companies" },
    ],
  },
];

const REGIONS = [
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
  "Đồng Nai",
  "Khánh Hòa",
];

const INDUSTRIES = [
  "IT - Phần mềm",
  "Kinh doanh / Bán hàng",
  "Marketing / Truyền thông",
  "Kế toán / Tài chính",
  "Hành chính / Nhân sự",
  "Chăm sóc khách hàng",
  "Giáo dục / Đào tạo",
  "Logistics / Vận tải",
];

export function Footer() {
  const pathname = usePathname();

  // Employer Portal và Admin Portal có layout riêng, không hiển thị footer công khai.
  if (pathname.startsWith("/recruiter") || pathname.startsWith("/admin")) return null;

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
              Nền tảng kết nối ứng viên tài năng với các cơ hội việc làm từ
              doanh nghiệp hàng đầu Việt Nam. Minh bạch, nhanh chóng và miễn phí
              cho ứng viên.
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
                <MapPin className="h-4 w-4 text-brand" /> Đà Nẵng, Việt Nam
              </p>
            </div>
          </div>

          {GROUPS.map((group) => (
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
              Việc làm theo khu vực
            </h4>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {REGIONS.map((region) => (
                <Link
                  key={region}
                  href={`/jobs?location=${encodeURIComponent(region)}`}
                  className="text-sm text-muted transition hover:text-brand"
                >
                  Việc làm {region}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Việc làm theo ngành nghề
            </h4>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {INDUSTRIES.map((industry) => (
                <Link
                  key={industry}
                  href={`/jobs?category=${encodeURIComponent(industry)}`}
                  className="text-sm text-muted transition hover:text-brand"
                >
                  {industry}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Tải ứng dụng + chứng nhận + kết nối */}
        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Tải ứng dụng FindWork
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
              Chứng nhận
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-2xl border border-line bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                Đã đăng ký Bộ Công Thương
              </span>
              <span className="rounded-2xl border border-line bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                Bảo mật SSL
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Kết nối với FindWork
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
              Điều khoản sử dụng
            </Link>
            <Link href="/privacy" className="transition hover:text-brand">
              Chính sách bảo mật
            </Link>
            <Link href="/contact" className="transition hover:text-brand">
              Hỗ trợ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
