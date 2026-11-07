import { DashboardView } from "@/components/admin/DashboardView";

// Trang tải số liệu phía client nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function AdminDashboardPage() {
  return <DashboardView />;
}
