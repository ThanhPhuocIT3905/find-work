"use client";

export const dynamic = "force-dynamic";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { CvEditor } from "@/components/cv/CvEditor";
import { toDraft } from "@/lib/cv";
import type { Cv } from "@/types/cv";

function EditCvContent() {
  const params = useParams<{ id: string }>();
  const cvId = params.id;

  const cvQuery = useQuery<Cv>({
    queryKey: ["cv", cvId],
    queryFn: async () => {
      const res = await api.get<Cv>(`/cv/${cvId}`);
      return res.data;
    },
    retry: false,
  });

  if (cvQuery.isLoading) {
    return <LoadingState message="Đang tải CV..." />;
  }

  if (cvQuery.isError || !cvQuery.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title="Không thể tải CV"
          message={getApiErrorMessage(
            cvQuery.error,
            "CV không tồn tại hoặc bạn không có quyền truy cập.",
          )}
          onRetry={() => cvQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <CvEditor
      key={cvQuery.data.id}
      initialDraft={toDraft(cvQuery.data)}
      cvId={cvQuery.data.id}
    />
  );
}

export default function EditCvPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <EditCvContent />
    </RoleGuard>
  );
}
