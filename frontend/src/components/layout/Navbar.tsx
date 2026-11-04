"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Briefcase, Building2, LogOut, User as UserIcon, ShieldAlert } from "lucide-react";

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
          <Briefcase className="w-6 h-6" />
          <span>FindWork</span>
        </Link>

        {/* Menu Điều hướng theo Vai trò */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/jobs" className="hover:text-blue-600 transition-colors">
            Tìm việc làm
          </Link>

          {/* Dành cho Candidate */}
          {user?.role === "ROLE_CANDIDATE" && (
            <>
              <Link href="/candidate/profile" className="hover:text-blue-600 transition-colors">
                Hồ sơ CV
              </Link>
              <Link href="/candidate/applications" className="hover:text-blue-600 transition-colors">
                Việc đã nộp
              </Link>
            </>
          )}

          {/* Dành cho Recruiter */}
          {user?.role === "ROLE_RECRUITER" && (
            <>
              <Link href="/recruiter/company" className="hover:text-blue-600 transition-colors">
                Công ty của tôi
              </Link>
              <Link href="/recruiter/jobs" className="hover:text-blue-600 transition-colors">
                Quản lý tuyển dụng
              </Link>
            </>
          )}

          {/* Dành cho Admin */}
          {user?.role === "ROLE_ADMIN" && (
            <Link href="/admin/dashboard" className="text-amber-600 font-semibold flex items-center gap-1">
              <ShieldAlert className="w-4 h-4" />
              Admin Portal
            </Link>
          )}
        </nav>

        {/* Khu vực Đăng nhập / User Profile */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-sm">
                <UserIcon className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">{user.fullName}</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">
                  {user.role === "ROLE_RECRUITER" ? "Tuyển dụng" : user.role === "ROLE_ADMIN" ? "Admin" : "Ứng viên"}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}