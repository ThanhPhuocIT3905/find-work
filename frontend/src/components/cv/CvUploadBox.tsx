"use client";

import { useRef, useState } from "react";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CvExtractResult } from "@/types/cv";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  AlertCircle,
  ChevronDown,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";

const ACCEPT = ".pdf,.docx,.txt,.md";
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ["pdf", "docx", "txt", "md"];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface CvUploadBoxProps {
  onExtracted: (result: CvExtractResult | null) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Khung tải file CV: kéo thả hoặc chọn file, sau đó gọi API trích xuất nội dung.
 * Nội dung trích xuất được đưa lên các công cụ AI thay vì bắt người dùng chọn CV có sẵn.
 */
export function CvUploadBox({
  onExtracted,
  disabled,
  className,
}: CvUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<CvExtractResult | null>(null);
  const [error, setError] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleFile = async (picked: File | null | undefined) => {
    if (!picked || extracting) return;
    const ext = picked.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED.includes(ext)) {
      const message = "Chỉ hỗ trợ file PDF, DOCX, TXT hoặc MD.";
      setError(message);
      toast.error(message);
      return;
    }
    if (picked.size > MAX_SIZE) {
      const message = "File vượt quá 10MB. Vui lòng chọn file nhỏ hơn.";
      setError(message);
      toast.error(message);
      return;
    }

    setFile(picked);
    setResult(null);
    setError("");
    setShowPreview(false);
    onExtracted(null);
    setExtracting(true);

    try {
      const form = new FormData();
      form.append("file", picked);
      const res = await api.post<CvExtractResult>("/cv/ai/extract", form);
      setResult(res.data);
      onExtracted(res.data);
      toast.success(
        `Đã đọc ${res.data.charCount.toLocaleString("vi-VN")} ký tự từ CV.`,
      );
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "Không đọc được file CV. Vui lòng thử file PDF/DOCX khác.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setExtracting(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    setShowPreview(false);
    onExtracted(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const openPicker = () => {
    if (!disabled && !extracting) {
      inputRef.current?.click();
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {!file ? (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled) void handleFile(event.dataTransfer.files?.[0]);
          }}
          disabled={disabled}
          className={cn(
            "group flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition",
            dragging
              ? "border-brand bg-sky"
              : "border-line bg-canvas hover:border-brand/50 hover:bg-sky/60",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand shadow-sm ring-1 ring-line transition group-hover:scale-105">
            <UploadCloud className="h-5 w-5" />
          </span>
          <span className="mt-3 text-sm font-semibold text-ink">
            Tải CV lên để phân tích
          </span>
          <span className="mt-1 text-xs text-muted">
            Kéo thả file vào đây hoặc{" "}
            <span className="font-semibold text-brand">bấm để chọn</span>
          </span>
          <span className="mt-2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-ink-soft ring-1 ring-line">
            PDF · DOCX · TXT · tối đa 10MB
          </span>
        </button>
      ) : (
        <div className="rounded-xl border border-line bg-white p-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
              {extracting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <FileText className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {file.name}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                {formatSize(file.size)}
                {extracting && " · Đang đọc nội dung..."}
                {result &&
                  ` · ${result.charCount.toLocaleString("vi-VN")} ký tự đã trích xuất`}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={openPicker}
                disabled={extracting || disabled}
                aria-label="Chọn file khác"
                title="Chọn file khác"
                className="rounded-lg p-1.5 text-muted transition hover:bg-sky hover:text-brand disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={reset}
                disabled={extracting}
                aria-label="Xóa file"
                title="Xóa file"
                className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {result && (
            <>
              <button
                type="button"
                onClick={() => setShowPreview((value) => !value)}
                className="mt-3 flex w-full items-center justify-between rounded-lg bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft transition hover:bg-sky"
              >
                <span>Xem nội dung đã trích xuất</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    showPreview && "rotate-180",
                  )}
                />
              </button>
              {showPreview && (
                <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-white p-3 font-sans text-[11px] leading-relaxed text-ink-soft">
                  {result.text}
                </pre>
              )}
            </>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
