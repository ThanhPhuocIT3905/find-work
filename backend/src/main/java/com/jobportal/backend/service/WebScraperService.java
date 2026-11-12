package com.jobportal.backend.service;

/**
 * Đọc nội dung một trang web và chuyển thành văn bản sạch (Markdown)
 * để đưa vào prompt của AI.
 */
public interface WebScraperService {

    /** Đã cấu hình API key chưa. */
    boolean isConfigured();

    /**
     * Đọc nội dung trang tại {@code url}.
     *
     * @throws IllegalArgumentException khi URL không hợp lệ hoặc bị chặn
     * @throws com.jobportal.backend.exception.WebScrapeException khi dịch vụ cào lỗi
     */
    ScrapedPage scrape(String url);

    /**
     * Nội dung một trang đã được làm sạch.
     *
     * @param url       URL cuối cùng đã chuẩn hóa
     * @param title     tiêu đề trang (có thể rỗng)
     * @param content   Markdown đã làm sạch và cắt bớt
     * @param truncated nội dung có bị cắt do vượt giới hạn hay không
     */
    record ScrapedPage(String url, String title, String content, boolean truncated) {

        /** Ghép tiêu đề và nội dung thành khối văn bản dùng trong prompt. */
        public String toPromptText() {
            StringBuilder sb = new StringBuilder();
            if (title != null && !title.isBlank()) {
                sb.append("Tiêu đề trang: ").append(title.trim()).append("\n");
            }
            if (content != null) {
                sb.append(content);
            }
            return sb.toString();
        }
    }
}
