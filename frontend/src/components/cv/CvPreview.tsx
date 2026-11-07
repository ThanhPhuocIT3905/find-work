"use client";

import { useEffect, useRef } from "react";
import type { CvDraft } from "@/types/cv";
import { cvSectionOrder } from "@/lib/cv";
import { cn } from "@/lib/utils";

interface CvPreviewProps {
  draft: CvDraft;
  className?: string;
  onOverflowChange?: (overflow: boolean) => void;
}

const SECTION_TITLES: Record<string, string> = {
  summary: "Giới thiệu bản thân",
  experience: "Kinh nghiệm làm việc",
  education: "Học vấn",
  projects: "Dự án",
  skills: "Kỹ năng",
};

function dateRange(start: string, end: string, current?: boolean) {
  const right = current ? "Hiện tại" : end;
  if (!start && !right) return "";
  if (!start) return right;
  if (!right) return start;
  return `${start} - ${right}`;
}

export function CvPreview({
  draft,
  className,
  onOverflowChange,
}: CvPreviewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const accent = draft.accentColor || "#0866D9";
  const template = draft.templateCode || "modern";
  const info = draft.personalInfo;

  useEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    const check = () => {
      onOverflowChange?.(element.scrollHeight > element.clientHeight + 6);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [draft, onOverflowChange]);

  const coloredHeader = template === "modern" || template === "it";
  const headerStyle: React.CSSProperties = coloredHeader
    ? { backgroundColor: accent, color: "#ffffff" }
    : template === "professional"
      ? {
          backgroundColor: "#ffffff",
          color: "#111827",
          borderLeft: `6px solid ${accent}`,
          paddingLeft: "18px",
        }
      : template === "business"
        ? {
            backgroundColor: "#fff8f1",
            color: "#111827",
            borderBottom: `3px solid ${accent}`,
          }
        : template === "student"
          ? {
              backgroundColor: "#ffffff",
              color: "#111827",
              borderTop: `8px solid ${accent}`,
            }
          : {
              backgroundColor: "#ffffff",
              color: "#111827",
              borderBottom: "1px solid #e5e7eb",
            };

  const contacts = [
    info.phone,
    info.email,
    info.address,
    info.linkedin,
    info.website,
  ].filter(Boolean);

  const hasContent = (section: string) => {
    switch (section) {
      case "summary":
        return Boolean(info.summary.trim());
      case "experience":
        return draft.experiences.some(
          (item) => item.company || item.position || item.description,
        );
      case "education":
        return draft.educations.some(
          (item) => item.school || item.degree || item.major,
        );
      case "projects":
        return draft.projects.some((item) => item.name || item.description);
      case "skills":
        return draft.skills.some((item) => item.name.trim());
      default:
        return false;
    }
  };

  return (
    <div
      className={cn(
        "mx-auto w-full overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] shadow-[0_4px_18px_rgba(15,23,42,0.08)]",
        className,
      )}
      style={{ fontFamily: `"${draft.fontFamily || "Inter"}", Arial, sans-serif` }}
    >
      <div
        className="relative aspect-[210/297] w-full overflow-hidden text-ink"
        style={{ fontSize: "10px", lineHeight: 1.5 }}
      >
        <div ref={contentRef} className="h-full w-full overflow-hidden">
          <header
            className="px-6 py-5"
            style={headerStyle}
          >
            <div className="flex items-center gap-4">
              {info.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={info.avatarUrl}
                  alt={info.fullName || "Ảnh đại diện"}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-white/60 object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <h1
                  className="truncate text-[22px] font-extrabold leading-tight tracking-tight"
                  style={{ color: "inherit" }}
                >
                  {info.fullName.trim() || "Họ và tên của bạn"}
                </h1>
                <p className="mt-1 text-[11.5px] font-semibold opacity-95">
                  {info.desiredPosition.trim() ||
                    draft.targetPosition.trim() ||
                    "Vị trí ứng tuyển"}
                </p>
                {contacts.length > 0 && (
                  <p className="mt-2 text-[8.5px] leading-relaxed opacity-90">
                    {contacts.join("  •  ")}
                  </p>
                )}
              </div>
            </div>
          </header>

          <div className="px-6 pb-6 pt-4">
            {cvSectionOrder(template)
              .filter(hasContent)
              .map((section) => (
                <section key={section} className="mt-4 first:mt-0">
                  <h2
                    className="mb-2 border-b pb-1 text-[10.5px] font-extrabold uppercase tracking-wide"
                    style={{
                      color: accent,
                      borderColor: `${accent}33`,
                    }}
                  >
                    {SECTION_TITLES[section]}
                  </h2>

                  {section === "summary" && (
                    <p className="whitespace-pre-line text-[9.5px] text-slate-700">
                      {info.summary}
                    </p>
                  )}

                  {section === "experience" &&
                    draft.experiences
                      .filter(
                        (item) =>
                          item.company || item.position || item.description,
                      )
                      .map((item, index) => (
                        <div key={item.id ?? index} className="mb-2.5 last:mb-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold text-slate-900">
                                {item.position || "Chức danh"}
                              </p>
                              <p className="text-[9px] font-semibold text-slate-600">
                                {item.company || "Tên công ty"}
                              </p>
                            </div>
                            <span className="shrink-0 whitespace-nowrap text-[8.5px] text-slate-500">
                              {dateRange(
                                item.startDate,
                                item.endDate,
                                item.current,
                              )}
                            </span>
                          </div>
                          {item.description && (
                            <p className="mt-1 whitespace-pre-line text-[9px] text-slate-700">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}

                  {section === "education" &&
                    draft.educations
                      .filter(
                        (item) => item.school || item.degree || item.major,
                      )
                      .map((item, index) => (
                        <div key={item.id ?? index} className="mb-2.5 last:mb-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold text-slate-900">
                                {item.school || "Tên trường"}
                              </p>
                              <p className="text-[9px] text-slate-600">
                                {[item.degree, item.major]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            <span className="shrink-0 whitespace-nowrap text-[8.5px] text-slate-500">
                              {dateRange(item.startDate, item.endDate)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="mt-1 whitespace-pre-line text-[9px] text-slate-700">
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}

                  {section === "projects" &&
                    draft.projects
                      .filter((item) => item.name || item.description)
                      .map((item, index) => (
                        <div key={item.id ?? index} className="mb-2.5 last:mb-0">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[10px] font-bold text-slate-900">
                              {item.name || "Tên dự án"}
                              {item.role ? (
                                <span className="font-normal text-slate-600">
                                  {" "}
                                  — {item.role}
                                </span>
                              ) : null}
                            </p>
                            <span className="shrink-0 whitespace-nowrap text-[8.5px] text-slate-500">
                              {dateRange(item.startDate, item.endDate)}
                            </span>
                          </div>
                          {item.technologies && (
                            <p className="mt-0.5 text-[8.5px] text-slate-500">
                              Công nghệ: {item.technologies}
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-1 whitespace-pre-line text-[9px] text-slate-700">
                              {item.description}
                            </p>
                          )}
                          {item.link && (
                            <p className="mt-0.5 truncate text-[8.5px] text-slate-500">
                              {item.link}
                            </p>
                          )}
                        </div>
                      ))}

                  {section === "skills" && (
                    <div className="space-y-1.5">
                      {(["technical", "soft"] as const).map((category) => {
                        const skills = draft.skills.filter(
                          (item) =>
                            item.name.trim() && item.category === category,
                        );
                        if (skills.length === 0) return null;
                        return (
                          <div key={category}>
                            <p className="text-[8.5px] font-bold uppercase tracking-wide text-slate-500">
                              {category === "technical"
                                ? "Chuyên môn"
                                : "Kỹ năng mềm"}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {skills.map((skill, index) => (
                                <span
                                  key={skill.id ?? `${skill.name}-${index}`}
                                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[8.5px] text-slate-700"
                                >
                                  {skill.name}
                                  {skill.level ? ` · ${skill.level}` : ""}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}

            {!hasContent("summary") &&
              !hasContent("experience") &&
              !hasContent("education") &&
              !hasContent("projects") &&
              !hasContent("skills") && (
                <div className="mt-10 rounded border border-dashed border-slate-200 px-4 py-8 text-center text-[10px] text-slate-400">
                  Bắt đầu nhập thông tin ở cột bên trái để xem CV của bạn tại đây.
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
