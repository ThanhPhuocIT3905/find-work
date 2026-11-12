"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { coverLetterApi } from "@/lib/cover-letters";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import { CvUploadBox } from "@/components/cv/CvUploadBox";
import { useAuth } from "@/context/AuthContext";
import type { AiStatus, AiTextResponse, CvExtractResult, CvSummary } from "@/types/cv";
import type { Job, PageResponse } from "@/types/job";
import type { ScrapedContent } from "@/types/web-scrape";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Link2,
  Loader2,
  Mail,
  PencilLine,
  RefreshCw,
  Save,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { CoverLetterSamples } from "@/components/jobs/CoverLetterSamples";
import { JobPicker } from "@/components/jobs/JobPicker";
import {
  DEFAULT_STYLE_OPTIONS,
  buildStandardCoverLetterBody,
  CoverLetterPreview,
  type CoverLetterPreviewData,
  type CoverLetterStyleOptions,
  type CoverLetterTemplate,
  type CoverLetterTemplateSelection,
} from "@/lib/cover-letter-templates";
import {
  COVER_LETTER_LENGTHS,
  COVER_LETTER_LANGUAGES,
  COVER_LETTER_STYLES,
  CoverLetterCreateRequest,
  CoverLetterLength,
  CoverLetterResponse,
  CoverLetterStyle,
  CoverLetterUpdateRequest,
} from "@/types/cover-letter";
import { cn } from "@/lib/utils";

type ViewMode = "preview" | "edit";
type ActiveTab = "create" | "my-letters";

function CoverLetterContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>("create");

  // ---------- Create letter state ----------
  const [uploaded, setUploaded] = useState<CvExtractResult | null>(null);
  const [selectedCv, setSelectedCv] = useState<string>("");
  const [manualCvText, setManualCvText] = useState<string>("");
  const [jobId, setJobId] = useState<string>("");
  const [targetPosition, setTargetPosition] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [jobUrl, setJobUrl] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<CoverLetterTemplate | null>(null);
  const [templateOptions, setTemplateOptions] =
    useState<CoverLetterStyleOptions>(DEFAULT_STYLE_OPTIONS);
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const shouldScrollRef = useRef(false);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // ---------- Queries ----------
  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
    enabled: Boolean(user),
  });

  const jobsQuery = useQuery<PageResponse<Job>>({
    queryKey: ["jobs", "cover-letter"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/public/jobs?size=50");
      return res.data;
    },
    retry: false,
  });

  const statusQuery = useQuery<AiStatus>({
    queryKey: ["cv-ai-status"],
    queryFn: async () => {
      const res = await api.get<AiStatus>("/cv/ai/status");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const listQuery = useQuery<CoverLetterResponse[]>({
    queryKey: ["cover-letters", "list"],
    queryFn: async () => {
      const res = await coverLetterApi.list({ page: 0, size: 50 });
      return res.data.content;
    },
    retry: false,
    enabled: Boolean(user),
  });

  // ---------- Derived ----------
  const configured = statusQuery.data?.configured ?? false;
  const jobs = jobsQuery.data?.content ?? [];
  const selectedJob = jobs.find((job) => job.id === jobId);

  const hasContent = Boolean(content.trim());
  const savedLetters = listQuery.data ?? [];
  const hasAnySource = Boolean(uploaded || selectedCv || manualCvText.trim());

  // ---------- Handlers ----------
  const loadLetter = useCallback(
    (letter: CoverLetterResponse) => {
      setEditingId(letter.id);
      setContent(letter.content);
      setTargetPosition(letter.position);
      setCompanyName(letter.companyName);
      setJobId(letter.jobId ?? "");
      setTemplateOptions((prev) => ({ ...prev, language: letter.language }));
      setViewMode("edit");
      setSelectedTemplate(null);
      setActiveTab("create");
    },
    [],
  );

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<AiTextResponse>("/cv/ai/cover-letter", {
        cvId: uploaded ? null : selectedCv || null,
        cvText: uploaded?.text ?? (manualCvText.trim() || null),
        targetPosition: targetPosition.trim() || null,
        jobId: jobId || null,
        companyName: companyName.trim() || null,
        jobDescription: jobDescription.trim() || null,
        jobUrl: jobUrl.trim() || null,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setContent(data.content);
      setViewMode("edit");
      setEditingId(null);
      setSelectedTemplate(null);
      toast.success("Đã tạo thư xin việc.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tạo thư xin việc lúc này."),
      );
    },
  });

  const scrapeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ScrapedContent>("/tools/scrape-job", {
        url: jobUrl.trim(),
      });
      return res.data;
    },
    onSuccess: (data) => {
      setJobDescription(data.content);
      if (!targetPosition.trim() && data.title) {
        setTargetPosition(data.title.slice(0, 200));
      }
      toast.success(
        `Đã đọc ${data.contentLength.toLocaleString("vi-VN")} ký tự từ link tin tuyển dụng.`,
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không đọc được nội dung từ link này. Vui lòng dán JD thủ công.",
        ),
      );
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const request: CoverLetterCreateRequest = {
        jobId: jobId || null,
        title: targetPosition.trim() || "Thư xin việc",
        position: targetPosition.trim(),
        companyName: companyName.trim(),
        content: content.trim(),
        language: templateOptions.language,
        style: templateOptions.style as CoverLetterStyle,
        length: templateOptions.length as CoverLetterLength,
        status: "DRAFT",
      };
      if (editingId) {
        const res = await coverLetterApi.update(editingId, {
          ...request,
        } as CoverLetterUpdateRequest);
        return res.data;
      }
      const res = await coverLetterApi.create(request);
      return res.data;
    },
    onMutate: () => setIsSaving(true),
    onSuccess: (data) => {
      setEditingId(data.id);
      setIsSaving(false);
      queryClient.invalidateQueries({ queryKey: ["cover-letters", "list"] });
      toast.success("Đã lưu thư xin việc vào tài khoản.");
    },
    onError: (error) => {
      setIsSaving(false);
      toast.error(
        getApiErrorMessage(error, "Không thể lưu thư xin việc."),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["cover-letters", "list"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await coverLetterApi.delete(id);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ["cover-letters", "list"] });
      if (editingId === id) {
        setEditingId(null);
        setContent("");
        setViewMode("edit");
      }
      toast.success("Đã xóa thư xin việc.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xóa thư."));
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await coverLetterApi.duplicate(id);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cover-letters", "list"] });
      toast.success("Đã tạo bản sao thư.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể tạo bản sao."));
    },
  });

  const handleCopy = async () => {
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Đã sao chép thư xin việc.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Không thể sao chép. Vui lòng chọn và sao chép thủ công.");
    }
  };

  const handleUseTemplate = (selection: CoverLetterTemplateSelection) => {
    setSelectedTemplate(selection.template);
    setTemplateOptions(selection.options);
    setContent(selection.body);
    setViewMode("preview");
    setEditingId(null);
    setActiveTab("create");
    toast.success(`Đã áp dụng mẫu ${selection.template.name}.`);
    // Đưa người dùng về đúng khung soạn thảo/xem trước thay vì bắt người dùng tự kéo.
    shouldScrollRef.current = true;
  };

  // Cuộn tới khung soạn thảo ngay sau khi React render xong bản xem trước/mẫu,
  // không để người dùng phải tự kéo lên như behavior của nút "Nhờ AI viết thư riêng".
  useEffect(() => {
    if (!shouldScrollRef.current) {
      return;
    }
    shouldScrollRef.current = false;
    const el = document.getElementById("cl-editor");
    if (el) {
      el.scrollIntoView({ behavior: "instant", block: "start" });
    }
  });

  const handleRequestAi = () => {
    window.setTimeout(() => {
      document.getElementById("ai-viet-thu")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
    toast.info(
      "Tải CV, nhập nội dung CV hoặc chọn CV đã lưu để AI viết thư riêng cho bạn.",
    );
  };

  const handleSave = () => {
    if (!content.trim()) {
      toast.warning(
        "Nội dung thư đang trống. Vui lòng viết hoặc tạo thư trước khi lưu.",
      );
      return;
    }
    saveMutation.mutate();
  };

  const handleExportPdf = () => {
    if (!content.trim()) {
      toast.warning("Không có nội dung để xuất PDF.");
      return;
    }
    const previewWindow = window.open("", "_blank", "width=800,height=1000");
    if (!previewWindow) return;
    const lang = templateOptions.language === "en" ? "en" : "vi";
    const titleText =
      lang === "en"
        ? `Cover Letter — ${targetPosition || "Vị trí ứng tuyển"}`
        : `Thư xin việc — ${targetPosition || "Vị trí ứng tuyển"}`;
    previewWindow.document.write(`
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="utf-8" />
        <title>${titleText}</title>
        <style>
          @page { size: A4; margin: 18mm; }
          body { font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 9.5pt; line-height: 1.5; color: #1f2937; margin: 0; }
          .letter { max-width: 100%; }
          .header { text-align: left; margin-bottom: 24px; }
          .header h1 { margin: 0 0 4px; font-size: 16pt; font-weight: 700; color: #111827; }
          .header p { margin: 0 0 2px; font-size: 8.5pt; color: #6b7280; }
          .meta { margin-top: 8px; font-size: 8.5pt; color: #6b7280; }
          .body { text-align: justify; }
          .body p { margin: 0 0 10px; }
          .signature { margin-top: 18px; }
          .signature .name { font-weight: 700; color: #111827; }
          @media print { body { -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="letter">
          <div class="header">
            <h1>${titleText}</h1>
            <p class="meta">${user?.fullName || "Ứng viên"} • ${user?.email || ""} • ${user?.phone || ""}</p>
          </div>
          <div class="body">${content.replace(/\n/g, "<br/>")}</div>
          <div class="signature">
            <p>Trân trọng,</p>
            <p class="name">${user?.fullName || "Ứng viên"}</p>
          </div>
        </div>
        <script>
          window.onload = () => { window.print(); window.close(); };
        </script>
      </body>
      </html>
    `);
    previewWindow.document.close();
  };

  const handleExportDocx = () => {
    if (!content.trim()) {
      toast.warning("Không có nội dung để xuất DOCX.");
      return;
    }
    const lang = templateOptions.language === "en" ? "en" : "vi";
    const titleText =
      lang === "en"
        ? `Cover Letter — ${targetPosition || "Vị trí ứng tuyển"}`
        : `Thư xin việc — ${targetPosition || "Vị trí ứng tuyển"}`;
    const escapedContent = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<w:br/>");
    const docxXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t xml:space="preserve">${titleText}</w:t></w:r></w:p>
    <w:p><w:r><w:t xml:space="preserve">${user?.fullName || "Ứng viên"} • ${user?.email || ""}</w:t></w:r></w:p>
    <w:p><w:r><w:t xml:space="preserve">${escapedContent}</w:t></w:r></w:p>
    <w:p><w:r><w:t xml:space="preserve">Trân trọng,</w:t></w:r></w:p>
    <w:p><w:r><w:t xml:space="preserve">${user?.fullName || "Ứng viên"}</w:t></w:r></w:p>
  </w:body>
</w:document>`;
    const blob = new Blob([docxXml], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${targetPosition || "thu-xin-viec"}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Đã tải file DOCX.");
  };

  const handleRegenerate = () => {
    if (!hasAnySource || !configured) return;
    generateMutation.mutate();
  };

  // ---------- Preview data ----------
  const previewData: CoverLetterPreviewData = {
    fullName: user?.fullName?.trim() || "Nguyễn Văn A",
    position:
      selectedJob?.title?.trim() ||
      targetPosition.trim() ||
      "Vị trí ứng tuyển",
    companyName:
      selectedJob?.company?.name?.trim() ||
      companyName.trim() ||
      "Tên công ty",
    email: user?.email?.trim() || "email@example.com",
    phone: user?.phone?.trim() || "Số điện thoại",
    website: "findwork.vn",
    address: "Hà Nội, Việt Nam",
    companyAddress:
      selectedJob?.location?.trim() ||
      selectedJob?.company?.location?.trim() ||
      "Việt Nam",
    photoUrl: user?.avatarUrl,
  };

  const previewBody = content.trim()
    ? content
    : buildStandardCoverLetterBody(templateOptions.language, previewData);

  // ---------- Tab buttons ----------
  const tabButton = (key: ActiveTab, label: string, icon: React.ReactNode) => {
    const active = activeTab === key;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(key)}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition",
          active
            ? "bg-brand text-white shadow-sm"
            : "bg-canvas text-ink-soft hover:bg-sky/50 hover:text-brand border border-transparent hover:border-brand/40",
        )}
      >
        {icon}
        {label}
      </button>
    );
  };

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI"
        title="AI viết thư xin việc"
        description="Tạo cover letter cá nhân hóa từ CV và tin tuyển dụng. Lưu vào tài khoản, xuất PDF/DOCX và quản lý tất cả thư đã tạo."
        icon={Mail}
      />

      {!statusQuery.isLoading && !configured && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Tính năng AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể chọn
            mẫu hoặc tự viết thư giới thiệu khi ứng tuyển.
          </span>
        </div>
      )}

      {/* ---------- Tabs ---------- */}
      <div className="flex gap-1">
        {tabButton(
          "create",
          "Tạo thư mới",
          <PencilLine className="h-4 w-4" />,
        )}
        {tabButton(
          "my-letters",
          "Thư xin việc của tôi",
          <FileText className="h-4 w-4" />,
        )}
      </div>

      {/* ============ TAB: TẠO THƯ MỚI ============ */}
      {activeTab === "create" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
          {/* ---------- Left: AI generation ---------- */}
          <div id="ai-viet-thu" className="cl-card scroll-mt-24 space-y-5 p-5 sm:p-6">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                  1
                </span>
                <p className="text-sm font-bold text-ink">Nguồn CV</p>
              </div>

              {/* Option A: Upload file */}
              <div className="space-y-3">
                <CvUploadBox
                  onExtracted={setUploaded}
                  disabled={generateMutation.isPending}
                />
                <p className="text-[11px] text-muted">
                  Tải file PDF/DOCX/TXT để AI trích xuất nội dung CV.
                </p>
              </div>

              <div className="flex items-center gap-3 my-3">
                <span className="h-px flex-1 bg-line" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                  hoặc
                </span>
                <span className="h-px flex-1 bg-line" />
              </div>

              {/* Option B: Choose saved CV */}
              <div className="space-y-3">
                <div>
                  {cvsQuery.data && cvsQuery.data.length > 0 ? (
                    <>
                      <select
                        id="cl-cv"
                        value={selectedCv}
                        onChange={(event) => setSelectedCv(event.target.value)}
                        disabled={Boolean(uploaded)}
                        className="cl-input disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
                      >
                        <option value="">— Chọn CV đã lưu —</option>
                        {cvsQuery.data.map((cv) => (
                          <option key={cv.id} value={cv.id}>
                            {cv.name}
                            {cv.targetPosition ? ` — ${cv.targetPosition}` : ""}
                          </option>
                        ))}
                      </select>
                      {uploaded && (
                        <p className="mt-1.5 text-[11px] text-muted">
                          Đang dùng file vừa tải lên. Xóa file để chọn CV đã lưu.
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="rounded-lg border border-dashed border-line bg-canvas p-4 text-center">
                      <p className="text-xs text-muted">
                        Bạn chưa có CV nào trên FindWork. Hãy tải file ở trên.
                      </p>
                      <Link
                        href="/cv/create"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        Hoặc tạo CV ngay <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Option C: Manual CV text */}
                <div className="mt-3 pt-3 border-t border-line">
                  <label htmlFor="cl-manual-cv" className="cl-label">
                    Nhập nội dung CV (không bắt buộc)
                  </label>
                  <textarea
                    id="cl-manual-cv"
                    rows={4}
                    value={manualCvText}
                    onChange={(e) => setManualCvText(e.target.value)}
                    placeholder="Dán tóm tắt kinh nghiệm, kỹ năng, học vấn của bạn..."
                    className="cl-input resize-y"
                  />
                  <p className="mt-1 text-[11px] text-muted">
                    Nếu không có CV, bạn có thể nhập tóm tắt hồ sơ để AI viết thư.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                  2
                </span>
                <p className="text-sm font-bold text-ink">Thông tin ứng tuyển</p>
              </div>
              <div className="space-y-3">
                <div>
                  <label htmlFor="cl-job" className="cl-label">
                    Tin tuyển dụng (không bắt buộc)
                  </label>
                  <JobPicker
                    id="cl-job"
                    value={jobId}
                    onChange={setJobId}
                    jobs={jobs}
                    placeholder="Chọn tin tuyển dụng (không bắt buộc)"
                    emptyOptionLabel="Không chọn — tự nhập thông tin bên dưới"
                  />
                  <p className="mt-1.5 text-[11px] text-muted">
                    Chọn tin để thư bám sát vị trí, hoặc để trống và tự nhập bên
                    dưới.
                  </p>
                </div>

                {!jobId && (
                  <>
                    <div>
                      <label htmlFor="cl-position" className="cl-label">
                        Vị trí ứng tuyển
                      </label>
                      <input
                        id="cl-position"
                        value={targetPosition}
                        onChange={(event) =>
                          setTargetPosition(event.target.value)
                        }
                        placeholder="Ví dụ: Frontend Developer"
                        maxLength={200}
                        className="cl-input"
                      />
                    </div>

                    <div>
                      <label htmlFor="cl-company" className="cl-label">
                        Tên công ty
                      </label>
                      <input
                        id="cl-company"
                        value={companyName}
                        onChange={(event) => setCompanyName(event.target.value)}
                        placeholder="Công ty ABC"
                        maxLength={200}
                        className="cl-input"
                      />
                    </div>

                    <div>
                      <label htmlFor="cl-job-url" className="cl-label">
                        Hoặc dán link tin tuyển dụng
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                          <input
                            id="cl-job-url"
                            type="url"
                            value={jobUrl}
                            onChange={(event) => setJobUrl(event.target.value)}
                            placeholder="https://topcv.vn/tin-tuyen-dung/..."
                            maxLength={1000}
                            className="cl-input pl-9"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => scrapeMutation.mutate()}
                          disabled={!jobUrl.trim() || scrapeMutation.isPending}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-strong transition hover:bg-sky disabled:opacity-60"
                        >
                          {scrapeMutation.isPending ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" />
                          )}
                          Đọc nội dung
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] text-muted">
                        Hệ thống đọc nội dung sạch từ link và điền vào ô mô tả
                        công việc bên dưới.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="cl-jd" className="cl-label">
                        Mô tả công việc
                      </label>
                      <textarea
                        id="cl-jd"
                        rows={5}
                        value={jobDescription}
                        onChange={(event) =>
                          setJobDescription(event.target.value)
                        }
                        placeholder="Dán mô tả công việc để thư sát với yêu cầu hơn..."
                        className="cl-input resize-y"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => generateMutation.mutate()}
              disabled={
                !hasAnySource ||
                generateMutation.isPending ||
                !configured
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong disabled:opacity-60"
            >
              {generateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Tạo thư xin việc
            </button>

            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
              <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              File CV chỉ được đọc nội dung để phân tích và không lưu lại trên máy
              chủ.
            </p>
          </div>

          {/* ---------- Right: Editor / Preview ---------- */}
          <div ref={editorRef} id="cl-editor" className="cl-card scroll-mt-24 p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-ink">Nội dung thư</p>
                {selectedTemplate && (
                  <span className="rounded-full bg-sky px-2 py-0.5 text-[10px] font-semibold text-brand-strong">
                    {selectedTemplate.name}
                  </span>
                )}
                {editingId && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Đã lưu
                  </span>
                )}
              </div>
              {hasContent && (
                <div className="flex rounded-lg border border-line bg-canvas p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("edit")}
                    aria-pressed={viewMode === "edit"}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                      viewMode === "edit"
                        ? "bg-white text-brand shadow-sm"
                        : "text-muted hover:text-ink-soft",
                    )}
                  >
                    <PencilLine className="h-3 w-3" />
                    Soạn thảo
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("preview")}
                    aria-pressed={viewMode === "preview"}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                      viewMode === "preview"
                        ? "bg-white text-brand shadow-sm"
                        : "text-muted hover:text-ink-soft",
                    )}
                  >
                    <Eye className="h-3 w-3" />
                    Xem trước
                  </button>
                </div>
              )}
            </div>

            {hasContent && (
              <div className="mb-4 rounded-xl border border-line bg-canvas p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {isSaving ? "Đang lưu..." : "Lưu thư"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Đã sao chép" : "Sao chép"}
                  </button>
                  <span className="mx-0.5 h-5 w-px bg-line" aria-hidden />
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Xuất PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportDocx}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    DOCX
                  </button>
                  {configured && hasAnySource && (
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      disabled={generateMutation.isPending}
                      title="Tạo lại nội dung bằng AI từ CV và thông tin ứng tuyển"
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-50"
                    >
                      {generateMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span className="hidden sm:inline">Tạo lại bằng AI</span>
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                    Ngôn ngữ
                    <select
                      value={templateOptions.language}
                      onChange={(event) =>
                        setTemplateOptions((prev) => ({
                          ...prev,
                          language: event.target.value as "vi" | "en",
                        }))
                      }
                      className="rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold text-ink-soft focus:border-brand focus:outline-none"
                    >
                      {COVER_LETTER_LANGUAGES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                    Văn phong
                    <select
                      value={templateOptions.style ?? "PROFESSIONAL"}
                      onChange={(event) =>
                        setTemplateOptions((prev) => ({
                          ...prev,
                          style: event.target.value as CoverLetterStyle,
                        }))
                      }
                      className="rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold text-ink-soft focus:border-brand focus:outline-none"
                    >
                      {COVER_LETTER_STYLES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                    Độ dài
                    <select
                      value={templateOptions.length ?? "STANDARD"}
                      onChange={(event) =>
                        setTemplateOptions((prev) => ({
                          ...prev,
                          length: event.target.value as CoverLetterLength,
                        }))
                      }
                      className="rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold text-ink-soft focus:border-brand focus:outline-none"
                    >
                      {COVER_LETTER_LENGTHS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* Editor / Preview content */}
            {viewMode === "preview" && hasContent ? (
              <div className="space-y-3">
                {selectedTemplate ? (
                  <div className="rounded-xl border border-line bg-canvas p-3 sm:p-4" ref={previewRef}>
                    <CoverLetterPreview
                      template={selectedTemplate}
                      data={previewData}
                      body={previewBody}
                      options={templateOptions}
                      frameClassName="cl-letter-panel"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-8">
                    <div className="mx-auto max-w-[720px] whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
                      {previewBody}
                    </div>
                  </div>
                )}
                <p className="text-[11px] leading-relaxed text-muted">
                  {selectedTemplate
                    ? "Bản xem trước đúng tỉ lệ A4. Bấm “Soạn thảo” để chỉnh sửa nội dung."
                    : "Chưa áp dụng mẫu thiết kế. Chọn một mẫu bên dưới để xem bản dựng đúng tỉ lệ A4."}
                </p>
              </div>
            ) : hasContent ? (
              <textarea
                ref={contentRef}
                rows={18}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="cl-input min-h-[400px] resize-y leading-relaxed"
              />
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-line bg-canvas p-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-brand shadow-sm ring-1 ring-line">
                  <Mail className="h-8 w-8" />
                </span>
                <p className="mt-4 text-base font-bold text-ink">
                  Thư xin việc sẽ hiển thị ở đây
                </p>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                  Chọn nguồn CV, điền thông tin ứng tuyển rồi bấm Tạo thư xin việc,
                  hoặc chọn một trong 10 mẫu cover letter bên dưới để áp dụng.
                </p>
              </div>
            )}

            {content && viewMode !== "preview" && (
              <p className="mt-2 text-[11px] text-muted">
                Nội dung do AI tạo chỉ mang tính tham khảo. Hãy kiểm tra lại thông
                tin trước khi gửi nhà tuyển dụng.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ============ TAB: THƯ ĐÃ LƯU ============ */}
      {activeTab === "my-letters" && (
        <div className="cl-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Thư đã lưu trong tài khoản</h2>
            <button
              type="button"
              onClick={() => {
                queryClient.invalidateQueries({
                  queryKey: ["cover-letters", "list"],
                });
                toast.success("Đã làm mới danh sách thư.");
              }}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-brand hover:underline"
            >
              <RefreshCw className="h-3 w-3" />
              Làm mới
            </button>
          </div>

          {savedLetters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-canvas p-8 text-center">
              <p className="text-sm text-muted">
                Chưa có thư xin việc nào được lưu. Tạo thư rồi bấm “Lưu thư” để
                quản lý ở đây.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line rounded-lg border border-line bg-white">
              {savedLetters.map((letter) => (
                <div
                  key={letter.id}
                  className="flex items-center justify-between gap-3 p-3 hover:bg-sky/5 transition"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink truncate">
                      {letter.title}
                    </p>
                    <p className="text-[10.5px] text-muted truncate">
                      {letter.position} • {letter.companyName} •{" "}
                      {new Date(letter.updatedAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      letter.status === "FINAL"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-sky-100 text-sky-700"
                    }`}>
                      {letter.status === "FINAL" ? "Hoàn tất" : "Bản nháp"}
                    </span>
                    <button
                      type="button"
                      onClick={() => loadLetter(letter)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold text-brand hover:bg-sky/50"
                    >
                      <Eye className="h-3 w-3" /> Mở
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateMutation.mutate(letter.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold text-ink-soft hover:text-brand"
                    >
                      <Copy className="h-3 w-3" /> Bản sao
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(letter.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      <FileText className="h-3 w-3" /> Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <CoverLetterSamples
        previewData={previewData}
        onUseTemplate={handleUseTemplate}
        onRequestAi={handleRequestAi}
      />
    </div>
  );
}

export default function CoverLetterPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CoverLetterContent />
    </RoleGuard>
  );
}
