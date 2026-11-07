"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="text-lg font-bold text-ink">
        Đã xảy ra lỗi ngoài mong muốn
      </h1>
      <p className="mt-1 max-w-md text-sm text-muted">
        Rất tiếc vì sự bất tiện này. Bạn có thể thử tải lại trang hoặc quay về
        trang chủ để tiếp tục.
      </p>
      {error.digest && (
        <p className="mt-2 rounded-lg bg-sky px-2 py-1 font-mono text-[11px] text-muted">
          Mã lỗi: {error.digest}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          <RefreshCw className="h-4 w-4" />
          Thử lại
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-sky"
        >
          <Home className="h-4 w-4" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
