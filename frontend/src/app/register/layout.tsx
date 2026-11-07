import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản",
  description:
    "Tạo tài khoản FindWork miễn phí để tìm việc làm hoặc đăng tin tuyển dụng và quản lý hồ sơ ứng viên.",
};

export default function RegisterLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
