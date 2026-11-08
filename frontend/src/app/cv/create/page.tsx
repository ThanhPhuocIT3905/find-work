"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { LoadingState } from "@/components/ui/loading-state";
import { CvEditor } from "@/components/cv/CvEditor";
import { emptyDraft } from "@/lib/cv";
import { getCvTemplate, isCvTemplateCode } from "@/lib/cv-templates";
import type { SeekerProfile } from "@/types/candidate";
import type { CvDraft } from "@/types/cv";

function CreateCvContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const template = getCvTemplate(
    isCvTemplateCode(templateParam) ? templateParam : undefined,
  );

  const profileQuery = useQuery<SeekerProfile>({
    queryKey: ["candidate-profile", user?.id],
    queryFn: async () => {
      const res = await api.get<SeekerProfile>("/candidate/profile");
      return res.data;
    },
    enabled: Boolean(user),
    retry: false,
  });

  const initialDraft = useMemo<CvDraft>(() => {
    const draft = emptyDraft();
    draft.templateCode = template.code;
    draft.accentColor = template.accentColor;
    draft.fontFamily = template.serif ? "Georgia" : "Nunito Sans";
    const profile = profileQuery.data;
    draft.personalInfo.fullName = profile?.fullName || user?.fullName || "";
    draft.personalInfo.email = user?.email || "";
    draft.personalInfo.phone = profile?.phone || user?.phone || "";
    draft.personalInfo.desiredPosition = profile?.title || "";
    draft.personalInfo.summary = profile?.bio || "";
    draft.targetPosition = profile?.title || "";
    draft.skills = (profile?.skills ?? []).map((name) => ({
      name,
      level: "",
      category: "technical" as const,
    }));
    return draft;
  }, [profileQuery.data, user, template]);

  if (profileQuery.isLoading) {
    return <LoadingState message="Đang chuẩn bị trình tạo CV..." />;
  }

  return <CvEditor initialDraft={initialDraft} />;
}

export default function CreateCvPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <Suspense
        fallback={<LoadingState message="Đang chuẩn bị trình tạo CV..." />}
      >
        <CreateCvContent />
      </Suspense>
    </RoleGuard>
  );
}
