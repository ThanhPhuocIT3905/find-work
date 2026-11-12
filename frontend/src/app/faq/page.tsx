import type { Metadata } from "next";
import { FaqClient } from "./FaqClient";

export const metadata: Metadata = {
  title: "Câu hỏi thường gặp",
  description:
    "Giải đáp các thắc mắc thường gặp về tài khoản, hồ sơ, ứng tuyển và tuyển dụng trên FindWork.",
};

export default function FaqPage() {
  return <FaqClient />;
}
