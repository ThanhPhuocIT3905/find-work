"use client";

import { useMemo } from "react";
import { CvPreview } from "@/components/cv/CvPreview";
import { sampleDraft, type CvTemplateMeta } from "@/lib/cv-templates";
import { cn } from "@/lib/utils";

interface CvTemplatePreviewProps {
  template: CvTemplateMeta;
  className?: string;
}

/** Thumbnail mẫu CV: render chính CvPreview với nội dung mẫu rồi thu nhỏ lại. */
export function CvTemplatePreview({
  template,
  className,
}: CvTemplatePreviewProps) {
  const draft = useMemo(() => sampleDraft(template), [template]);

  return (
    <div
      className={cn(
        "pointer-events-none relative overflow-hidden bg-white",
        className,
      )}
      style={{ aspectRatio: "210 / 297" }}
      aria-hidden
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: "200%", transform: "scale(0.5)" }}
      >
        <CvPreview draft={draft} frame={false} />
      </div>
    </div>
  );
}
