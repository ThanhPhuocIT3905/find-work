import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  description:
    "Trang bạn tìm có thể đã bị xóa hoặc đổi đường dẫn. Khám phá việc làm mới nhất trên FindWork.",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-sky text-brand">
        <Compass className="h-8 w-8" />
      </div>
      <p className="text-5xl font-extrabold tracking-tight text-ink">404</p>
      <h1 className="mt-2 text-lg font-bold text-ink">Không tìm thấy trang</h1>
      <p className="mt-1 max-w-md text-sm text-muted">
        Trang bạn tìm có thể đã bị xóa, đổi đường dẫn hoặc không tồn tại. Hãy
        thử tìm việc làm phù hợp thay vì quay lại sau.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          <Home className="h-4 w-4" />
          Về trang chủ
        </Link>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-sky"
        >
          <Search className="h-4 w-4" />
          Tìm việc làm
        </Link>
      </div>
    </div>
  );
}
