import { AdminShell } from "@/components/admin/AdminShell";

// Các trang admin dùng dữ liệu phía client (react-query) nên cho phép điều hướng chờ tải.
export const instant = false;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
