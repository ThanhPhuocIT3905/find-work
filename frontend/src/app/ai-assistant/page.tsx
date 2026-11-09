import type { Metadata } from "next";
import { AssistantPageClient } from "./AssistantPageClient";

export const metadata: Metadata = {
  title: "FindWork AI Assistant",
  description:
    "Trợ lý AI giúp bạn tìm việc, tối ưu CV, theo dõi ứng tuyển và phát triển sự nghiệp dựa trên dữ liệu thật của FindWork.",
};

export default function AiAssistantPage() {
  return <AssistantPageClient />;
}
