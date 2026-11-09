/**
 * API gọi quản lý thư xin việc (cover letter).
 * Base path: /api/candidate/cover-letters
 */

import api from "@/lib/axios";
import type {
  CoverLetterCreateRequest,
  CoverLetterPageResponse,
  CoverLetterResponse,
  CoverLetterUpdateRequest,
} from "@/types/cover-letter";

export const coverLetterApi = {
  /** Tạo mới thư xin việc. */
  create(request: CoverLetterCreateRequest) {
    return api.post<CoverLetterResponse>("/api/candidate/cover-letters", request);
  },

  /** Lấy danh sách thư của người dùng hiện có phân trang. */
  list(params?: {
    page?: number;
    size?: number;
    keyword?: string;
  }) {
    return api.get<CoverLetterPageResponse>("/api/candidate/cover-letters", {
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 10,
        keyword: params?.keyword ?? "",
      },
    });
  },

  /** Lấy chi tiết một thư theo id. */
  get(id: string) {
    return api.get<CoverLetterResponse>(`/api/candidate/cover-letters/${id}`);
  },

  /** Cập nhật nội dung thư. */
  update(id: string, request: CoverLetterUpdateRequest) {
    return api.put<CoverLetterResponse>(
      `/api/candidate/cover-letters/${id}`,
      request,
    );
  },

  /** Xóa một thư. */
  delete(id: string) {
    return api.delete<void>(`/api/candidate/cover-letters/${id}`);
  },

  /** Tạo bản sao của một thư. */
  duplicate(id: string) {
    return api.post<CoverLetterResponse>(
      `/api/candidate/cover-letters/${id}/duplicate`,
    );
  },
};
