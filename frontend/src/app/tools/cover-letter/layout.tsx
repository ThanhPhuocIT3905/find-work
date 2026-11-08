import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "AI viết thư xin việc & mẫu cover letter",
    template: "%s | Cover Letter | FindWork",
  },
  description:
    "Tạo thư xin việc cá nhân hóa bằng AI hoặc chọn từ 10 mẫu cover letter theo ngành nghề, tùy chỉnh màu sắc và font chữ trước khi ứng tuyển.",
};

export default function CoverLetterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
