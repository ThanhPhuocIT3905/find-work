"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import {
  ArrowRight,
  Check,
  Eye,
  FileText,
  Palette,
  RotateCcw,
  Sparkles,
  TextCursor,
} from "lucide-react";
import {
  COVER_LETTER_TEMPLATES,
  DEFAULT_STYLE_OPTIONS,
  buildStandardCoverLetterBody,
  CoverLetterPreview,
  CoverLetterThumb,
  type CoverLetterPreviewData,
  type CoverLetterStyleOptions,
  type CoverLetterTemplate,
  type CoverLetterTemplateSelection,
} from "@/lib/cover-letter-templates";

const FONT_OPTIONS = [
  { label: "Inter — hiện đại", value: "Inter" },
  { label: "Lora — trang trọng", value: "Lora" },
  { label: "Nunito Sans — mềm mại", value: "Nunito Sans" },
  { label: "Times New Roman — cổ điển", value: "'Times New Roman', serif" },
];

const ACCENT_COLORS = [
  "#0866D9",
  "#1E3A8A",
  "#2563EB",
  "#0F766E",
  "#16A34A",
  "#F97316",
  "#DC2626",
  "#7E22CE",
  "#DB2777",
  "#0F172A",
];

function optionsFor(template: CoverLetterTemplate): CoverLetterStyleOptions {
  return {
    ...DEFAULT_STYLE_OPTIONS,
    accentColor: template.accent,
  };
}

interface TemplateCardProps {
  template: CoverLetterTemplate;
  previewData: CoverLetterPreviewData;
  onPreview: () => void;
  onUse: () => void;
}

