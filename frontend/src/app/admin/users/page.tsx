import { UsersView } from "@/components/admin/UsersView";

// Trang tải danh sách phía client nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function AdminUsersPage() {
  return <UsersView />;
}
