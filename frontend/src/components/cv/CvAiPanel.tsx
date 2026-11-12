"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { splitSkillInput } from "@/lib/cv";
import type { AiStatus, AiTextResponse, CvAiAnalysis, CvDraft } from "@/types/cv";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Lightbulb,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";

type AiField =
  | "summary"
  | "experience"
  | "project"
  | "skills"
  | "certifications"
  | "awards"
  | "activities";

const FIELD_OPTIONS: { value: AiField; label: string }[] = [
  { value: "summary", label: "Giới thiệu" },
  { value: "experience", label: "Kinh nghiệm" },
  { value: "project", label: "Dự án" },
  { value: "skills", label: "Kỹ năng" },
  { value: "certifications", label: "Chứng chỉ" },
  { value: "awards", label: "Giải thưởng" },
  { value: "activities", label: "Hoạt động" },
];

interface CvAiPanelProps {
  draft: CvDraft;
  cvId?: string;
  onApplySummary: (text: string) => void;
  onApplyExperience: (text: string) => void;
  onApplyProject: (text: string) => void;
  onApplySkills: (names: string[]) => void;
  onApplyCustomItems?: (
    category: "certificate" | "award" | "activity",
    items: { name: string; level: string }[],
  ) => void;
}

function parseBulletLines(text: string): { name: string; level: string }[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•*\-–—\d.)]+/, "").trim())
    .filter(Boolean)
    .map((cleaned) => {
      const dashMatch = cleaned.split(/\s+[—–-]\s+|\s*\|\s*/);
      if (dashMatch.length >= 2) {
        return {
          name: dashMatch[0].trim(),
          level: dashMatch.slice(1).join(" - ").trim(),
        };
      }
      return { name: cleaned, level: "" };
    });
}

