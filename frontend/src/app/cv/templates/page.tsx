import type { Metadata } from "next";
import { CV_POSITION_OPTIONS, CV_STYLE_OPTIONS } from "@/lib/cv-templates";
import { CvTemplatesClient } from "./CvTemplatesClient";

export const metadata: Metadata = {
  title: "45 mẫu CV xin việc chuẩn 2026",
  description:
    "Thư viện 45 mẫu CV tiếng Việt: Harvard, Đơn giản, chuyên nghiệp, hiện đại, ấn tượng, ATS và mẫu theo vị trí ứng tuyển. Chọn mẫu, Điền thông tin và xuất PDF miễn phí.",
};

interface CvTemplatesPageProps {
  searchParams: Promise<{ style?: string; position?: string }>;
}

export default async function CvTemplatesPage({
  searchParams,
}: CvTemplatesPageProps) {
  const params = await searchParams;
  const style = CV_STYLE_OPTIONS.find((item) => item.slug === params.style)
    ?.slug;
  const position = CV_POSITION_OPTIONS.find(
    (item) => item.slug === params.position,
  )?.slug;

  return <CvTemplatesClient style={style} position={position} />;
}
