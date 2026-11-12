package com.jobportal.backend.service;

import com.jobportal.backend.dto.ai.WebScrapeDtos;

/**
 * Dùng WaterCrawl + AI để biến nội dung một trang web thành dữ liệu có cấu trúc:
 * hồ sơ công ty hoặc bản nháp tin tuyển dụng.
 */
public interface WebEnrichmentService {

    /** Đọc website công ty và trích xuất thông tin hồ sơ doanh nghiệp. */
    WebScrapeDtos.CompanyProfile extractCompanyProfile(String url);

    /** Đọc link JD và trích xuất bản nháp tin tuyển dụng. */
    WebScrapeDtos.JobDraft extractJobDraft(String url);

    /** Làm đẹp văn bản bằng AI (chỉ sửa khoảng cách/xuống dòng, không đổi nghĩa). */
    String formatText(String text, String type);

    /** Lưu bản nháp tin tuyển dụng vào cơ sở dữ liệu. */
    WebScrapeDtos.JobImportResult saveJobDraft(WebScrapeDtos.JobImportRequest request);
}
