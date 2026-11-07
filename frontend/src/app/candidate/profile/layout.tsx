import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
  description:
    "Cập nhật thông tin cá nhân, kỹ năng và CV để tăng cơ hội được nhà tuyển dụng liên hệ trên FindWork.",
};

export default function CandidateProfileLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
