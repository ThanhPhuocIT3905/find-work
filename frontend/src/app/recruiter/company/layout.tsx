import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ doanh nghiệp",
  description:
    "Thiết lập thương hiệu tuyển dụng: logo, giới thiệu công ty và thông tin liên hệ để thu hút ứng viên trên FindWork.",
};

export default function RecruiterCompanyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
