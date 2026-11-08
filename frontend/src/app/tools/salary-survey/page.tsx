import type { Metadata } from "next";
import SalarySurveyClient from "./SalarySurveyClient";

export const metadata: Metadata = {
  title: "Khảo sát lương thị trường",
  description:
    "Tổng hợp mức lương thực tế từ các tin tuyển dụng đang mở trên FindWork, phân theo ngành nghề.",
};

export default function SalarySurveyPage() {
  return <SalarySurveyClient />;
}
