package com.jobportal.backend.dto.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

/**
 * Dữ liệu trao đổi cho các tính năng đọc nội dung web bằng WaterCrawl:
 * dán link JD, tự động điền hồ sơ công ty và nhập tin tuyển dụng từ URL.
 */
public final class WebScrapeDtos {

    private WebScrapeDtos() {
    }

    /** Yêu cầu đọc một đường dẫn. */
    public record ScrapeRequest(
            @NotBlank(message = "Vui lòng nhập đường dẫn")
            @Size(max = 1000, message = "Đường dẫn tối đa 1000 ký tự")
            String url
    ) {
    }

    /** Nội dung một trang đã được đọc sạch. */
    public record ScrapedContent(
            String url,
            String title,
            String content,
            int contentLength,
            boolean truncated
    ) {
    }

    /** Thông tin công ty do AI trích xuất từ website. */
    public record CompanyProfile(
            String name,
            String website,
            String location,
            String industry,
            String companySize,
            Integer foundedYear,
            String description,
            String culture,
            String benefits,
            String phone,
            String email,
            String logoUrl,
            String sourceUrl,
            String provider
    ) {
    }

    /** Bản nháp tin tuyển dụng do AI trích xuất từ một link JD. */
    public record JobDraft(
            String title,
            String companyName,
            String location,
            String workMode,
            String level,
            String experience,
            String education,
            Integer salaryMin,
            Integer salaryMax,
            Boolean negotiable,
            List<String> skills,
            String description,
            String requirements,
            String benefits,
            String category,
            String sourceUrl,
            String provider
    ) {
    }

    /** Yêu cầu lưu bản nháp tin tuyển dụng vào một công ty đã có. */
    public record JobImportRequest(
            @NotBlank(message = "Vui lòng nhập tiêu đề tin tuyển dụng")
            @Size(max = 200, message = "Tiêu đề tối đa 200 ký tự")
            String title,
            @NotBlank(message = "Vui lòng nhập mô tả công việc")
            String description,
            @Size(max = 1000) String sourceUrl,
            UUID companyId,
            String companyName,
            String location,
            String workMode,
            String level,
            String experience,
            String education,
            Integer salaryMin,
            Integer salaryMax,
            Boolean negotiable,
            List<String> skills,
            String requirements,
            String benefits,
            String category
    ) {
    }

    /** Kết quả sau khi lưu tin tuyển dụng nhập từ URL. */
    public record JobImportResult(
            UUID id,
            String title,
            String companyName,
            String sourceUrl
    ) {
    }

    /** Yêu cầu làm đẹp văn bản bằng AI (chỉ sửa khoảng cách/xuống dòng, không đổi nghĩa). */
    public record FormatTextRequest(
            @NotBlank(message = "Vui lòng nhập nội dung cần làm đẹp")
            String text,
            @Size(max = 50) String type
    ) {
    }

    /** Kết quả làm đẹp văn bản bằng AI. */
    public record FormatTextResponse(
            String formatted
    ) {
    }
}
