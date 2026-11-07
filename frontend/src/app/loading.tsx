import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted">
      <Loader2 className="h-8 w-8 animate-spin text-brand" />
      <p className="text-xs font-medium">Đang tải trang...</p>
    </div>
  );
}