function TemplateCard({
  template,
  previewData,
  onPreview,
  onUse,
}: TemplateCardProps) {
  const body = buildStandardCoverLetterBody("vi", previewData);
  const options = optionsFor(template);

  return (
    <article className="cl-card cl-card-hover group flex flex-col overflow-hidden">
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Xem trước mẫu ${template.name}`}
        className="relative block w-full bg-canvas p-2.5 text-left"
      >
        <div className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
          <CoverLetterThumb
            template={template}
            data={previewData}
            body={body}
            options={options}
          />
        </div>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-t-[12px] bg-ink/0 opacity-0 transition group-hover:bg-ink/25 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow">
            <Eye className="h-3.5 w-3.5 text-brand" />
            Xem trước
          </span>
        </span>
      </button>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">{template.name}</h3>
          <div className="flex items-center gap-1" aria-hidden="true">
            {template.colors.map((color) => (
              <span
                key={color}
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/5"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-sky px-2 py-0.5 text-[10px] font-medium text-brand-strong"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">
          {template.description}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-3">
          <button
            type="button"
            onClick={onPreview}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            <Eye className="h-3.5 w-3.5" />
            Xem trước
          </button>
          <button
            type="button"
            onClick={onUse}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-brand-strong"
          >
            <TextCursor className="h-3.5 w-3.5" />
            Dùng mẫu
          </button>
        </div>
      </div>
    </article>
  );
}

interface TemplateModalProps {
  open: boolean;
  onClose: () => void;
  template: CoverLetterTemplate | null;
  previewData: CoverLetterPreviewData;
  onUse: (selection: CoverLetterTemplateSelection) => void;
  onRequestAi?: () => void;
}

function TemplateModal({ template, ...rest }: TemplateModalProps) {
  if (!template) return null;
  return (
    <TemplateModalContent key={template.code} template={template} {...rest} />
  );
}

interface TemplateModalContentProps {
  open: boolean;
  onClose: () => void;
  template: CoverLetterTemplate;
  previewData: CoverLetterPreviewData;
  onUse: (selection: CoverLetterTemplateSelection) => void;
  onRequestAi?: () => void;
}

function TemplateModalContent({
  open,
  onClose,
  template,
  previewData,
  onUse,
  onRequestAi,
}: TemplateModalContentProps) {
  const [options, setOptions] = useState<CoverLetterStyleOptions>(() =>
    optionsFor(template),
  );

  const colorChoices = useMemo(
    () => Array.from(new Set([...template.colors, ...ACCENT_COLORS])),
    [template],
  );

  const body = buildStandardCoverLetterBody(options.language, previewData);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Mẫu cover letter ${template.name}`}
      description="Xem trước và tùy chỉnh ngôn ngữ, font, màu sắc, cỡ chữ, cách dòng trước khi áp dụng."
      size="2xl"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Bản xem trước đúng tỉ lệ A4 */}
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-canvas p-3 sm:p-4">
            <CoverLetterPreview
              template={template}
              data={previewData}
              body={body}
              options={options}
              frameClassName="cl-letter-modal"
            />
          </div>

          <div className="rounded-xl border border-line bg-white p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-ink">
                {template.name}
              </p>
              <span className="rounded-full bg-sky px-2 py-0.5 text-[10px] font-semibold text-brand-strong">
                {template.category}
              </span>
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              {template.description}
            </p>
          </div>
        </div>

        {/* Tùy chỉnh mẫu */}
        <div className="space-y-4 self-start">
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-brand" />
                <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Tùy chỉnh mẫu
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOptions(optionsFor(template))}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted transition hover:text-brand"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="cl-label" htmlFor="cl-template-language">
                  Ngôn ngữ
                </label>
                <select
                  id="cl-template-language"
                  value={options.language}
                  onChange={(event) =>
                    setOptions((prev) => ({
                      ...prev,
                      language: event.target.value as "vi" | "en",
                    }))
                  }
                  className="cl-input text-xs"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">Tiếng Anh</option>
                </select>
              </div>

              <div>
                <label className="cl-label" htmlFor="cl-template-font">
                  Font chữ
                </label>
                <select
                  id="cl-template-font"
                  value={options.fontFamily}
                  onChange={(event) =>
                    setOptions((prev) => ({
                      ...prev,
                      fontFamily: event.target.value,
                    }))
                  }
                  className="cl-input text-xs"
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font.value} value={font.value}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="cl-label">Màu sắc chủ đạo</span>
                <div className="flex flex-wrap gap-2">
                  {colorChoices.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setOptions((prev) => ({
                          ...prev,
                          accentColor: color,
                        }))
                      }
                      aria-label={`Màu ${color}`}
                      aria-pressed={options.accentColor === color}
                      className={`h-6 w-6 rounded-full border transition ${
                        options.accentColor === color
                          ? "ring-2 ring-brand ring-offset-2"
                          : "border-line hover:border-brand/40"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    className="cl-label mb-0"
                    htmlFor="cl-template-font-size"
                  >
                    Cỡ chữ
                  </label>
                  <span className="text-[11px] font-semibold text-ink-soft">
                    {options.fontSize}px
                  </span>
                </div>
                <input
                  id="cl-template-font-size"
                  type="range"
                  min={9}
                  max={15}
                  step={0.5}
                  value={options.fontSize}
                  onChange={(event) =>
                    setOptions((prev) => ({
                      ...prev,
                      fontSize: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full accent-[#0866D9]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    className="cl-label mb-0"
                    htmlFor="cl-template-line-height"
                  >
                    Cách dòng
                  </label>
                  <span className="text-[11px] font-semibold text-ink-soft">
                    {options.lineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  id="cl-template-line-height"
                  type="range"
                  min={1.3}
                  max={2}
                  step={0.05}
                  value={options.lineHeight}
                  onChange={(event) =>
                    setOptions((prev) => ({
                      ...prev,
                      lineHeight: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full accent-[#0866D9]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-brand/20 bg-brand-soft/40 p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              <p className="text-[11px] font-bold uppercase tracking-wide text-brand-strong">
                Mẹo viết thư
              </p>
            </div>
            <ul className="space-y-1 text-[11px] leading-relaxed text-ink-soft">
              <li>• Ghi rõ tên vị trí và công ty ứng tuyển.</li>
              <li>• Nêu 1-2 thành tích có số liệu cụ thể.</li>
              <li>• Giữ độ dài 150-250 từ, dễ đọc.</li>
              <li>• Kết thúc bằng lời cảm ơn và mong được phỏng vấn.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => {
              onUse({ template, options, body });
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            <TextCursor className="h-4 w-4" />
            Dùng mẫu này
          </button>

          {onRequestAi && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestAi();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/25 bg-white px-4 py-3 text-sm font-semibold text-brand-strong transition hover:border-brand/50 hover:bg-brand-soft"
            >
              <Sparkles className="h-4 w-4" />
              Nhờ AI viết thư riêng
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

interface CoverLetterSamplesProps {
  previewData: CoverLetterPreviewData;
  onUseTemplate: (selection: CoverLetterTemplateSelection) => void;
  onRequestAi?: () => void;
}

/**
 * 10 mẫu cover letter chuẩn độc quyền của hệ thống FindWork, kèm modal xem trước và
 * tùy chỉnh. Đặt tại anchor #mau-cover-letter để menu CV có thể cuộn tới.
 */
export function CoverLetterSamples({
  previewData,
  onUseTemplate,
  onRequestAi,
}: CoverLetterSamplesProps) {
  const [activeTemplate, setActiveTemplate] =
    useState<CoverLetterTemplate | null>(null);
  const [open, setOpen] = useState(false);

  const tags = useMemo(
    () => Array.from(new Set(COVER_LETTER_TEMPLATES.flatMap((t) => t.tags))),
    [],
  );

  const handlePreview = (template: CoverLetterTemplate) => {
    setActiveTemplate(template);
    setOpen(true);
  };

  const handleUse = (template: CoverLetterTemplate) => {
    onUseTemplate({
      template,
      options: optionsFor(template),
      body: buildStandardCoverLetterBody("vi", previewData),
    });
  };

  return (
    <section id="mau-cover-letter" className="scroll-mt-24 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <h2 className="cl-section-title">
            10 mẫu Cover Letter chuẩn FindWork
          </h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Thiết kế trực quan độc quyền của hệ thống FindWork. Nhấn vào mẫu để xem trước,
            tùy chỉnh ngôn ngữ/font/màu sắc/cỡ chữ rồi áp dụng vào trình soạn
            thảo.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/career-guide/cach-viet-cv-an-tuong"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            Hướng dẫn viết CV
            <ArrowRight className="h-3 w-3" />
          </Link>
          {onRequestAi && (
            <button
              type="button"
              onClick={onRequestAi}
              className="inline-flex items-center gap-1 rounded-lg border border-brand/20 bg-sky px-2.5 py-1 text-xs font-semibold text-brand-strong transition hover:border-brand/40 hover:bg-brand-soft"
            >
              <Sparkles className="h-3 w-3" />
              Nhờ AI viết thư
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-medium text-muted"
          >
            <FileText className="h-2.5 w-2.5 text-brand" />
            {tag}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {COVER_LETTER_TEMPLATES.map((template) => (
          <TemplateCard
            key={template.code}
            template={template}
            previewData={previewData}
            onPreview={() => handlePreview(template)}
            onUse={() => handleUse(template)}
          />
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-brand/15 bg-brand-soft/30 px-3 py-2.5 text-[11px] leading-relaxed text-ink-soft">
        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
        <span>
          Mẹo: sau khi chọn mẫu, hãy thay các phần trong ngoặc vuông như
          [Tên], [Tên Công Ty], [Địa chỉ] bằng thông tin thật của bạn và nhà
          tuyển dụng. Bạn cũng có thể nhờ AI viết lại thư ở khung phía trên để
          cá nhân hóa theo CV và tin tuyển dụng.
        </span>
      </div>

      <TemplateModal
        open={open}
        onClose={() => {
          setOpen(false);
          setActiveTemplate(null);
        }}
        template={activeTemplate}
        previewData={previewData}
        onUse={onUseTemplate}
        onRequestAi={onRequestAi}
      />
    </section>
  );
}

export default CoverLetterSamples;
