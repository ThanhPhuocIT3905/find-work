import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chỉnh sửa tin tuyển dụng",
  description:
    "Cập nhật nội dung, mức lương và hạn nộp cho tin tuyển dụng đang đăng trên FindWork.",
};

export default function RecruiterEditJobLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
