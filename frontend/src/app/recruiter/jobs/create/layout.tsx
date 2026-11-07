import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng tin tuyển dụng",
  description:
    "Tạo tin tuyển dụng mới với đầy đủ mô tả công việc, yêu cầu ứng viên và mức lương hấp dẫn trên FindWork.",
};

export default function RecruiterCreateJobLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
