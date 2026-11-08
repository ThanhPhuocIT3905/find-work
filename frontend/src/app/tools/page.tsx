import type { Metadata } from "next";
import { ToolsHub } from "@/components/tools/ToolsHub";

export const metadata: Metadata = {
  title: "Công cụ AI & Nghề nghiệp",
  description:
    "Bộ công cụ AI giúp ứng viên tạo CV, kiểm tra ATS, luyện phỏng vấn, phân tích kỹ năng, định hướng nghề nghiệp và nhà tuyển dụng viết tin, sàng lọc, tìm ứng viên.",
};

export default function ToolsPage() {
  return <ToolsHub />;
}
