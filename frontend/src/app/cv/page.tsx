"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { downloadCvPdf, formatCvDateTime, toCvRequest, toDraft } from "@/lib/cv";
import { getCvTemplate } from "@/lib/cv-templates";
import type { AiStatus, Cv, CvSummary } from "@/types/cv";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSearch,
  FileText,
  LayoutTemplate,
  Loader2,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
} from "lucide-react";

/**
 * Tên tệp gọn từ URL lưu trữ. Tệp do hệ thống đặt tên bằng UUID thì hiển thị
 * nhãn thân thiện thay vì chuỗi mã khó hiểu.
 */
function fileNameFromUrl(url: string): string {
  try {
    const name = new URL(url).pathname.split("/").pop();
    if (!name) return "CV đính kèm hồ sơ";
    const decoded = decodeURIComponent(name);
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]+$/i.test(
      decoded,
    )
      ? "CV đính kèm hồ sơ (PDF)"
      : decoded;
  } catch {
    return "CV đính kèm hồ sơ";
  }
}

function CvListContent() {
  const queryClient = useQueryClient();
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [clearingResume, setClearingResume] = useState(false);

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  // Hồ sơ ứng viên có thể đính kèm sẵn một tệp CV PDF (tải ở trang Hồ sơ).
  // Tệp này không phải CV tạo bằng trình soạn nhưng vẫn phải hiển thị ở đây.
  const profileQuery = useQuery<{ resumeUrl?: string | null }>({
    queryKey: ["candidate-profile"],
    queryFn: async () => {
      const res = await api.get<{ resumeUrl?: string | null }>(
        "/candidate/profile",
      );
      return res.data;
    },
    retry: false,
  });

  const resumeUrl = profileQuery.data?.resumeUrl?.trim() ?? "";

  const statusQuery = useQuery<AiStatus>({
    queryKey: ["cv-ai-status"],
    queryFn: async () => {
      const res = await api.get<AiStatus>("/cv/ai/status");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/cv/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast.success("Đã xóa CV.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không thể xóa CV."));
    },
  });

  const handleDelete = (cv: CvSummary) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa CV "${cv.name}"? Thao tác này không thể hoàn tác.`,
      )
    ) {
      return;
    }
    deleteMutation.mutate(cv.id);
  };

  const handleExport = async (cv: CvSummary) => {
    setExportingId(cv.id);
    try {
      await downloadCvPdf(cv.id, cv.name);
      toast.success("Đã xuất PDF.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể xuất PDF. Vui lòng thử lại."),
      );
    } finally {
      setExportingId(null);
    }
  };

  const handleDuplicate = async (cv: CvSummary) => {
    setDuplicatingId(cv.id);
    try {
      const detail = await api.get<Cv>(`/cv/${cv.id}`);
      const draft = toDraft(detail.data);
      const clonePayload = toCvRequest({
        ...draft,
        name: `${draft.name} (Bản sao)`,
      });
      await api.post<Cv>("/cv", clonePayload);
      await queryClient.invalidateQueries({ queryKey: ["cvs"] });
      toast.success(`Đã nhân bản CV "${cv.name}".`);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể nhân bản CV. Vui lòng thử lại."),
      );
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleSyncToProfile = async (cv: CvSummary) => {
    setSyncingId(cv.id);
    try {
      await api.post(`/cv/${cv.id}/sync-profile`);
      await queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(
        `Đã đồng bộ CV "${cv.name}" lên Cloudflare R2 làm CV chính của Hồ sơ cá nhân!`,
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể đồng bộ CV sang hồ sơ. Vui lòng thử lại.",
        ),
      );
    } finally {
      setSyncingId(null);
    }
  };

  const handleClearProfileResume = async () => {
    if (
      !window.confirm(
        "Bạn có chắc muốn gỡ tệp PDF đính kèm khỏi Hồ sơ cá nhân?",
      )
    ) {
      return;
    }
    setClearingResume(true);
    try {
      await api.delete("/candidate/profile/resume");
      await queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success("Đã gỡ tệp CV đính kèm khỏi hồ sơ.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể gỡ CV đính kèm. Vui lòng thử lại."),
      );
    } finally {
      setClearingResume(false);
    }
  };

  return (
    <div className="cl-container space-y-6 py-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
            <FileText className="h-3.5 w-3.5" />
            Hồ sơ của bạn
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            CV của tôi
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
            Tạo và quản lý nhiều CV cho từng vị trí ứng tuyển. Xuất PDF hoặc
            dùng trực tiếp khi nộp hồ sơ.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/cv/templates"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            <LayoutTemplate className="h-4 w-4" />
            45 mẫu CV
          </Link>
          <Link
            href="/cv/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            <Plus className="h-4 w-4" />
            Tạo CV mới
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/tools/ats-check"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Kiểm tra chuẩn ATS</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Tải CV lên để phát hiện từ khóa thiếu và gợi ý cải thiện.
            </p>
          </div>
        </Link>
        <Link
          href="/tools/cv-matching"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
            <FileSearch className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">So khớp với việc làm</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Tải CV lên để xem mức độ phù hợp và kỹ năng còn thiếu.
            </p>
          </div>
        </Link>
        <Link
          href="/tools/cover-letter"
          className="cl-card cl-card-hover flex items-start gap-3 p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">AI viết thư xin việc</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Tạo cover letter dựa trên CV tải lên và tin tuyển dụng.
            </p>
          </div>
        </Link>
      </div>

      {!statusQuery.isLoading && !statusQuery.data?.configured && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <Wand2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Trợ lý AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể tạo và
            chỉnh sửa CV hoàn toàn thủ công, xuất PDF và ứng tuyển bình thường.
          </span>
        </div>
      )}

      {resumeUrl && (
        <section className="cl-card flex flex-col gap-3 border-green-200 bg-green-50/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-success">
              <UploadCloud className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-bold text-ink">
                  {fileNameFromUrl(resumeUrl)}
                </p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-success ring-1 ring-green-200">
                  CV đã tải lên
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-green-800">
                Tệp PDF đính kèm trong Hồ sơ cá nhân, được dùng trực tiếp khi
                nộp hồ sơ.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap shrink-0 items-center gap-2">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-success px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
            >
              Xem CV <ExternalLink className="h-3 w-3" />
            </a>
            <Link
              href="/candidate/profile"
              className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-50"
            >
              Đổi trong Hồ sơ
            </Link>
            <button
              type="button"
              onClick={() => void handleClearProfileResume()}
              disabled={clearingResume}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {clearingResume ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Xóa CV đính kèm
            </button>
          </div>
        </section>
      )}

      {cvsQuery.isLoading && <LoadingState message="Đang tải danh sách CV..." />}

      {cvsQuery.isError && (
        <ErrorState
          title="Không thể tải danh sách CV"
          message={getApiErrorMessage(
            cvsQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => cvsQuery.refetch()}
        />
      )}

      {!cvsQuery.isLoading &&
        !cvsQuery.isError &&
        cvsQuery.data?.length === 0 &&
        !resumeUrl && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
            <Sparkles className="h-8 w-8" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-ink">
            Bạn chưa có CV nào
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Bắt đầu với mẫu có sẵn, nhập thông tin của bạn và xuất PDF chỉ trong
            vài phút. AI là tùy chọn, không bắt buộc.
          </p>
          <Link
            href="/cv/create"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            <Plus className="h-4 w-4" />
            Tạo CV đầu tiên
          </Link>
        </div>
      )}

      {!cvsQuery.isLoading &&
        !cvsQuery.isError &&
        cvsQuery.data?.length === 0 &&
        resumeUrl && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-brand">
              <Sparkles className="h-7 w-7" />
            </span>
            <h2 className="mt-3 text-base font-bold text-ink">
              Chưa có CV nào tạo bằng trình soạn
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Tệp bạn tải lên dùng để nộp hồ sơ nên không sửa trực tiếp được. Tạo
              thêm một bản từ 45 mẫu để chỉnh sửa nội dung và xuất PDF.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/cv/templates"
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                <LayoutTemplate className="h-4 w-4" /> Chọn mẫu CV
              </Link>
              <Link
                href="/cv/create"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
              >
                <Plus className="h-4 w-4" /> Tạo CV mới
              </Link>
            </div>
          </div>
        )}

      {cvsQuery.data && cvsQuery.data.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cvsQuery.data.map((cv) => (
            <div key={cv.id} className="cl-card cl-card-hover flex flex-col">
              <div
                className="h-1.5 rounded-t-[12px]"
                style={{ backgroundColor: cv.accentColor || "#0866D9" }}
              />
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-ink">
                      {cv.name}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {cv.targetPosition || "Chưa chọn vị trí"}
                    </p>
                  </div>
                  <span className="max-w-[45%] shrink-0 truncate rounded-full bg-sky px-2.5 py-0.5 text-[10px] font-bold text-brand-strong">
                    {getCvTemplate(cv.templateCode).name}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3 text-[11px] text-muted">
                  <span>{cv.experienceCount} kinh nghiệm</span>
                  <span>•</span>
                  <span>{cv.skillCount} kỹ năng</span>
                </div>

                <p className="mt-2 text-[11px] text-muted">
                  Cập nhật {formatCvDateTime(cv.updatedAt)}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                  <Link
                    href={`/cv/${cv.id}/edit`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Chỉnh sửa
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleSyncToProfile(cv)}
                    disabled={syncingId === cv.id}
                    title="Đặt làm CV chính của Hồ sơ cá nhân (lưu lên Cloudflare R2)"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                  >
                    {syncingId === cv.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Đặt làm CV hồ sơ
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(cv)}
                    disabled={duplicatingId === cv.id}
                    title="Nhân bản CV"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
                    aria-label="Nhân bản CV"
                  >
                    {duplicatingId === cv.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(cv)}
                    disabled={exportingId === cv.id}
                    title="Xuất PDF"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
                    aria-label="Xuất PDF"
                  >
                    {exportingId === cv.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cv)}
                    disabled={deleteMutation.isPending}
                    className="inline-flex items-center justify-center rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
                    aria-label="Xóa CV"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-line bg-white p-5">
        <p className="text-sm font-bold text-ink">Mẹo tạo CV hiệu quả</p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink-soft">
          <li>
            • Tạo một CV riêng cho từng vị trí, tập trung vào kỹ năng và thành
            tích liên quan.
          </li>
          <li>
            • Dùng số liệu cụ thể trong mô tả kinh nghiệm, ví dụ “tăng 40% tốc
            độ tải trang”.
          </li>
          <li>
            • Chạy kiểm tra ATS trước khi nộp để bổ sung từ khóa còn thiếu.
          </li>
        </ul>
        <Link
          href="/tools"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          Xem tất cả công cụ <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

export default function CvPage() {
  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      <CvListContent />
    </RoleGuard>
  );
}
