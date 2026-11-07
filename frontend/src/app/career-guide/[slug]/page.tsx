import type { Metadata } from "next";
import CareerGuideDetail from "./CareerGuideDetail";
import { getCareerGuide } from "@/lib/career-guide";

// Trang chi tiết đọc slug ở runtime nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getCareerGuide(slug);

  if (!guide) {
    return { title: "Cẩm nang nghề nghiệp" };
  }

  return {
    title: guide.title,
    description: guide.excerpt,
  };
}

export default function CareerGuideDetailPage() {
  return <CareerGuideDetail />;
}
