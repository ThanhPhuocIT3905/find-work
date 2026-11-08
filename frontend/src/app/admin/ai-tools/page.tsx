import { AdminAiView } from "@/components/admin/AdminAiView";

// Trang tải thống kê phía client nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function AdminAiToolsPage() {
  return <AdminAiView />;
}
