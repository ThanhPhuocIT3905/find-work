import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Liên hệ & hỗ trợ",
  description:
    "Gửi câu hỏi, góp ý hoặc báo cáo vấn đề cho đội ngũ FindWork. Chúng tôi phản hồi qua email trong thời gian sớm nhất.",
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
