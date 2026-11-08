"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PageHero } from "@/components/layout/PageHero";
import type { TalentSearchResult } from "@/types/ai-tools";
import { toast } from "sonner";
import {
  Loader2,
  MapPin,
  Search,
  Sparkles,
  UserSearch,
} from "lucide-react";

const SUGGESTIONS = [
  "Tìm ứng viên có kinh nghiệm Java, Spring Boot và từng làm việc nhóm",
  "Ứng viên marketing có kinh nghiệm chạy quảng cáo Facebook, Google Ads",
  "Kế toán có kinh nghiệm 2 năm, thành thạo Excel và phần mềm kế toán",
  "Ứng viên thiết kế biết Figma, có portfolio sản phẩm thực tế",
];

function TalentSearchContent() {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<TalentSearchResult | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<TalentSearchResult>(
        "/recruiter/tools/talent-search",
        { query: query.trim(), language },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      if (data.candidates.length === 0) {
        toast.info("Chưa tìm thấy ứng viên phù hợp trong kho hồ sơ.");
      } else {
        toast.success(`Tìm thấy ${data.candidates.length} ứng viên phù hợp.`);
      }
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể tìm ứng viên lúc này."),
      );
    },
  });

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ AI cho nhà tuyển dụng"
        title="AI Talent Search"
        description="Tìm ứng viên bằng câu lệnh tự nhiên trong kho hồ sơ đã ứng tuyển vào tin của công ty bạn. Điểm khớp được tính từ kỹ năng và từ khóa, AI chỉ chuyển câu lệnh thành tiêu chí."
        icon={UserSearch}
      />

      <div className="cl-card space-y-4 p-5 sm:p-6">
        <div>
          <label htmlFor="ts-query" className="cl-label">
            Bạn cần tìm ứng viên như thế nào?{" "}
            <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="ts-query"
            rows={3}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ví dụ: Tìm ứng viên có kinh nghiệm ReactJS, TypeScript, từng làm dự án fintech..."
            maxLength={1000}
            className="cl-input resize-y"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full sm:w-44">
            <label htmlFor="ts-language" className="cl-label">
              Ngôn ngữ
            </label>
            <select
              id="ts-language"
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value === "en" ? "en" : "vi")
              }
              className="cl-input"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={!query.trim() || mutation.isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Tìm ứng viên
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-muted">
          Kho tìm kiếm chỉ gồm ứng viên đã ứng tuyển vào tin của bạn. Không dùng
          tiêu chí nhạy cảm như tuổi, giới tính, dân tộc hay tôn giáo.
        </p>
      </div>

      {!result && (
        <div className="cl-card flex min-h-[240px] flex-col items-center justify-center p-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-brand">
            <Search className="h-8 w-8" />
          </span>
          <p className="mt-4 text-base font-bold text-ink">
            Kết quả tìm kiếm sẽ hiển thị ở đây
          </p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
            Mô tả vị trí, kỹ năng và kinh nghiệm bạn cần. AI sẽ chuyển thành tiêu
            chí có cấu trúc rồi xếp hạng ứng viên.
          </p>
        </div>
      )}

      {result && (
        <>
          <div className="cl-card p-5 sm:p-6">
            <p className="text-sm font-bold text-ink">
              Tiêu chí tìm kiếm đã hiểu
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.criteria.skills.map((skill) => (
                <span
                  key={`skill-${skill}`}
                  className="rounded-full border border-brand/20 bg-sky px-2.5 py-1 text-[11px] font-semibold text-brand"
                >
                  {skill}
                </span>
              ))}
              {result.criteria.keywords.map((keyword) => (
                <span
                  key={`keyword-${keyword}`}
                  className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft"
                >
                  {keyword}
                </span>
              ))}
              {result.criteria.location && (
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft">
                  <MapPin className="h-3 w-3" />
                  {result.criteria.location}
                </span>
              )}
            </div>
            {result.summary && (
              <p className="mt-3 rounded-xl bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                {result.summary}
              </p>
            )}
          </div>

          {result.candidates.length === 0 ? (
            <div className="cl-card p-8 text-center text-sm text-muted">
              Chưa tìm thấy ứng viên phù hợp. Hãy thử mô tả rộng hơn hoặc dùng
              ít kỹ năng hơn.
            </div>
          ) : (
            <div className="space-y-3">
              {result.candidates.map((candidate, index) => (
                <div key={candidate.candidateId} className="cl-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-base font-bold text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky text-[11px] font-bold text-brand">
                          {index + 1}
                        </span>
                        {candidate.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                        {candidate.title && <span>{candidate.title}</span>}
                        {candidate.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {candidate.location}
                          </span>
                        )}
                        {typeof candidate.experienceYears === "number" && (
                          <span>{candidate.experienceYears} năm kinh nghiệm</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-brand">
                        {candidate.score}
                        <span className="text-xs font-semibold text-muted">
                          /100
                        </span>
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                        Điểm khớp
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${candidate.score}%` }}
                    />
                  </div>

                  {candidate.reason && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {candidate.reason}
                    </p>
                  )}

                  {candidate.matchedSkills.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-xs font-bold text-emerald-700">
                        Kỹ năng khớp
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {candidate.skills.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-xs font-bold text-ink-soft">
                        Toàn bộ kỹ năng trong hồ sơ
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.slice(0, 16).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] text-ink-soft"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="text-center text-xs text-muted">
            Muốn đánh giá sâu hơn theo từng tin?{" "}
            <Link
              href="/recruiter/tools/candidate-screening"
              className="font-semibold text-brand hover:underline"
            >
              Sàng lọc hồ sơ ứng tuyển
            </Link>
          </p>
        </>
      )}
    </div>
  );
}

export default function TalentSearchPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <TalentSearchContent />
    </RoleGuard>
  );
}
