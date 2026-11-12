import { Suspense } from "react";
import { UsersView } from "@/components/admin/UsersView";
import { LoadingState } from "@/components/ui/loading-state";

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<LoadingState message="Đang tải danh sách người dùng..." />}>
      <UsersView />
    </Suspense>
  );
}
