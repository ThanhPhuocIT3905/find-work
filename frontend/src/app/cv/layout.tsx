import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "CV của tôi",
    template: "%s | CV | FindWork",
  },
  description:
    "Tạo CV chuyên nghiệp, tối ưu chuẩn ATS, xuất PDF và ứng tuyển trực tiếp trên FindWork.",
};

export default function CvLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
