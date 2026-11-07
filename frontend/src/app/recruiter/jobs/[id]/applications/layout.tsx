import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ ứng viên",
  description:
    "Xem CV, thư giới thiệu và cập nhật trạng thái hồ sơ ứng viên cho tin tuyển dụng của bạn trên FindWork.",
};

export default function RecruiterApplicationsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
