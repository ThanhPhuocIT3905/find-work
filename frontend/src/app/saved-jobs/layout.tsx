import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Việc làm đã lưu",
  description: "Danh sách tin tuyển dụng bạn đã lưu trên FindWork để xem lại và ứng tuyển sau.",
};

export default function SavedJobsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
