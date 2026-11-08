"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/modal";
import { CvPreview } from "@/components/cv/CvPreview";
import { CvUploadBox } from "@/components/cv/CvUploadBox";
import { formatCvDate, toCvRequest, toDraft } from "@/lib/cv";
import { parseCvText } from "@/lib/cv-import";
import {
  CV_POSITION_OPTIONS,
  sampleDraftFor,
  type CvPositionSlug,
  type CvSampleLanguage,
  type CvTemplateMeta,
} from "@/lib/cv-templates";
import { cn } from "@/lib/utils";
import type { Cv, CvDraft, CvSummary } from "@/types/cv";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  History,
  Loader2,
  PenLine,
  Sparkles,
  UploadCloud,
} from "lucide-react";

type Source = "existing" | "sample" | "file" | "blank";

interface CvStartDialogProps {
  template: CvTemplateMeta;
  className?: string;
}

/** Áp thiết kế của mẫu đang chọn lên nội dung lấy từ nguồn khác. */
function applyTemplate(draft: CvDraft, template: CvTemplateMeta): CvDraft {
  return {
    ...draft,
    templateCode: template.code,
    accentColor: template.accentColor,
    fontFamily: template.serif ? "Georgia" : "Nunito Sans",
  };
}

export function CvStartDialog({ template, className }: CvStartDialogProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<Source | null>(null);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [position, setPosition] = useState<CvPositionSlug>("marketing");
  const [language, setLanguage] = useState<CvSampleLanguage>("vi");
  const [fileDraft, setFileDraft] = useState<CvDraft | null>(null);
  const [fileName, setFileName] = useState("");

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    enabled: open && Boolean(user),
    retry: false,
  });

  const selectedCvQuery = useQuery<Cv>({
    queryKey: ["cv", selectedCvId],
    queryFn: async () => {
      const res = await api.get<Cv>(`/cv/${selectedCvId}`);
      return res.data;
    },
    enabled: Boolean(selectedCvId),
    retry: false,
  });

  const previewDraft = useMemo<CvDraft>(() => {
    if (source === "existing" && selectedCvQuery.data) {
      return applyTemplate(toDraft(selectedCvQuery.data), template);
    }
    if (source === "file" && fileDraft) {
      return applyTemplate(fileDraft, template);
    }
    if (source === "blank") {
      return applyTemplate(sampleDraftFor(template, "marketing", "vi"), template);
    }
    return sampleDraftFor(template, position, language);
  }, [source, selectedCvQuery.data, fileDraft, template, position, language]);

  // Vẽ trước CV khá nặng: để React trì hoãn phần xem trước, còn thao tác bấm
  // trên các lựa chọn vẫn phản hồi ngay.
  const deferredPreviewDraft = useDeferredValue(previewDraft);

  const canCreate = (() => {
    switch (source) {
      case "existing":
        return Boolean(selectedCvId && selectedCvQuery.data);
      case "sample":
      case "blank":
        return true;
      case "file":
        return Boolean(fileDraft);
      default:
        return false;
    }
  })();

  const buildDraft = (): CvDraft => {
    switch (source) {
      case "existing": {
        const base = selectedCvQuery.data;
        if (!base) throw new Error("Chưa chọn CV.");
        return {
          ...applyTemplate(toDraft(base), template),
          name: base.name || `CV ${template.name}`,
        };
      }
      case "sample": {
        const sample = sampleDraftFor(template, position, language);
        return {
          ...sample,
          name: `CV ${CV_POSITION_OPTIONS.find((item) => item.slug === position)?.label ?? template.name}`,
        };
      }
      case "file": {
        if (!fileDraft) throw new Error("Chưa đọc được file CV.");
        return {
          ...applyTemplate(fileDraft, template),
          name: fileName ? `CV từ ${fileName}`.slice(0, 120) : `CV ${template.name}`,
        };
      }
      default: {
        const blank = applyTemplate(
          sampleDraftFor(template, "marketing", "vi"),
          template,
        );
        return {
          ...blank,
          name: `CV ${template.name}`,
          targetPosition: "",
          targetCategory: "",
          personalInfo: {
            ...blank.personalInfo,
            fullName: user?.fullName ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? "",
            address: "",
            avatarUrl: "",
            linkedin: "",
            website: "",
            desiredPosition: "",
            summary: "",
          },
          experiences: [],
          educations: [],
          projects: [],
          skills: [],
        };
      }
    }
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<Cv>("/cv", toCvRequest(buildDraft()));
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast.success("Đã tạo CV, cùng hoàn thiện nội dung nhé!");
      setOpen(false);
      router.push(`/cv/${data.id}/edit`);
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không tạo được CV. Vui lòng thử lại."),
      );
    },
  });

  const handleOpen = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/cv/templates")}`);
      return;
    }
    // Mặc định gợi ý nội dung mẫu sẵn có để người dùng bấm Tạo CV là được ngay.
    setSource((current) => current ?? "sample");
    setOpen(true);
  };

  const choiceClass = (active: boolean) =>
    cn(
      "rounded-xl border bg-white p-1 transition-colors duration-150",
      active
        ? "border-brand shadow-[0_0_0_3px_rgba(8,102,217,0.12)]"
        : "border-line hover:border-brand/40",
    );

  const radio = (active: boolean) => (
    <span
      className={cn(
        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150",
        active ? "border-brand" : "border-line",
      )}
    >
      {active && <span className="h-2 w-2 rounded-full bg-brand" />}
    </span>
  );

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={cn("cl-btn cl-btn-primary w-full justify-center text-xs", className)}
      >
        Dùng mẫu này <ArrowRight className="h-3.5 w-3.5" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Bạn muốn tạo CV từ?"
        description={`Mẫu đang chọn: ${template.name}`}
        size="2xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              CV sẽ được lưu vào thư viện CV của bạn và có thể sửa lại bất cứ lúc
              nào.
            </span>
            <button
              type="button"
              onClick={() => createMutation.mutate()}
              disabled={!canCreate || createMutation.isPending}
              className="cl-btn cl-btn-primary min-w-[140px] justify-center disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Đang tạo CV...
                </>
              ) : (
                "Tạo CV"
              )}
            </button>
          </div>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="order-2 rounded-xl border border-line bg-canvas p-3 lg:order-1">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                Xem trước mẫu
              </p>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand ring-1 ring-line">
                {template.name}
              </span>
            </div>
            <div className="mx-auto max-w-[420px]">
              <CvPreview draft={deferredPreviewDraft} />
            </div>
          </div>

          <div className="order-1 space-y-2 lg:order-2">
            <div className={choiceClass(source === "existing")}>
              <button
                type="button"
                onClick={() => setSource("existing")}
                className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
              >
                {radio(source === "existing")}
                <History className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-ink">
                    Nội dung CV đã tạo trước đó
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Chọn một CV đã lưu và áp dụng mẫu này.
                  </span>
                </span>
              </button>

              {source === "existing" && (
                <div className="px-3 pb-3">
                  {cvsQuery.isLoading ? (
                    <p className="rounded-lg bg-canvas px-3 py-2 text-[11px] text-muted">
                      Đang tải danh sách CV...
                    </p>
                  ) : (cvsQuery.data ?? []).length === 0 ? (
                    <p className="rounded-lg bg-canvas px-3 py-2 text-[11px] text-muted">
                      Bạn chưa có CV nào. Hãy chọn nguồn nội dung khác.
                    </p>
                  ) : (
                    <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                      {(cvsQuery.data ?? []).map((cv) => (
                        <label
                          key={cv.id}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 transition",
                            selectedCvId === cv.id
                              ? "border-brand bg-sky"
                              : "border-line bg-white hover:border-brand/40",
                          )}
                        >
                          <input
                            type="radio"
                            name="cv-source"
                            checked={selectedCvId === cv.id}
                            onChange={() => setSelectedCvId(cv.id)}
                            className="hidden"
                          />
                          {radio(selectedCvId === cv.id)}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12px] font-semibold text-ink">
                              {cv.name}
                            </span>
                            <span className="block text-[10px] text-muted">
                              Cập nhật {formatCvDate(cv.updatedAt)}
                            </span>
                          </span>
                          <Link
                            href={`/cv/${cv.id}/edit`}
                            onClick={(event) => event.stopPropagation()}
                            className="shrink-0 text-[10px] font-semibold text-brand hover:underline"
                          >
                            Xem CV
                          </Link>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={choiceClass(source === "sample")}>
              <button
                type="button"
                onClick={() => setSource("sample")}
                className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
              >
                {radio(source === "sample")}
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-ink">
                    Nội dung CV mẫu gợi ý
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Nội dung viết sẵn theo vị trí, chỉ cần sửa lại thông tin.
                  </span>
                </span>
              </button>

              {source === "sample" && (
                <div className="space-y-2.5 px-3 pb-3">
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                      Chọn ngôn ngữ
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { value: "vi", label: "Tiếng Việt" },
                          { value: "en", label: "English" },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setLanguage(item.value)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
                            language === item.value
                              ? "bg-brand text-white"
                              : "bg-white text-ink-soft ring-1 ring-line hover:text-brand",
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                      Chọn vị trí
                    </p>
                    <select
                      value={position}
                      onChange={(event) =>
                        setPosition(event.target.value as CvPositionSlug)
                      }
                      className="cl-input text-[12px]"
                    >
                      {CV_POSITION_OPTIONS.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className={choiceClass(source === "file")}>
              <button
                type="button"
                onClick={() => setSource("file")}
                className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
              >
                {radio(source === "file")}
                <UploadCloud className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-ink">
                    Nội dung CV từ máy tính của bạn
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Tải CV PDF, DOCX để điền sẵn thông tin liên hệ.
                  </span>
                </span>
              </button>

              {source === "file" && (
                <div className="px-3 pb-3">
                  <CvUploadBox
                    onExtracted={(result) => {
                      if (!result) {
                        setFileDraft(null);
                        return;
                      }
                      setFileName(result.fileName);
                      setFileDraft(parseCvText(result.text));
                    }}
                  />
                  <p className="mt-2 text-[10px] leading-relaxed text-muted">
                    Nội dung trích xuất được điền vào phần liên hệ và giới thiệu.
                    Bạn bổ sung kinh nghiệm, học vấn sau khi mở trình soạn CV.
                  </p>
                </div>
              )}
            </div>

            <div className={choiceClass(source === "blank")}>
              <button
                type="button"
                onClick={() => setSource("blank")}
                className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
              >
                {radio(source === "blank")}
                <PenLine className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-ink">
                    Tạo CV từ đầu
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Bắt đầu với khung CV trắng, không có nội dung gợi ý.
                  </span>
                </span>
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-sky px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <span>
                Mẫu <strong className="text-ink">{template.name}</strong> được áp
                dụng ngay khi tạo, bạn đổi mẫu khác bất cứ lúc nào trong trình
                soạn CV.
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
