import { CompaniesView } from "@/components/admin/CompaniesView";

// Trang tải danh sách phía client nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function AdminCompaniesPage() {
  return <CompaniesView />;
}
