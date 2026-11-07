import type { ReactNode } from "react";

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const BULLET_PATTERN = /^[-•*+▪◦●–—]\s+/;
const NUMBERED_PATTERN = /^\d+[.)]\s+/;

const HEADING_KEYWORDS =
  /(mô tả|yêu cầu|quyền lợi|nhiệm vụ|trách nhiệm|kỹ năng|giới thiệu|thông tin|địa điểm|thời gian làm việc|phúc lợi|job description|responsibilit|requirement|benefit|about|overview|salary|kpi|key performance|job details|candidate|what we offer|why join|work schedule|location)/i;

function normalizeLine(line: string) {
  return line.replace(/\u00a0/g, " ").trimEnd();
}

function isAllCapsHeading(line: string) {
  const text = line.trim();
  if (text.length < 3 || text.length > 90) return false;
  const letters = text.replace(/[^A-Za-zÀ-ỹ]/g, "");
  if (letters.length < 3) return false;
  return letters === letters.toUpperCase() && /[A-ZÀ-Ỹ]/.test(letters);
}

function isHeading(text: string, next: string) {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.endsWith(":")) return true;
  if (isAllCapsHeading(trimmed)) return true;
  if (BULLET_PATTERN.test(next) || NUMBERED_PATTERN.test(next)) return true;
  return trimmed.length <= 90 && HEADING_KEYWORDS.test(trimmed);
}

/**
 * Chuyển nội dung mô tả dạng plain-text (thường copy từ TopCV) thành các khối
 * dễ đọc: tiêu đề phụ, đoạn văn và danh sách gạch đầu dòng.
 */
function toBlocks(raw: string): Block[] {
  const lines = raw
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map(normalizeLine);

  const blocks: Block[] = [];
  let list: string[] = [];

  const flushList = () => {
    if (list.length > 0) {
      blocks.push({ type: "list", items: list });
      list = [];
    }
  };

  lines.forEach((line, index) => {
    const text = line.trim();

    if (!text) {
      flushList();
      return;
    }

    if (BULLET_PATTERN.test(text)) {
      list.push(text.replace(BULLET_PATTERN, "").trim());
      return;
    }

    if (NUMBERED_PATTERN.test(text)) {
      list.push(text.replace(NUMBERED_PATTERN, "").trim());
      return;
    }

    flushList();

    const next = lines[index + 1]?.trim() ?? "";
    if (isHeading(text, next)) {
      blocks.push({
        type: "heading",
        text: text.replace(/:\s*$/, ""),
      });
      return;
    }

    blocks.push({ type: "paragraph", text });
  });

  flushList();
  return blocks;
}

interface JobContentProps {
  text?: string | null;
  className?: string;
}

/**
 * Hiển thị nội dung mô tả / yêu cầu / quyền lợi với khoảng cách và cấu trúc rõ ràng.
 */
export function JobContent({ text, className = "" }: JobContentProps): ReactNode {
  if (!text || !text.trim()) {
    return (
      <p className="text-sm italic text-muted">Nội dung đang được cập nhật.</p>
    );
  }

  const blocks = toBlocks(text);

  return (
    <div className={`space-y-3 text-sm leading-7 text-ink-soft ${className}`}>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h3
              key={index}
              className="pt-1 text-[13px] font-bold uppercase tracking-wide text-ink"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-2">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand/60" />
                  <span className="min-w-0">{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
