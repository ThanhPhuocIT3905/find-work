import Link from "next/link";
import { Briefcase, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
              <Briefcase className="w-6 h-6" />
              <span>FindWork</span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed">
              Nền tảng kết nối ứng viên tài năng với các cơ hội việc làm công nghệ và doanh nghiệp hàng đầu Việt Nam.
            </p>
          </div>

          {/* Dành cho ứng viên */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">Dành cho Ứng viên</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link href="/jobs" className="hover:text-blue-600 transition">
                  Tìm việc làm IT
                </Link>
              </li>
              <li>
                <Link href="/candidate/profile" className="hover:text-blue-600 transition">
                  Tạo hồ sơ CV
                </Link>
              </li>
              <li>
                <Link href="/candidate/applications" className="hover:text-blue-600 transition">
                  Việc làm đã ứng tuyển
                </Link>
              </li>
            </ul>
          </div>

          {/* Dành cho nhà tuyển dụng */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">Nhà tuyển dụng</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link href="/recruiter/jobs" className="hover:text-blue-600 transition">
                  Đăng tin tuyển dụng
                </Link>
              </li>
              <li>
                <Link href="/recruiter/company" className="hover:text-blue-600 transition">
                  Hồ sơ doanh nghiệp
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-blue-600 transition">
                  Đăng ký tài khoản HR
                </Link>
              </li>
            </ul>
          </div>

          {/* Về chúng tôi */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">Liên hệ & Hỗ trợ</h4>
            <p className="text-xs text-slate-500">Email: contact@findwork.vn</p>
            <p className="text-xs text-slate-500">Hotline: (028) 1234 5678</p>
            <p className="text-xs text-slate-500">Địa chỉ: Đà Nẵng, Việt Nam</p>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 FindWork Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Xây dựng với <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> bởi Next.js & Spring Boot
          </p>
        </div>
      </div>
    </footer>
  );
}
