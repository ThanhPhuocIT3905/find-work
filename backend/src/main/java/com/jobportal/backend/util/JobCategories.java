package com.jobportal.backend.util;

import java.util.List;

/**
 * Danh mục ngành nghề dùng chung cho bộ lọc, form đăng tin và thống kê trang chủ.
 * Danh sách này được đồng bộ với frontend (xem src/lib/job-categories.ts).
 */
public final class JobCategories {

    public static final String IT = "IT - Phần mềm";
    public static final String SALES = "Kinh doanh / Bán hàng";
    public static final String MARKETING = "Marketing / Truyền thông";
    public static final String FINANCE = "Kế toán / Tài chính";
    public static final String HR = "Hành chính / Nhân sự";
    public static final String CUSTOMER_SERVICE = "Chăm sóc khách hàng";
    public static final String PRODUCTION = "Sản xuất / Kỹ thuật";
    public static final String CONSTRUCTION = "Xây dựng / Kiến trúc";
    public static final String HOSPITALITY = "Du lịch / Nhà hàng / Khách sạn";
    public static final String EDUCATION = "Giáo dục / Đào tạo";
    public static final String HEALTHCARE = "Y tế / Dược phẩm";
    public static final String LOGISTICS = "Logistics / Vận tải";
    public static final String DESIGN = "Thiết kế / Sáng tạo";
    public static final String REAL_ESTATE = "Bất động sản";
    public static final String LEGAL = "Luật / Pháp lý";
    public static final String OTHER = "Khác";

    public static final List<String> ALL = List.of(
            IT,
            SALES,
            MARKETING,
            FINANCE,
            HR,
            CUSTOMER_SERVICE,
            PRODUCTION,
            CONSTRUCTION,
            HOSPITALITY,
            EDUCATION,
            HEALTHCARE,
            LOGISTICS,
            DESIGN,
            REAL_ESTATE,
            LEGAL,
            OTHER
    );

    private JobCategories() {
    }

    /**
     * Suy đoán ngành nghề từ tiêu đề, kỹ năng và mô tả cho các tin cũ chưa có category.
     */
    public static String infer(String title, List<String> skills, String description) {
        StringBuilder builder = new StringBuilder();
        if (title != null) builder.append(title).append(' ');
        if (skills != null) builder.append(String.join(" ", skills)).append(' ');
        if (description != null) builder.append(description);
        String text = builder.toString().toLowerCase();

        if (containsAny(text, "java", "spring", "react", "next.js", "nextjs", "node", "backend",
                "frontend", "devops", "software", "developer", "data", " ai ", "cloud", "python",
                "php", "qa", "tester", "fullstack", "mobile", "android", "ios", "sql", "docker",
                "it support", "it sup", "helpdesk", "cntt", "lập trình", "công nghệ thông tin")) {
            return IT;
        }
        if (containsAny(text, "marketing", "seo", "content", "truyền thông", "brand", "quảng cáo")) {
            return MARKETING;
        }
        if (containsAny(text, "kế toán", "tài chính", "accounting", "finance", "audit", "ngân hàng")) {
            return FINANCE;
        }
        if (containsAny(text, "nhân sự", "hr", "tuyển dụng", "hành chính", "admin")) {
            return HR;
        }
        if (containsAny(text, "chăm sóc khách hàng", "customer service", "cskh", "tổng đài")) {
            return CUSTOMER_SERVICE;
        }
        if (containsAny(text, "kinh doanh", "bán hàng", "sales", "tư vấn bán", "phát triển thị trường")) {
            return SALES;
        }
        if (containsAny(text, "sản xuất", "kỹ thuật", "production", "cơ khí", "điện", "bảo trì")) {
            return PRODUCTION;
        }
        if (containsAny(text, "xây dựng", "kiến trúc", "construction", "civil", "công trình")) {
            return CONSTRUCTION;
        }
        if (containsAny(text, "du lịch", "nhà hàng", "khách sạn", "hotel", "restaurant", "tourism")) {
            return HOSPITALITY;
        }
        if (containsAny(text, "giáo dục", "đào tạo", "giảng viên", "giáo viên", "teacher", "education")) {
            return EDUCATION;
        }
        if (containsAny(text, "y tế", "dược", "bác sĩ", "điều dưỡng", "healthcare", "pharmacy")) {
            return HEALTHCARE;
        }
        if (containsAny(text, "logistics", "vận tải", "xuất nhập khẩu", "warehouse", "kho vận")) {
            return LOGISTICS;
        }
        if (containsAny(text, "thiết kế", "design", "ux", "ui", "đồ họa", "sáng tạo")) {
            return DESIGN;
        }
        if (containsAny(text, "bất động sản", "real estate", "môi giới nhà đất")) {
            return REAL_ESTATE;
        }
        if (containsAny(text, "luật", "pháp lý", "legal", "lawyer")) {
            return LEGAL;
        }
        return OTHER;
    }

    private static boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }
}
