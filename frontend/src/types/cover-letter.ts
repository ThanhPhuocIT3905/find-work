/**
 * Kiểu dữ liệu cho quản lý thư xin việc (cover letter).
 */

export type CoverLetterStatus = "DRAFT" | "FINAL";
export type CoverLetterLength = "SHORT" | "STANDARD" | "DETAILED";
export type CoverLetterStyle = "PROFESSIONAL" | "FORMAL" | "CONCISE" | "FRIENDLY";
export type CoverLetterLanguage = "vi" | "en";

export interface CoverLetterResponse {
  id: string;
  userId: string;
  jobId: string | null;
  title: string;
  position: string;
  companyName: string;
  content: string;
  language: CoverLetterLanguage;
  style: CoverLetterStyle;
  length: CoverLetterLength;
  version: number;
  status: CoverLetterStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CoverLetterCreateRequest {
  jobId: string | null;
  title: string;
  position: string;
  companyName: string;
  content: string;
  language?: CoverLetterLanguage;
  style?: CoverLetterStyle;
  length?: CoverLetterLength;
  status?: CoverLetterStatus;
}

export interface CoverLetterUpdateRequest {
  jobId: string | null;
  title: string;
  position: string;
  companyName: string;
  content: string;
  language?: CoverLetterLanguage;
  style?: CoverLetterStyle;
  length?: CoverLetterLength;
  status?: CoverLetterStatus;
}

export interface CoverLetterPageResponse {
  content: CoverLetterResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const COVER_LETTER_STYLES: { value: CoverLetterStyle; label: string }[] = [
  { value: "PROFESSIONAL", label: "Chuyên nghiệp" },
  { value: "FORMAL", label: "Trang trọng" },
  { value: "CONCISE", label: "Ngắn gọn" },
  { value: "FRIENDLY", label: "Thân thiện" },
];

export const COVER_LETTER_LENGTHS: { value: CoverLetterLength; label: string }[] = [
  { value: "SHORT", label: "Ngắn" },
  { value: "STANDARD", label: "Tiêu chuẩn" },
  { value: "DETAILED", label: "Chi tiết" },
];

export const COVER_LETTER_LANGUAGES: { value: CoverLetterLanguage; label: string }[] = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
];

export const COVER_LETTER_STATUSES: { value: CoverLetterStatus; label: string }[] = [
  { value: "DRAFT", label: "Bản nháp" },
  { value: "FINAL", label: "Hoàn tất" },
];
