import { emptyDraft } from "@/lib/cv";
import type { CvDraft } from "@/types/cv";

function normalizeLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function looksLikeContact(line: string): boolean {
  return /@|https?:\/\/|linkedin\.com|facebook\.com|www\./i.test(line);
}

/**
 * Điền nhanh thông tin liên hệ và phần giới thiệu từ văn bản CV đã trích xuất.
 * Việc đọc hiểu toàn bộ bố cục CV (kinh nghiệm, học vấn...) cần AI, nên hàm này
 * chỉ lấy những dữ liệu có thể nhận diện chắc chắn và để người dùng hoàn thiện.
 */
export function parseCvText(text: string): CvDraft {
  const draft = emptyDraft();
  const lines = normalizeLines(text);
  const joined = lines.join("\n");

  const email = joined.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? "";
  const phone =
    joined.match(/(?:\+84|0)(?:[\s.-]?\d){8,10}/)?.[0]?.trim() ?? "";
  const linkedin =
    joined.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,;|]+/i)?.[0] ??
    "";
  const website =
    joined
      .match(/(?:https?:\/\/|www\.)[^\s,;|]+/i)?.[0]
      ?.replace(/linkedin\.com.*/i, "") ?? "";

  const addressLine = lines.find((line) => /^(địa chỉ|address)\s*[:\-]/i.test(line));
  const address = addressLine
    ? addressLine.replace(/^(địa chỉ|address)\s*[:\-]\s*/i, "")
    : "";

  const nameLine = lines.find(
    (line) =>
      line.length >= 3 &&
      line.length <= 55 &&
      line.split(" ").length <= 6 &&
      !looksLikeContact(line) &&
      !/\d{4,}/.test(line) &&
      !/^(cv|resume|curriculum vitae)$/i.test(line),
  );

  const paragraphs = lines.filter(
    (line) => line.length >= 90 && !looksLikeContact(line),
  );
  const summary = paragraphs.slice(0, 2).join(" ");

  draft.personalInfo.fullName = nameLine ?? "";
  draft.personalInfo.email = email;
  draft.personalInfo.phone = phone;
  draft.personalInfo.address = address;
  draft.personalInfo.linkedin = linkedin.replace(/^https?:\/\//, "");
  draft.personalInfo.website = website.replace(/^https?:\/\//, "");
  draft.personalInfo.summary = summary;

  return draft;
}