export function CvAiPanel({
  draft,
  cvId,
  onApplySummary,
  onApplyExperience,
  onApplyProject,
  onApplySkills,
  onApplyCustomItems,
}: CvAiPanelProps) {
  const [field, setField] = useState<AiField>("summary");
  const [context, setContext] = useState("");
  const [jdMode, setJdMode] = useState<"text" | "url">("text");
  const [jobDescription, setJobDescription] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [result, setResult] = useState("");
  const [provider, setProvider] = useState("");
  const [analysis, setAnalysis] = useState<CvAiAnalysis | null>(null);

  const statusQuery = useQuery<AiStatus>({
    queryKey: ["cv-ai-status"],
    queryFn: async () => {
      const res = await api.get<AiStatus>("/cv/ai/status");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const configured = statusQuery.data?.configured ?? false;

  const currentFieldContent = () => {
    switch (field) {
      case "summary":
        return draft.personalInfo.summary;
      case "experience":
        return draft.experiences[0]?.description ?? "";
      case "project":
        return draft.projects[0]?.description ?? "";
      case "skills":
        return draft.skills
          .filter(
            (item) =>
              !item.category ||
              item.category === "technical" ||
              item.category === "soft",
          )
          .map((item) => item.name)
          .join(", ");
      case "certifications":
        return draft.skills
          .filter((item) => item.category === "certificate")
          .map((item) =>
            item.level ? `${item.name} - ${item.level}` : item.name,
          )
          .join("\n");
      case "awards":
        return draft.skills
          .filter((item) => item.category === "award")
          .map((item) =>
            item.level ? `${item.name} - ${item.level}` : item.name,
          )
          .join("\n");
      case "activities":
        return draft.skills
          .filter((item) => item.category === "activity")
          .map((item) =>
            item.level ? `${item.name} - ${item.level}` : item.name,
          )
          .join("\n");
      default:
        return "";
    }
  };

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<AiTextResponse>("/cv/ai/generate", {
        field,
        targetPosition: draft.targetPosition,
        context,
        jobDescription,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data.content);
      setProvider(data.provider);
      toast.success("AI đã tạo nội dung. Hãy xem lại rồi bấm Áp dụng.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "AI chưa sẵn sàng. Bạn vẫn có thể tự viết nội dung này.",
        ),
      );
    },
  });

  const improveMutation = useMutation({
    mutationFn: async () => {
      const content = result.trim() || currentFieldContent();
      if (!content.trim()) {
        throw new Error("Chưa có nội dung để cải thiện.");
      }
      const res = await api.post<AiTextResponse>("/cv/ai/improve", {
        content,
        field,
        targetPosition: draft.targetPosition,
        jobDescription,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data.content);
      setProvider(data.provider);
      toast.success("Đã cải thiện nội dung.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cải thiện nội dung lúc này."),
      );
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!cvId) throw new Error("Vui lòng lưu CV trước khi phân tích.");
      const res = await api.post<CvAiAnalysis>("/cv/ai/analyze", {
        cvId,
        jobDescription: jdMode === "text" ? jobDescription : "",
        jobUrl: jdMode === "url" ? jobUrl.trim() : undefined,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setAnalysis(data);
      toast.success("Đã phân tích CV theo tiêu chuẩn ATS FindWork.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể phân tích CV lúc này."));
    },
  });

  const applyResult = () => {
    if (!result.trim()) return;
    switch (field) {
      case "summary":
        onApplySummary(result);
        break;
      case "experience":
        onApplyExperience(result);
        break;
      case "project":
        onApplyProject(result);
        break;
      case "skills":
        onApplySkills(splitSkillInput(result));
        break;
      case "certifications":
        onApplyCustomItems?.("certificate", parseBulletLines(result));
        break;
      case "awards":
        onApplyCustomItems?.("award", parseBulletLines(result));
        break;
      case "activities":
        onApplyCustomItems?.("activity", parseBulletLines(result));
        break;
    }
    setResult("");
    toast.success("Đã áp dụng vào CV. Bấm Lưu để ghi lại thay đổi.");
  };

  const busy =
    generateMutation.isPending ||
    improveMutation.isPending ||
    analyzeMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            Trợ lý AI
          </h2>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold",
              configured
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700",
            )}
          >
            {statusQuery.isLoading
              ? "Đang kiểm tra"
              : configured
                ? "Sẵn sàng"
                : "Chưa cấu hình"}
          </span>
        </div>

        {!statusQuery.isLoading && !configured && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              AI chưa được cấu hình (thiếu API key ở máy chủ). Bạn vẫn có thể tự
              viết CV bình thường, không bắt buộc dùng AI.
            </span>
          </div>
        )}

        <div className="mt-4">
          <p className="cl-label">Bạn muốn AI viết phần nào?</p>
          <div className="grid grid-cols-2 gap-1.5">
            {FIELD_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setField(option.value)}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-semibold transition",
                  field === option.value
                    ? "border-brand bg-sky text-brand"
                    : "border-line bg-white text-ink-soft hover:border-brand/60",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <label
            htmlFor="ai-context"
            className="cl-label"
            title="Càng nhiều thông tin, nội dung AI tạo càng sát thực tế."
          >
            Thông tin gợi ý (không bắt buộc)
          </label>
          <textarea
            id="ai-context"
            rows={3}
            value={context}
            onChange={(event) => setContext(event.target.value)}
            placeholder="Ví dụ: 3 năm làm Frontend với React, Next.js; từng tối ưu tốc độ tải trang 40%..."
            className="cl-input resize-y text-xs"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => generateMutation.mutate()}
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Wand2 className="h-3.5 w-3.5" />
            )}
            Tạo nội dung
          </button>
          <button
            type="button"
            onClick={() => improveMutation.mutate()}
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand px-3 py-2 text-xs font-semibold text-brand transition hover:bg-sky disabled:opacity-60"
          >
            {improveMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Cải thiện
          </button>
        </div>

        {result && (
          <div className="mt-4 rounded-lg border border-brand/20 bg-sky p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink">Kết quả từ AI</p>
              {provider && (
                <span className="truncate text-[10px] text-muted">
                  {provider}
                </span>
              )}
            </div>
            <textarea
              rows={6}
              value={result}
              onChange={(event) => setResult(event.target.value)}
              className="w-full resize-y rounded-xl border border-line bg-white p-2 text-xs text-ink outline-none focus:border-brand"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={applyResult}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                Áp dụng
              </button>
              <button
                type="button"
                onClick={() => setResult("")}
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-sky"
              >
                <X className="h-3.5 w-3.5" />
                Bỏ qua
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Kết quả AI chỉ được lưu vào CV khi bạn bấm Áp dụng và Lưu.
            </p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-line bg-white p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Kiểm tra CV chuẩn ATS
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Phân tích từ khóa, nội dung chung chung và gợi ý cải thiện theo mô tả
          công việc.
        </p>

        <div className="mt-3 flex gap-1 rounded-lg bg-canvas p-1">
          <button
            type="button"
            onClick={() => setJdMode("text")}
            className={cn(
              "flex-1 rounded-md px-2 py-1 text-[11px] font-semibold transition",
              jdMode === "text"
                ? "bg-white text-brand shadow-sm"
                : "text-ink-soft hover:text-ink",
            )}
          >
            Dán mô tả JD
          </button>
          <button
            type="button"
            onClick={() => setJdMode("url")}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition",
              jdMode === "url"
                ? "bg-white text-brand shadow-sm"
                : "text-ink-soft hover:text-ink",
            )}
          >
            <Link2 className="h-3 w-3" /> Link việc làm
          </button>
        </div>

        {jdMode === "text" ? (
          <textarea
            rows={3}
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
            placeholder="Dán mô tả công việc (JD) để AI đối chiếu từ khóa sát hơn..."
            className="cl-input mt-2 resize-y text-xs"
          />
        ) : (
          <input
            type="url"
            value={jobUrl}
            onChange={(event) => setJobUrl(event.target.value)}
            placeholder="https://... dán URL tin tuyển dụng để hệ thống tự bóc tách JD"
            className="cl-input mt-2 text-xs"
          />
        )}

        <button
          type="button"
          onClick={() => analyzeMutation.mutate()}
          disabled={busy || !cvId}
          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-600 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
        >
          {analyzeMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5" />
          )}
          {cvId ? "Phân tích CV chuẩn ATS" : "Lưu CV trước khi phân tích"}
        </button>

        {analysis && (
          <div className="mt-4 space-y-3">
            {typeof analysis.score === "number" && (
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink-soft">
                    Điểm phù hợp ATS
                  </span>
                  <span className="font-bold text-brand">
                    {analysis.score}/100
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sky">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${analysis.score}%` }}
                  />
                </div>
              </div>
            )}

            {analysis.summary && (
              <p className="rounded-lg bg-sky p-2 text-[11px] leading-relaxed text-ink-soft">
                {analysis.summary}
              </p>
            )}

            {analysis.strengths.length > 0 && (
              <div>
                <p className="mb-1 flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Điểm mạnh
                </p>
                <ul className="space-y-1 text-[11px] text-ink-soft">
                  {analysis.strengths.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.missingKeywords.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Từ khóa còn thiếu
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onApplySkills(analysis.missingKeywords);
                      toast.success(
                        `Đã thêm ${analysis.missingKeywords.length} từ khóa vào mục Kỹ năng.`,
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 transition hover:bg-amber-200"
                  >
                    <Plus className="h-2.5 w-2.5" /> Thêm tất cả
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {analysis.missingKeywords.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        onApplySkills([item]);
                        toast.success(`Đã thêm kỹ năng "${item}".`);
                      }}
                      title="Bấm để thêm vào mục Kỹ năng"
                      className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-800 transition hover:border-amber-400 hover:bg-amber-100"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div>
                <p className="mb-1 flex items-center gap-1 text-[11px] font-bold text-brand">
                  <Lightbulb className="h-3.5 w-3.5" /> Gợi ý cải thiện
                </p>
                <ul className="space-y-1 text-[11px] text-ink-soft">
                  {analysis.suggestions.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
