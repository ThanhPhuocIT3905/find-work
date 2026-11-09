"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import { initials } from "@/lib/format";
import {
  User,
  KeyRound,
  ShieldAlert,
  Bell,
  Bot,
  Info,
} from "lucide-react";

type TabId = "account" | "security" | "notifications" | "about";

interface Tab {
  id: TabId;
  label: string;
  icon: typeof User;
}

const TABS: Tab[] = [
  { id: "account", label: "Hồ sơ tài khoản", icon: User },
  { id: "security", label: "Bảo mật", icon: KeyRound },
  { id: "notifications", label: "Thông báo", icon: Bell },
  { id: "about", label: "Về hệ thống", icon: Info },
];

export function AdminSettingsView() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("account");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-ink">Cài đặt hệ thống</h2>
        <p className="mt-1 text-sm text-muted">
          Quản lý tài khoản, bảo mật và cấu hình Admin Portal.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar tabs */}
        <aside className="w-full shrink-0 lg:w-56">
          <nav className="space-y-0.5 rounded-2xl border border-line bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-brand text-white shadow-[0_2px_8px_rgba(8,102,217,0.22)]"
                      : "text-ink-soft hover:bg-sky hover:text-brand"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-muted"}`}
                  />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Tab content */}
        <div className="flex-1 min-w-0">
          {activeTab === "account" && (
            <div className="space-y-5">
              {/* Profile card */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-ink">
                  <User className="h-4 w-4 text-brand" />
                  Thông tin tài khoản
                </h3>

                {/* Avatar */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-brand text-xl font-bold text-white shadow-[0_4px_12px_rgba(8,102,217,0.24)]">
                    {user?.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials(user?.fullName)
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink">{user?.fullName}</p>
                    <p className="text-sm text-muted">{user?.email}</p>
                    <span className="mt-1 inline-flex rounded-lg bg-sky px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-strong">
                      Quản trị viên
                    </span>
                  </div>
                </div>

                {/* Info fields */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="cl-label">Họ và tên</label>
                    <input
                      type="text"
                      defaultValue={user?.fullName ?? ""}
                      disabled
                      className="cl-input cursor-not-allowed opacity-70"
                    />
                  </div>
                  <div>
                    <label className="cl-label">Email</label>
                    <input
                      type="email"
                      defaultValue={user?.email ?? ""}
                      disabled
                      className="cl-input cursor-not-allowed opacity-70"
                    />
                  </div>
                  <div>
                    <label className="cl-label">Số điện thoại</label>
                    <input
                      type="tel"
                      defaultValue={user?.phone ?? ""}
                      disabled
                      className="cl-input cursor-not-allowed opacity-70"
                    />
                  </div>
                  <div>
                    <label className="cl-label">Vai trò</label>
                    <input
                      type="text"
                      defaultValue="Quản trị viên hệ thống"
                      disabled
                      className="cl-input cursor-not-allowed opacity-70"
                    />
                  </div>
                </div>

                <p className="mt-4 text-xs text-muted">
                  * Liên hệ Super Admin để thay đổi thông tin tài khoản.
                </p>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-5">
              {/* Change password */}
              <div className="max-w-lg">
                <ChangePasswordCard />
              </div>

              {/* Security notes */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="flex items-center gap-2 font-bold text-amber-900">
                  <ShieldAlert className="h-4 w-4" />
                  Lưu ý bảo mật tài khoản Admin
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-amber-800">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-amber-500">•</span>
                    Không chia sẻ mật khẩu tài khoản Admin với bất kỳ ai.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-amber-500">•</span>
                    Sử dụng mật khẩu mạnh, kết hợp chữ hoa, chữ thường, số và
                    ký tự đặc biệt.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-amber-500">•</span>
                    Đăng xuất khỏi tài khoản khi không sử dụng, đặc biệt trên
                    thiết bị công cộng.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-amber-500">•</span>
                    Mọi thao tác quản trị quan trọng đều được ghi nhật ký hệ
                    thống.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-ink">
                <Bell className="h-4 w-4 text-brand" />
                Cài đặt thông báo
              </h3>
              <div className="space-y-4">
                {[
                  {
                    label: "Tin tuyển dụng mới cần duyệt",
                    description: "Nhận thông báo khi có tin mới cần kiểm duyệt",
                    defaultChecked: true,
                  },
                  {
                    label: "Tài khoản vi phạm",
                    description: "Cảnh báo khi phát hiện hành vi bất thường",
                    defaultChecked: true,
                  },
                  {
                    label: "Báo cáo hàng tuần",
                    description: "Nhận tóm tắt hoạt động hệ thống mỗi tuần",
                    defaultChecked: false,
                  },
                  {
                    label: "Cập nhật hệ thống",
                    description: "Thông báo về các thay đổi cấu hình quan trọng",
                    defaultChecked: true,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start justify-between gap-4 rounded-xl border border-line p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.description}
                      </p>
                    </div>
                    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                      <input
                        type="checkbox"
                        defaultChecked={item.defaultChecked}
                        className="peer sr-only"
                      />
                      <div className="peer h-5 w-9 rounded-full bg-line transition after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-brand peer-checked:after:translate-x-full" />
                    </label>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted">
                * Tính năng thông báo sẽ hoạt động đầy đủ trong phiên bản tiếp
                theo.
              </p>
            </div>
          )}

          {activeTab === "about" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-ink">
                  <Info className="h-4 w-4 text-brand" />
                  Thông tin hệ thống
                </h3>
                <dl className="space-y-3 text-sm">
                  {[
                    { label: "Tên hệ thống", value: "Find Work" },
                    { label: "Phiên bản", value: "1.0.0" },
                    { label: "Môi trường", value: "Production" },
                    {
                      label: "Frontend",
                      value: "Next.js 15 (App Router)",
                    },
                    { label: "Backend", value: "Spring Boot 3" },
                    { label: "Database", value: "PostgreSQL" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex justify-between gap-4 border-b border-line/60 pb-3 last:border-0 last:pb-0"
                    >
                      <dt className="font-medium text-muted">{item.label}</dt>
                      <dd className="font-semibold text-ink">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-ink">
                  <Bot className="h-4 w-4 text-brand" />
                  Tích hợp AI
                </h3>
                <p className="text-sm text-muted">
                  Find Work tích hợp AI để hỗ trợ kiểm duyệt nội dung, gợi ý
                  việc làm phù hợp và phân tích hồ sơ ứng viên. Các mô hình AI
                  hoạt động với vai trò hỗ trợ — quyết định cuối cùng luôn thuộc
                  về người quản trị.
                </p>
                <div className="mt-4 rounded-xl bg-sky p-4">
                  <p className="text-xs font-semibold text-brand">
                    Xem chi tiết hoạt động AI tại:
                  </p>
                  <a
                    href="/admin/ai-tools"
                    className="mt-1 text-sm font-bold text-brand hover:underline"
                  >
                    /admin/ai-tools →
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
