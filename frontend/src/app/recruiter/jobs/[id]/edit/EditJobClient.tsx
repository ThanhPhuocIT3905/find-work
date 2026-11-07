"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { JobForm, JobFormPayload } from "@/components/recruiter/JobForm";
import { Job } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { JobStatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";
import { ArrowLeft, PencilLine } from "lucide-react";

function EditJobContent() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const jobQuery = useQuery<Job>({
    queryKey: ["recruiter-job", jobId, user?.id],
    queryFn: async () => {
      const res = await api.get<Job>(`/recruiter/jobs/${jobId}`);
      return res.data;
    },
    enabled: !!user && !!jobId,
    retry: false,
  });

  const updateJobMutation = useMutation({
    mutationFn: async (payload: JobFormPayload) => {
      const res = await api.put<Job>(`/recruiter/jobs/${jobId}`, payload);
      return res.data;
    },
    onSuccess: (job) => {
      toast.success(
        job.status === "DRAFT"
          ? "Đã lưu bản nháp tin tuyển dụng."
          : "Đã cập nhật tin tuyển dụng.",
      );
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["recruiter-job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["job-detail", jobId] });
      router.push("/recruiter/jobs");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật tin tuyển dụng."),
      );
    },
  });

  if (jobQuery.isLoading) {
    return <LoadingState message="Đang tải tin tuyển dụng..." />;
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorState
          title="Không thể tải tin tuyển dụng"
          message={getApiErrorMessage(
            jobQuery.error,
            "Tin tuyển dụng không tồn tại hoặc bạn không có quyền chỉnh sửa.",
          )}
          onRetry={() => jobQuery.refetch()}
        />
        <div className="mt-4 text-center">
          <Link
            href="/recruiter/jobs"
            className="text-sm font-semibold text-brand hover:underline"
          >
            ← Quay lại danh sách tin
          </Link>
        </div>
      </div>
    );
  }

  const job = jobQuery.data;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/recruiter/jobs"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách tin
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
            <PencilLine className="h-6 w-6 text-brand" />
            Chỉnh sửa tin tuyển dụng
          </h1>
          <JobStatusBadge status={job.status} />
        </div>
        <p className="mt-1 line-clamp-1 text-xs text-muted sm:text-sm">
          {job.title}
        </p>
      </div>

      <JobForm
        initialJob={job}
        submitting={updateJobMutation.isPending}
        onSubmit={(payload) => updateJobMutation.mutate(payload)}
      />
    </div>
  );
}

export default function EditJobPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <Suspense
        fallback={<LoadingState message="Đang tải tin tuyển dụng..." />}
      >
        <EditJobContent />
      </Suspense>
    </RoleGuard>
  );
}
