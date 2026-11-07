import { JobsView } from "@/components/admin/JobsView";

// Trang tải danh sách phía client nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function AdminJobsPage() {
  return <JobsView />;
}
