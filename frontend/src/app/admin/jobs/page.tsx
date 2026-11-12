import { Suspense } from "react";
import { JobsView } from "@/components/admin/JobsView";
import { LoadingState } from "@/components/ui/loading-state";

export default function AdminJobsPage() {
  return (
    <Suspense fallback={<LoadingState message="Đang tải danh sách tin tuyển dụng..." />}>
      <JobsView />
    </Suspense>
  );
}
