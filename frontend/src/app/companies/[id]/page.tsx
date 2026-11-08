import type { Metadata } from "next";
import CompanyDetailClient from "./CompanyDetailClient";
import { idFromParam } from "@/lib/urls";

// Trang công ty đọc params ở runtime nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface CompanyMetadata {
  name: string;
  description?: string;
  location?: string;
}

async function fetchCompany(id: string): Promise<CompanyMetadata | null> {
  try {
    const res = await fetch(`${API_URL}/public/companies/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as CompanyMetadata;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const company = await fetchCompany(idFromParam(id));

  if (!company) {
    return {
      title: "Hồ sơ doanh nghiệp",
      description: "Xem hồ sơ doanh nghiệp và các vị trí đang tuyển dụng trên FindWork.",
    };
  }

  return {
    title: `Tuyển dụng tại ${company.name}`,
    description:
      company.description?.slice(0, 155) ||
      `Khám phá các vị trí đang tuyển dụng tại ${company.name}${
        company.location ? ` (${company.location})` : ""
      } trên FindWork.`,
  };
}

export default function CompanyDetailPage() {
  return <CompanyDetailClient />;
}
