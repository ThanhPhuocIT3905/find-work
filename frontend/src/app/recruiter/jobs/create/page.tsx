"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { JobForm, JobFormPayload } from "@/components/recruiter/JobForm";
import { CompanyResponse } from "@/types/company";
import { Job } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { toast } from "sonner";
import { ArrowLeft, Building2 } from "lucide-react";

function CreateJobContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const companyQuery = useQuery<CompanyResponse>({
    queryKey: ["recruiter-company", user?.id],
    queryFn: async () => {
      const res = await api.get<CompanyResponse>("/recruiter/company");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const createJobMutation = useMutation({
    mutationFn: async (payload: JobFormPayload) => {
      const res = await api.post<Job>("/recruiter/jobs", payload);
      return res.data;
    },
    onSuccess: (job) => {
      toast.success(
        job.status === "DRAFT"
          ? "Đã lưu tin tuyển dụng ở dạng bản nháp."
          : "Đăng tin tuyển dụng mới thành công!",
      );
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["public-stats"] });
      router.push("/recruiter/jobs");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể tạo tin tuyển dụng. Vui lòng thử lại.",
        ),
      );
    },
  });

  if (companyQuery.isLoading) {
    return <LoadingState message="Đang kiểm tra hồ sơ doanh nghiệp..." />;
  }

  if (companyQuery.isError) {
    const status = (companyQuery.error as AxiosError)?.response?.status;
    const missingCompany = status === 404 || status === 400;

    if (missingCompany) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-8 text-center">
            <Building2 className="mx-auto mb-3 h-12 w-12 text-amber-600" />
            <h1 className="text-xl font-bold text-amber-900">
              Bạn chưa tạo hồ sơ doanh nghiệp
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-amber-700">
              Trước khi đăng tin tuyển dụng, bạn cần hoàn tất hồ sơ công ty để
              ứng viên biết bạn là ai.
            </p>
            <Link
              href="/recruiter/company"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              Tạo hồ sơ công ty ngay
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorState
          title="Không thể kiểm tra hồ sơ công ty"
          message={getApiErrorMessage(
            companyQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => companyQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/recruiter/jobs"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách tin
        </Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Đăng tin tuyển dụng mới
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          Cung cấp thông tin rõ ràng để thu hút đúng ứng viên cho vị trí của
          bạn.
        </p>
      </div>

      <div className="mb-5 flex items-center gap-2 rounded-xl border border-line bg-canvas px-4 py-3 text-xs text-ink-soft">
        <Building2 className="h-4 w-4 text-brand" />
        Đăng tin dưới tên:{" "}
        <strong className="text-ink">{companyQuery.data?.name}</strong>
      </div>

      <JobForm
        submitting={createJobMutation.isPending}
        onSubmit={(payload) => createJobMutation.mutate(payload)}
      />
    </div>
  );
}

export default function CreateJobPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <CreateJobContent />
    </RoleGuard>
  );
}
