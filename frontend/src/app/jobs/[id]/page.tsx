import type { Metadata } from "next";
import JobDetailClient from "./JobDetailClient";
import { idFromParam } from "@/lib/urls";

// Trang chi tiết cần đọc params ở runtime nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface JobMetadata {
  title: string;
  location?: string;
  company?: { name?: string };
}

async function fetchJob(id: string): Promise<JobMetadata | null> {
  try {
    const res = await fetch(`${API_URL}/public/jobs/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as JobMetadata;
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
  const job = await fetchJob(idFromParam(id));

  if (!job) {
    return {
      title: "Chi tiết việc làm",
      description: "Xem thông tin chi tiết và ứng tuyển việc làm trên FindWork.",
    };
  }

  const company = job.company?.name;
  return {
    title: company ? `${job.title} - ${company}` : job.title,
    description: `Tuyển dụng ${job.title}${company ? ` tại ${company}` : ""}${
      job.location ? `, làm việc ở ${job.location}` : ""
    }. Xem mô tả công việc, yêu cầu ứng viên và ứng tuyển trực tuyến trên FindWork.`,
  };
}

export default function JobDetailPage() {
  return <JobDetailClient />;
}
