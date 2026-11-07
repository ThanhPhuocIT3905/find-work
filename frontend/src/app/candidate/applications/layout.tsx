import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ ứng tuyển",
  description:
    "Theo dõi trạng thái hồ sơ ứng tuyển, lịch sử ứng tuyển và phản hồi từ nhà tuyển dụng trên FindWork.",
};

export default function CandidateApplicationsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
