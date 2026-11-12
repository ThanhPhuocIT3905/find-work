import type { Metadata } from "next";
import { AboutClient } from "./AboutClient";

export const metadata: Metadata = {
  title: "Về FindWork",
  description:
    "FindWork là nền tảng kết nối ứng viên tài năng với các doanh nghiệp hàng đầu Việt Nam, minh bạch và miễn phí cho ứng viên.",
};

export default function AboutPage() {
  return <AboutClient />;
}
