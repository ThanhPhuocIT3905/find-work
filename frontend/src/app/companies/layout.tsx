import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Nhà tuyển dụng hàng đầu",
    template: "%s | FindWork",
  },
  description:
    "Khám phá hồ sơ doanh nghiệp, văn hóa làm việc và các vị trí đang tuyển dụng trên FindWork.",
};

export default function CompaniesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
