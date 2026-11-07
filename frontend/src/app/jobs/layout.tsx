import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Tuyển dụng việc làm mới nhất",
    template: "%s | FindWork",
  },
  description:
    "Tổng hợp tin tuyển dụng mới nhất theo ngành nghề, địa điểm, mức lương và hình thức làm việc. Tìm việc nhanh, ứng tuyển dễ trên FindWork.",
};

export default function JobsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
