import type { Metadata } from "next";
import { CareerGuideClient } from "./CareerGuideClient";

export const metadata: Metadata = {
  title: "Cẩm nang nghề nghiệp",
  description:
    "Hướng dẫn viết CV, phỏng vấn, thương lượng lương và định hướng sự nghiệp từ FindWork.",
};

export default function CareerGuidePage() {
  return <CareerGuideClient />;
}
