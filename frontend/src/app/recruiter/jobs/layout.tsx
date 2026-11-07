import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Quản lý tin tuyển dụng",
    template: "%s | FindWork",
  },
  description:
    "Đăng tin, theo dõi hiệu quả và quản lý hồ sơ ứng viên cho các vị trí đang tuyển trên FindWork.",
};

export default function RecruiterJobsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
