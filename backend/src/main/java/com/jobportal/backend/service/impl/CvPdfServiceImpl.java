package com.jobportal.backend.service.impl;

import com.jobportal.backend.entity.*;
import com.jobportal.backend.service.CvPdfService;
import com.openhtmltopdf.extend.FSSupplier;
import com.openhtmltopdf.outputdevice.helper.BaseRendererBuilder.FontStyle;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.util.HtmlUtils;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class CvPdfServiceImpl implements CvPdfService {

    private static final String FONT_FAMILY = "Noto Sans";

    /**
     * Cấu hình bố cục PDF cho từng mẫu. Mã mẫu ở frontend
     * (src/lib/cv-templates.ts) ánh xạ 1-1 sang cấu hình này để bản xem trước
     * và bản PDF có cùng thiết kế, màu sắc và thứ tự mục.
     */
    private record Spec(
            String design,
            boolean rail,
            String railBg,
            boolean railDark,
            String railWidth,
            boolean headerInRail,
            boolean railPhoto,
            boolean railContacts,
            String heading,
            String railHeading,
            String skills,
            String experience,
            String accent,
            String secondary,
            boolean serif
    ) {
    }

    @Override
    public byte[] render(Cv cv) {
        String html = buildHtml(cv);
        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.useFont(fontSupplier("/fonts/NotoSans-Regular.ttf"), FONT_FAMILY, 400, FontStyle.NORMAL, true);
            builder.useFont(fontSupplier("/fonts/NotoSans-Bold.ttf"), FONT_FAMILY, 700, FontStyle.NORMAL, true);
            builder.useFont(fontSupplier("/fonts/Lora-Regular.ttf"), "Lora", 400, FontStyle.NORMAL, true);
            builder.useFont(fontSupplier("/fonts/Lora-Bold.ttf"), "Lora", 700, FontStyle.NORMAL, true);
            builder.withHtmlContent(html, null);
            builder.toStream(os);
            builder.run();
            return os.toByteArray();
        } catch (Exception e) {
            log.error("Không thể xuất PDF cho CV {}: {}", cv.getId(), e.getMessage(), e);
            throw new IllegalStateException("Không thể xuất PDF. Vui lòng thử lại.", e);
        }
    }

    private FSSupplier<InputStream> fontSupplier(String path) {
        return () -> CvPdfServiceImpl.class.getResourceAsStream(path);
    }

    private String buildHtml(Cv cv) {
        Spec s = spec(cv);
        CvPersonalInfo info = cv.getPersonalInfo();

        StringBuilder sb = new StringBuilder(16384);
        sb.append("<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\"/>")
                .append("<style>")
                .append(css(s))
                .append("</style></head><body><div class=\"page\">");

        switch (s.design()) {
            case "basic1", "clarity", "minimalism", "elegant", "pro1", "modern6",
                 "impressive6", "impressive2", "ambitious" -> appendRailPage(sb, cv, info, s);
            case "basic3", "modern2", "modern4", "creative",
                 "aurora", "sapphire", "emerald", "graphite", "rosewood", "ocean", "lavender",
                 "mint", "coral", "sky", "olive", "plum", "amber", "forest", "peach", "orchid", "teal"
                    -> appendTwoColPage(sb, cv, info, s);
            default -> appendSinglePage(sb, cv, info, s);
        }

        sb.append("</div></body></html>");
        return sb.toString();
    }

    private String normalize(String code) {
        if (!StringUtils.hasText(code)) {
            return "default_v2";
        }
        return switch (code) {
            case "harvard" -> "senior_v2";
            case "harvard-ats" -> "default_v2";
            case "minimal" -> "minimalism_v2";
            case "don-gian" -> "basic_1_v2";
            case "professional" -> "pro_1_v2";
            case "chuyen-nghiep-dam" -> "premium_v2";
            case "chuyen-nghiep-timeline" -> "elegant";
            case "chuyen-nghiep-cot" -> "modern_2_v2";
            case "modern" -> "modern_1_v2";
            case "hien-dai-sidebar" -> "modern_6_v2";
            case "hien-dai-toi" -> "modern_4_v2";
            case "an-tuong" -> "impressive_6_v2";
            case "an-tuong-mau" -> "creative";
            case "ats-chuan" -> "default_v2";
            case "ats-gon" -> "default_junior";
            case "student" -> "basic_3_v2";
            case "business" -> "ambitious";
            case "it" -> "modern_2_v2";
            case "ke-toan" -> "clarity";
            case "marketing" -> "creative";
            default -> code;
        };
    }

    private Spec spec(Cv cv) {
        String code = normalize(cv.getTemplateCode());
        String accent = safeColor(cv.getAccentColor());
        return switch (code) {
            case "basic_1_v2" -> new Spec("basic1", true, "#4b5563", true, "31%", false, true, true,
                    "darkBar", "rail", "text", "plain", accent, "#9aa3af", false);
            case "basic_3_v2" -> new Spec("basic3", false, "#ffffff", false, "42%", false, false, false,
                    "card", "card", "tags", "timeline", accent, "#dff1e4", false);
            case "clarity" -> new Spec("clarity", true, "#e8e8e8", false, "36%", true, false, true,
                    "bar", "railBox", "text", "timeline", accent, "#e8e8e8", false);
            case "minimalism_v2" -> new Spec("minimalism", true, "#263a4d", true, "31%", false, true, true,
                    "leftBorder", "rail", "text", "plain", accent, "#263a4d", false);
            case "elegant" -> new Spec("elegant", true, "#f3f4f6", false, "33%", false, true, true,
                    "accentRule", "railLight", "text", "timeline", accent, "#f3f4f6", true);
            case "formal" -> new Spec("formal", false, "#ffffff", false, "0%", false, false, false,
                    "accentRule", "accentRule", "grid", "dateLeft", accent, "#f7efe7", false);
            case "pro_1_v2" -> new Spec("pro1", true, "#e8dccf", false, "35%", true, false, false,
                    "accentRule", "railLight", "text", "plain", accent, "#e8dccf", false);
            case "premium_v2" -> new Spec("premium", false, "#ffffff", false, "0%", false, false, false,
                    "number", "number", "chips", "plain", accent, "#111111", false);
            case "modern_1_v2" -> new Spec("modern1", false, "#ffffff", false, "0%", false, false, false,
                    "accentRule", "accentRule", "text", "plain", accent, "#ffffff", false);
            case "modern_2_v2" -> new Spec("modern2", false, "#ffffff", false, "40%", true, false, false,
                    "accentRule", "accentRule", "bars", "plain", accent, "#ffffff", false);
            case "modern_4_v2" -> new Spec("modern4", false, "#ffffff", false, "38%", false, false, false,
                    "accentRule", "accentRule", "bars", "plain", accent, "#f0b043", false);
            case "modern_6_v2" -> new Spec("modern6", true, "#f3f4f6", false, "40%", true, false, false,
                    "accentRule", "railLight", "bars", "plain", accent, "#f3f4f6", false);
            case "impressive_6_v2" -> new Spec("impressive6", true, "#574040", true, "33%", true, false, false,
                    "pill", "rail", "text", "plain", accent, "#574040", false);
            case "onepage_impressive_2_v2" -> new Spec("impressive2", true, "#505c50", true, "38%", true, false, false,
                    "accentRule", "rail", "bars", "plain", accent, "#505c50", false);
            case "ambitious" -> new Spec("ambitious", true, "#4b5346", true, "33%", true, false, false,
                    "accentRule", "rail", "text", "plain", accent, "#4b5346", false);
            case "creative" -> new Spec("creative", false, "#ffffff", false, "33%", false, false, false,
                    "leftBorder", "leftBorder", "chips", "plain", accent, "#b8c0b3", true);
            /* 25 mẫu bổ sung — ánh xạ sang bố cục PDF gần nhất để bản xuất
               không bị rơi về layout mặc định. */
            case "aurora" -> new Spec("aurora", true, "#ede9fe", false, "36%", false, false, false,
                    "pill", "card", "bars", "timeline", accent, "#ede9fe", false);
            case "lotus" -> new Spec("lotus", false, "#ffffff", false, "0%", false, false, false,
                    "accentRule", "accentRule", "text", "timeline", accent, "#fce7f3", true);
            case "sapphire" -> new Spec("sapphire", true, accent, true, "34%", false, false, false,
                    "railLight", "rail", "bars", "plain", accent, "#dbeafe", false);
            case "emerald" -> new Spec("emerald", true, "#d1fae5", false, "34%", false, false, false,
                    "bar", "card", "tags", "timeline", accent, "#d1fae5", false);
            case "sunset" -> new Spec("sunset", false, "#ffffff", false, "0%", false, false, false,
                    "number", "number", "chips", "plain", accent, "#ffedd5", false);
            case "graphite" -> new Spec("graphite", true, accent, true, "32%", false, false, false,
                    "rail", "rail", "text", "plain", accent, "#e5e7eb", false);
            case "rosewood" -> new Spec("rosewood", true, "#ffe4e6", false, "34%", false, false, false,
                    "accentRule", "card", "grid", "timeline", accent, "#ffe4e6", true);
            case "ocean" -> new Spec("ocean", true, "#ccfbf1", false, "33%", false, false, false,
                    "leftBorder", "card", "bars", "plain", accent, "#ccfbf1", false);
            case "lavender" -> new Spec("lavender", true, "#f3e8ff", false, "34%", false, false, false,
                    "card", "card", "tags", "plain", accent, "#f3e8ff", false);
            case "sand" -> new Spec("sand", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "plain", accent, "#fef3c7", true);
            case "midnight" -> new Spec("midnight", false, "#ffffff", false, "0%", false, false, false,
                    "number", "number", "chips", "plain", accent, "#f59e0b", false);
            case "mint" -> new Spec("mint", true, "#d1fae5", false, "34%", false, false, false,
                    "card", "card", "tags", "timeline", accent, "#d1fae5", false);
            case "coral" -> new Spec("coral", true, accent, true, "34%", false, false, false,
                    "rail", "rail", "bars", "plain", accent, "#ffe4e6", false);
            case "sky" -> new Spec("sky", true, "#e0f2fe", false, "34%", false, false, false,
                    "accentRule", "railLight", "bars", "plain", accent, "#e0f2fe", false);
            case "olive" -> new Spec("olive", true, "#ecfccb", false, "33%", false, false, false,
                    "railLight", "railLight", "text", "plain", accent, "#ecfccb", true);
            case "plum" -> new Spec("plum", true, "#f3e8ff", false, "35%", false, false, false,
                    "pill", "card", "bars", "plain", accent, "#f3e8ff", false);
            case "slate" -> new Spec("slate", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "plain", accent, "#e2e8f0", false);
            case "amber" -> new Spec("amber", true, "#fef3c7", false, "35%", false, false, false,
                    "number", "card", "bars", "plain", accent, "#fef3c7", false);
            case "forest" -> new Spec("forest", true, accent, true, "34%", false, false, false,
                    "rail", "rail", "text", "plain", accent, "#dcfce7", false);
            case "denim" -> new Spec("denim", false, "#ffffff", false, "0%", false, false, false,
                    "accentRule", "accentRule", "inline", "timeline", accent, "#dbeafe", false);
            case "peach" -> new Spec("peach", true, "#ffedd5", false, "34%", false, false, false,
                    "card", "card", "tags", "plain", accent, "#ffedd5", false);
            case "charcoal" -> new Spec("charcoal", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "plain", accent, "#f3f4f6", false);
            case "orchid" -> new Spec("orchid", true, accent, true, "34%", false, false, false,
                    "rail", "rail", "bars", "plain", accent, "#fae8ff", false);
            case "teal" -> new Spec("teal", true, "#ccfbf1", false, "34%", false, false, false,
                    "leftBorder", "card", "tags", "timeline", accent, "#ccfbf1", false);
            case "crimson" -> new Spec("crimson", false, "#ffffff", false, "0%", false, false, false,
                    "accentRule", "accentRule", "text", "timeline", accent, "#fee2e2", true);
            case "senior_v2" -> new Spec("senior", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "plain", "#111111", "#ffffff", true);
            case "experts" -> new Spec("experts", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "bullet", "#111111", "#ffffff", false);
            case "default_junior" -> new Spec("defaultJunior", false, "#ffffff", false, "0%", false, false, false,
                    "band", "rule", "grid", "plain", "#111111", "#ffffff", false);
            default -> new Spec("default", false, "#ffffff", false, "0%", false, false, false,
                    "rule", "rule", "inline", "plain", "#111111", "#ffffff", false);
        };
    }

    private List<String> railSections(String design) {
        List<String> base = switch (design) {
            case "basic1" -> List.of("summary", "skills");
            case "basic3" -> List.of("summary", "skills");
            case "clarity" -> List.of("education", "skills");
            case "minimalism" -> List.of("skills");
            case "elegant" -> List.of("education", "skills");
            case "pro1" -> List.of("education", "skills");
            case "modern6" -> List.of("education", "skills");
            case "impressive6" -> List.of("education", "skills");
            case "impressive2" -> List.of("summary", "skills");
            case "ambitious" -> List.of("skills", "projects");
            case "modern2" -> List.of("skills");
            case "modern4" -> List.of("education", "skills");
            case "creative" -> List.of("education", "skills");
            case "aurora", "emerald", "rosewood", "lavender", "mint", "sky", "olive",
                 "amber", "peach", "teal", "ocean" -> List.of("education", "skills");
            case "sapphire", "graphite", "coral", "plum", "forest", "orchid" -> List.of("skills", "projects");
            default -> List.of();
        };
        if (base.isEmpty()) {
            return base;
        }
        List<String> full = new ArrayList<>(base);
        full.add("certifications");
        full.add("interests");
        return full;
    }

    private List<String> mainSections(String design) {
        List<String> base = switch (design) {
            case "basic1" -> List.of("education", "experience", "projects");
            case "basic3" -> List.of("education", "experience", "projects");
            case "clarity" -> List.of("summary", "experience", "projects");
            case "minimalism" -> List.of("summary", "education", "experience", "projects");
            case "elegant" -> List.of("summary", "experience", "projects");
            case "pro1" -> List.of("summary", "experience", "projects");
            case "modern6" -> List.of("summary", "experience", "projects");
            case "impressive6" -> List.of("summary", "experience", "projects");
            case "impressive2" -> List.of("education", "experience", "projects");
            case "ambitious" -> List.of("summary", "experience", "education");
            case "modern2" -> List.of("summary", "education", "experience", "projects");
            case "modern4" -> List.of("summary", "experience", "projects");
            case "creative" -> List.of("experience", "projects");
            case "aurora", "emerald", "rosewood", "lavender", "mint", "sky", "olive",
                 "amber", "peach", "teal", "ocean" -> List.of("summary", "experience", "projects");
            case "sapphire", "graphite", "coral", "plum", "forest", "orchid"
                    -> List.of("summary", "experience", "education");
            case "lotus", "sunset", "sand", "midnight", "slate", "denim", "charcoal", "crimson"
                    -> List.of("summary", "experience", "education", "projects", "skills");
            default -> List.of("summary", "education", "experience", "projects", "skills");
        };
        List<String> rail = railSections(design);
        List<String> full = new ArrayList<>(base);
        for (String extra : List.of("certifications", "awards", "activities", "interests", "references")) {
            if (!rail.contains(extra) && !full.contains(extra)) {
                full.add(extra);
            }
        }
        return full;
    }

    private void appendRailPage(StringBuilder sb, Cv cv, CvPersonalInfo info, Spec s) {
        sb.append("<table class=\"layout\"><tr><td class=\"rail")
                .append(s.railDark() ? " dark" : "")
                .append("\" style=\"width:").append(s.railWidth())
                .append(";background:").append(s.railBg()).append(";\">");

        if (s.railPhoto()) {
            appendAvatarPhoto(sb, info, s);
        }
        if (s.headerInRail()) {
            appendHeader(sb, cv, info, s, true);
        }
        if (s.railContacts()) {
            appendHeading(sb, label(isEnglish(cv), "Thông tin cá nhân", "Personal Information"),
                    s.railHeading(), s, s.railDark(), 1);
            appendContacts(sb, info, s.railDark());
        }

        int index = 1;
        for (String section : railSections(s.design())) {
            appendSection(sb, section, cv, info, s, s.railDark(), index++, s.railHeading());
        }

        sb.append("</td><td class=\"main\">");
        if (!s.headerInRail()) {
            appendHeader(sb, cv, info, s, false);
        }
        sb.append("<div class=\"main-inner\">");
        index = 1;
        for (String section : mainSections(s.design())) {
            appendSection(sb, section, cv, info, s, false, index++, s.heading());
        }
        sb.append("</div></td></tr></table>");
    }

    private void appendTwoColPage(StringBuilder sb, Cv cv, CvPersonalInfo info, Spec s) {
        if (!"modern2".equals(s.design())) {
            appendHeader(sb, cv, info, s, false);
        }

        if ("modern2".equals(s.design())) {
            sb.append("<table class=\"layout\"><tr><td class=\"col-left\" style=\"width:40%\">");
            appendHeader(sb, cv, info, s, false);
            appendHeading(sb, label(isEnglish(cv), "Thông tin cá nhân", "Personal Information"),
                    s.railHeading(), s, false, 1);
            appendContacts(sb, info, false);
            int index = 1;
            for (String section : railSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.railHeading());
            }
            sb.append("</td><td class=\"col-right\">");
            index = 1;
            for (String section : mainSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.heading());
            }
            sb.append("</td></tr></table>");
            return;
        }

        sb.append("<table class=\"layout layout-auto\"><tr>");
        if ("modern4".equals(s.design())) {
            sb.append("<td class=\"col-left\" style=\"width:62%\">");
            int index = 1;
            for (String section : mainSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.heading());
            }
            sb.append("</td><td class=\"col-right\" style=\"width:38%\">");
            index = 1;
            for (String section : railSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.railHeading());
            }
            sb.append("</td>");
        } else if ("creative".equals(s.design())) {
            sb.append("<td class=\"col-left\" style=\"width:33%\">");
            appendHeading(sb, label(isEnglish(cv), "Thông tin cá nhân", "Personal Information"),
                    "leftBorder", s, false, 1);
            appendContacts(sb, info, false);
            int index = 1;
            for (String section : railSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.railHeading());
            }
            sb.append("</td><td class=\"col-right\">");
            index = 1;
            for (String section : mainSections(s.design())) {
                appendSection(sb, section, cv, info, s, false, index++, s.heading());
            }
            sb.append("</td>");
        } else {
            boolean dark = s.railDark();
            if (rightRail(s.design())) {
                sb.append("<td class=\"col-left\" style=\"width:")
                        .append(100 - percent(s.railWidth())).append("%;\">");
                int index = 1;
                for (String section : mainSections(s.design())) {
                    appendSection(sb, section, cv, info, s, false, index++, s.heading());
                }
                sb.append("</td><td class=\"col-right rail").append(dark ? " dark" : "")
                        .append("\" style=\"width:").append(s.railWidth())
                        .append(";background:").append(s.railBg()).append(";\">");
                appendHeading(sb, label(isEnglish(cv), "Thông tin cá nhân", "Personal Information"),
                        s.railHeading(), s, dark, 1);
                appendContacts(sb, info, dark);
                index = 1;
                for (String section : railSections(s.design())) {
                    appendSection(sb, section, cv, info, s, dark, index++, s.railHeading());
                }
                sb.append("</td>");
            } else {
                sb.append("<td class=\"col-left rail").append(dark ? " dark" : "")
                        .append("\" style=\"width:").append(s.railWidth())
                        .append(";background:").append(s.railBg()).append(";\">");
                appendHeading(sb, label(isEnglish(cv), "Thông tin cá nhân", "Personal Information"),
                        s.railHeading(), s, dark, 1);
                appendContacts(sb, info, dark);
                int index = 1;
                for (String section : railSections(s.design())) {
                    appendSection(sb, section, cv, info, s, dark, index++, s.railHeading());
                }
                sb.append("</td><td class=\"col-right\">");
                index = 1;
                for (String section : mainSections(s.design())) {
                    appendSection(sb, section, cv, info, s, false, index++, s.heading());
                }
                sb.append("</td>");
            }
        }
        sb.append("</tr></table>");
    }

    /** Các mẫu mới đặt sidebar bên phải để bản PDF khớp bản xem trước. */
    private boolean rightRail(String design) {
        return switch (design) {
            case "aurora", "sapphire", "emerald", "graphite", "mint", "sky", "olive",
                 "amber", "orchid" -> true;
            default -> false;
        };
    }

    private int percent(String width) {
        try {
            return Integer.parseInt(width.replace("%", "").trim());
        } catch (NumberFormatException e) {
            return 42;
        }
    }

    private void appendSinglePage(StringBuilder sb, Cv cv, CvPersonalInfo info, Spec s) {
        appendHeader(sb, cv, info, s, false);
        sb.append("<div class=\"main-inner\">");
        int index = 1;
        for (String section : mainSections(s.design())) {
            appendSection(sb, section, cv, info, s, false, index++, s.heading());
        }
        sb.append("</div>");
    }

    private void appendHeader(StringBuilder sb, Cv cv, CvPersonalInfo info, Spec s, boolean inRail) {
        String name = name(info);
        String position = position(cv, info);
        boolean dark = inRail && s.railDark();
        String accent = s.accent();

        switch (s.design()) {
            case "basic1" -> sb.append("<div class=\"hdr-band\" style=\"background:")
                    .append(s.secondary()).append(";\"><h1 class=\"name name-white\">")
                    .append(name).append("</h1><p class=\"position position-white\">")
                    .append(position).append("</p></div>");

            case "basic3" -> {
                sb.append("<div class=\"hdr-card\" style=\"background:")
                        .append(s.secondary())
                        .append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td><h1 class=\"name\" style=\"color:").append(accent).append(";\">")
                        .append(name).append("</h1><p class=\"position\">").append(position)
                        .append("</p></td></tr></table></div>");
            }
            case "clarity" -> {
                appendAvatarPhoto(sb, info, s);
                sb.append("<h1 class=\"name\" style=\"color:").append(dark ? "#fff" : "#111827").append(";\">")
                        .append(name).append("</h1><p class=\"position\" style=\"color:")
                        .append(dark ? "#e6e6e6" : "#4b5563").append(";\">")
                        .append(position).append("</p>");
            }
            case "minimalism" -> sb.append("<div class=\"hdr-left\" style=\"border-color:")
                    .append(accent).append(";\"><h1 class=\"name-big\">").append(name)
                    .append("</h1><p class=\"position\">").append(position).append("</p></div>");
            case "elegant" -> sb.append("<h1 class=\"name-big\" style=\"color:")
                    .append(accent).append(";\">").append(name).append("</h1><p class=\"position\">")
                    .append(position).append("</p>");
            case "formal" -> {
                sb.append("<div class=\"contact-bar\">").append(contactInline(info, " &#160;•&#160; "))
                        .append("</div><div class=\"hdr-beige\" style=\"background:")
                        .append(s.secondary()).append(";\"><table class=\"hdr-table\"><tr><td>")
                        .append("<h1 class=\"name\">").append(name).append("</h1><p class=\"position\" style=\"color:")
                        .append(accent).append(";\">").append(position).append("</p></td><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td></tr></table></div>");
            }
            case "pro1" -> {
                appendAvatarPhoto(sb, info, s);
                sb.append("<h1 class=\"name\" style=\"color:").append(dark ? "#fff" : "#111827").append(";\">")
                        .append(name).append("</h1><p class=\"position\" style=\"color:").append(accent).append(";\">")
                        .append(position).append("</p>");
                appendContacts(sb, info, dark);
            }
            case "premium" -> {
                sb.append("<div class=\"hdr-black\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-md", accent);
                sb.append("</td><td><h1 class=\"name name-white\">").append(name)
                        .append("</h1><p class=\"position position-white\">").append(position)
                        .append("</p></td><td class=\"hdr-contacts\">");
                appendContacts(sb, info, true);
                sb.append("</td></tr></table></div>");
            }
            case "modern1" -> {
                sb.append("<div class=\"hdr-pad\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td><div class=\"hdr-left\" style=\"border-color:").append(accent)
                        .append(";\"><h1 class=\"name-big\" style=\"color:").append(accent).append(";\">")
                        .append(name).append("</h1></div><p class=\"position\" style=\"text-align:right;color:")
                        .append(accent).append(";\">").append(position).append("</p>");
                appendContacts(sb, info, false);
                sb.append("</td></tr></table></div>");
            }
            case "modern2" -> {
                sb.append("<div class=\"hdr-center\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("<h1 class=\"name\" style=\"color:").append(accent).append(";\">").append(name)
                        .append("</h1><p class=\"position\">").append(position).append("</p></div>");
            }
            case "modern4" -> {
                sb.append("<div class=\"hdr-amber\" style=\"background:").append(s.secondary())
                        .append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td style=\"text-align:center;\"><h1 class=\"name\">").append(name)
                        .append("</h1><p class=\"position\">").append(position)
                        .append("</p></td><td class=\"hdr-avatar\"></td></tr></table></div>");
                sb.append("<div class=\"contact-row\">").append(contactInline(info, " &#160;•&#160; "))
                        .append("</div>");
            }
            case "modern6" -> {
                sb.append("<div class=\"hdr-center\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("<h1 class=\"name\" style=\"color:").append(accent).append(";\">").append(name)
                        .append("</h1><p class=\"position\">").append(position).append("</p></div>");
                appendContacts(sb, info, dark);
            }
            case "impressive6" -> {
                sb.append("<div class=\"hdr-center\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("<h1 class=\"name name-white\">").append(name)
                        .append("</h1><p class=\"position\" style=\"color:#f2f2f2;\">")
                        .append(position).append("</p></div>");
                appendContacts(sb, info, true);
            }
            case "impressive2" -> {
                appendAvatarPhoto(sb, info, s);
                sb.append("<h1 class=\"name name-white\">").append(name)
                        .append("</h1><p class=\"position\" style=\"color:#f2f2f2;\">")
                        .append(position).append("</p>");
                appendContacts(sb, info, true);
            }
            case "ambitious" -> {
                appendAvatarPhoto(sb, info, s);
                sb.append("<h1 class=\"name name-white\">").append(name)
                        .append("</h1><p class=\"position\" style=\"color:#f6c46a;\">").append(position).append("</p>");
                appendContacts(sb, info, true);
            }
            case "creative" -> {
                sb.append("<div class=\"hdr-gradient\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-xl", accent);
                sb.append("</td><td><h1 class=\"name-big name-white\">").append(name)
                        .append("</h1><p class=\"position position-white\">").append(position).append("</p>");
                if (info != null && StringUtils.hasText(info.getSummary())) {
                    sb.append("<p class=\"header-summary\">").append(text(info.getSummary())).append("</p>");
                }
                sb.append("</td></tr></table></div>");
            }
            /* ---------- 25 mẫu bổ sung: header ---------- */
            case "aurora", "ocean", "plum", "denim" -> { // split: avatar trái, tên giữa, liên hệ phải
                sb.append("<div class=\"hdr-split\" style=\"background:")
                        .append(s.secondary()).append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td style=\"text-align:center;\"><h1 class=\"name\">").append(name)
                        .append("</h1><p class=\"position\">").append(position).append("</p></td><td class=\"hdr-avatar\"></td></tr></table>");
                sb.append("<div class=\"contact-row\">").append(contactInline(info, " &#160;•&#160; "))
                        .append("</div></div>");
            }
            case "lotus", "lavender", "sky", "peach", "crimson" -> { // center: avatar trên, tên dưới, liên hệ giữa
                sb.append("<div class=\"hdr-center\" style=\"background:")
                        .append(s.secondary()).append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td style=\"text-align:center;\"><h1 class=\"name\">").append(name)
                        .append("</h1><p class=\"position\">").append(position).append("</p></td></tr></table>");
                sb.append("<div class=\"contact-row\">").append(contactInline(info, " &#160;•&#160; "))
                        .append("</div></div>");
            }
            case "sapphire", "coral", "forest" -> { // left: avatar trái, tên phải
                sb.append("<div class=\"hdr-left\" style=\"border-color:").append(accent)
                        .append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td><h1 class=\"name\" style=\"color:").append(accent).append(";\">")
                        .append(name).append("</h1><p class=\"position\">").append(position)
                        .append("</p></td></tr></table></div>");
            }
            case "sunset", "sand", "olive", "orchid" -> { // right: tên trái, avatar phải
                sb.append("<div class=\"hdr-right\" style=\"background:")
                        .append(s.secondary()).append(";\"><table class=\"hdr-table\"><tr><td><h1 class=\"name\" style=\"color:")
                        .append(accent).append(";\">").append(name).append("</h1><p class=\"position\">")
                        .append(position).append("</p></td><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td></tr></table></div>");
            }
            case "graphite", "charcoal" -> { // minimal: tên lớn, avatar phải, liên hệ dưới
                sb.append("<div class=\"hdr-minimal\" style=\"border-color:").append(accent)
                        .append(";\"><h1 class=\"name-big\" style=\"color:").append(accent).append(";\">")
                        .append(name).append("</h1><p class=\"position\">").append(position).append("</p>");
                sb.append("<div class=\"contact-row\">").append(contactInline(info, " &#160;•&#160; "))
                        .append("</div></div>");
            }
            case "emerald", "mint", "slate", "teal" -> { // band: avatar + tên trong khối màu
                sb.append("<div class=\"hdr-band\" style=\"background:")
                        .append(s.secondary()).append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td style=\"text-align:center;\"><h1 class=\"name\" style=\"color:")
                        .append(accent).append(";\">").append(name).append("</h1><p class=\"position\">")
                        .append(position).append("</p></td><td class=\"hdr-avatar\"></td></tr></table></div>");
            }
            case "rosewood", "midnight", "amber" -> { // banner: avatar + tên trong dải banner màu đậm
                sb.append("<div class=\"hdr-banner\" style=\"background:")
                        .append(accent).append(";\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", "#ffffff");
                sb.append("</td><td style=\"text-align:center;\"><h1 class=\"name name-white\">")
                        .append(name).append("</h1><p class=\"position position-white\">")
                        .append(position).append("</p></td><td class=\"hdr-avatar\"></td></tr></table></div>");
            }
            /* ---------- kết thúc 25 mẫu bổ sung ---------- */
            case "senior" -> {
                sb.append("<div class=\"hdr-senior\"><h1 class=\"name-senior\">").append(name)
                        .append("</h1><p class=\"position\" style=\"text-align:center;\">").append(position).append("</p>");
                if (!contactValues(info).isEmpty()) {
                    sb.append("<p class=\"contact\" style=\"text-align:center;\">")
                            .append(contactInline(info, " &#160;•&#160; ")).append("</p>");
                }
                sb.append("</div>");
            }
            case "experts" -> {
                sb.append("<div class=\"hdr-experts\"><table class=\"hdr-table\"><tr><td>")
                        .append("<h1 class=\"name-big\">").append(name).append("</h1><p class=\"position\">")
                        .append(position).append("</p></td><td class=\"hdr-contacts\">");
                appendContacts(sb, info, false);
                sb.append("</td></tr></table></div>");
            }
            case "default" -> {
                sb.append("<div class=\"hdr-pad\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-lg", accent);
                sb.append("</td><td><h1 class=\"name\">").append(name).append("</h1><p class=\"position\">")
                        .append(position).append("</p></td></tr></table>");
                appendLabeledContacts(sb, info, isEnglish(cv));
                sb.append("</div>");
            }
            case "defaultJunior" -> {
                sb.append("<div class=\"hdr-pad\"><table class=\"hdr-table\"><tr><td class=\"hdr-avatar\">");
                appendAvatar(sb, info, "avatar-md", accent);
                sb.append("</td><td><h1 class=\"name\">").append(name).append("</h1><p class=\"position\">")
                        .append(position).append("</p></td></tr></table>");
                appendContacts(sb, info, false);
                sb.append("</div>");
            }
            default -> {
            }
        }
    }

    private void appendSection(StringBuilder sb, String section, Cv cv, CvPersonalInfo info,
                               Spec s, boolean dark, int index, String headingKind) {
        boolean en = isEnglish(cv);
        switch (section) {
            case "summary" -> {
                if (info == null || !StringUtils.hasText(info.getSummary())) {
                    return;
                }
                sectionStart(sb, label(en, "Mục tiêu nghề nghiệp", "Career Objective"),
                        headingKind, s, dark, index);
                sb.append("<p class=\"desc\">").append(nl2br(info.getSummary())).append("</p>");
                sectionEnd(sb);
            }
            case "experience" -> {
                if (cv.getExperiences() == null || cv.getExperiences().isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Kinh nghiệm làm việc", "Work Experience"),
                        headingKind, s, dark, index);
                appendExperiences(sb, cv.getExperiences(), s, dark, en);
                sectionEnd(sb);
            }
            case "education" -> {
                if (cv.getEducations() == null || cv.getEducations().isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Học vấn", "Education"), headingKind, s, dark, index);
                appendEducations(sb, cv.getEducations(), s, dark, en);
                sectionEnd(sb);
            }
            case "projects" -> {
                if (cv.getProjects() == null || cv.getProjects().isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Dự án", "Projects"), headingKind, s, dark, index);
                appendProjects(sb, cv.getProjects(), s, dark, en);
                sectionEnd(sb);
            }
            case "skills" -> {
                List<CvSkill> coreSkills = filterSkillsByCategory(cv.getSkills(), List.of("technical", "soft", ""));
                if (coreSkills.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Kỹ năng", "Skills"), headingKind, s, dark, index);
                appendSkills(sb, coreSkills, s, dark);
                sectionEnd(sb);
            }
            case "certifications" -> {
                List<CvSkill> certs = filterSkillsByCategory(cv.getSkills(), List.of("certificate", "language"));
                if (certs.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Chứng chỉ & Ngoại ngữ", "Certifications & Languages"), headingKind, s, dark, index);
                appendCustomItems(sb, certs, dark);
                sectionEnd(sb);
            }
            case "awards" -> {
                List<CvSkill> awards = filterSkillsByCategory(cv.getSkills(), List.of("award"));
                if (awards.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Giải thưởng & Danh hiệu", "Awards & Honors"), headingKind, s, dark, index);
                appendCustomItems(sb, awards, dark);
                sectionEnd(sb);
            }
            case "activities" -> {
                List<CvSkill> activities = filterSkillsByCategory(cv.getSkills(), List.of("activity"));
                if (activities.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Hoạt động & Tình nguyện", "Activities & Volunteering"), headingKind, s, dark, index);
                appendCustomItems(sb, activities, dark);
                sectionEnd(sb);
            }
            case "interests" -> {
                List<CvSkill> interests = filterSkillsByCategory(cv.getSkills(), List.of("interest"));
                if (interests.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Sở thích cá nhân", "Interests"), headingKind, s, dark, index);
                appendSkills(sb, interests, s, dark);
                sectionEnd(sb);
            }
            case "references" -> {
                List<CvSkill> refs = filterSkillsByCategory(cv.getSkills(), List.of("reference"));
                if (refs.isEmpty()) {
                    return;
                }
                sectionStart(sb, label(en, "Người tham chiếu", "References"), headingKind, s, dark, index);
                appendCustomItems(sb, refs, dark);
                sectionEnd(sb);
            }
            default -> {
            }
        }
    }

    private List<CvSkill> filterSkillsByCategory(List<CvSkill> all, List<String> allowedCategories) {
        if (all == null || all.isEmpty()) {
            return List.of();
        }
        return all.stream()
                .filter(item -> StringUtils.hasText(item.getName()))
                .filter(item -> {
                    String cat = item.getCategory() == null ? "" : item.getCategory().trim().toLowerCase();
                    if (cat.isEmpty()) {
                        return allowedCategories.contains("") || allowedCategories.contains("technical");
                    }
                    return allowedCategories.contains(cat);
                })
                .toList();
    }

    private void appendCustomItems(StringBuilder sb, List<CvSkill> items, boolean dark) {
        for (CvSkill item : items) {
            sb.append("<div class=\"item\"><table class=\"head\"><tr><td class=\"item-title\"><strong>")
                    .append(text(item.getName())).append("</strong></td>");
            if (StringUtils.hasText(item.getLevel())) {
                sb.append("<td class=\"item-date\"")
                        .append(dark ? " style=\"color:#e2e2e2;\"" : "")
                        .append(">").append(text(item.getLevel())).append("</td>");
            }
            sb.append("</tr></table></div>");
        }
    }

    private void sectionStart(StringBuilder sb, String title, String kind, Spec s, boolean dark, int index) {
        sb.append("<div class=\"section\">");
        appendHeading(sb, title, kind, s, dark, index);
    }

    private void sectionEnd(StringBuilder sb) {
        sb.append("</div>");
    }

    private void appendHeading(StringBuilder sb, String title, String kind, Spec s, boolean dark, int index) {
        String safeTitle = text(title);
        String accent = s.accent();
        String color = dark ? "#ffffff" : accent;
        switch (kind) {
            case "bar" -> sb.append("<h2 class=\"h-bar\">").append(safeTitle).append("</h2>");
            case "band" -> sb.append("<h2 class=\"h-band\">").append(safeTitle).append("</h2>");
            case "darkBar" -> sb.append("<h2 class=\"h-bar\" style=\"background:").append(accent).append(";\">")
                    .append(safeTitle).append("</h2>");
            case "pill" -> sb.append("<h2 class=\"h-pill\" style=\"border-color:").append(color)
                    .append(";color:").append(color).append(";\">").append(safeTitle).append("</h2>");
            case "number" -> sb.append("<h2 class=\"h-number\"><span class=\"num\" style=\"background:")
                    .append(accent).append(";\">").append(index).append("</span>").append(safeTitle).append("</h2>");
            case "leftBorder" -> sb.append("<h2 class=\"h-left\" style=\"border-color:").append(color)
                    .append(";color:").append(color).append(";\">").append(safeTitle).append("</h2>");
            case "card" -> sb.append("<h2 class=\"h-card\" style=\"background:").append(s.secondary())
                    .append(";color:").append(accent).append(";\">").append(safeTitle).append("</h2>");
            case "railBox" -> sb.append("<h2 class=\"h-rail-box\">").append(safeTitle).append("</h2>");
            case "rail" -> sb.append("<h2 class=\"h-rail\">").append(safeTitle).append("</h2>");
            case "railLight" -> sb.append("<h2 class=\"h-rail-light\" style=\"color:").append(accent)
                    .append(";border-color:").append(accent).append(";\">").append(safeTitle).append("</h2>");
            case "rule" -> sb.append("<h2 class=\"h-rule\">").append(safeTitle).append("</h2>");
            case "plain" -> sb.append("<h2 class=\"h-plain\" style=\"color:")
                    .append(dark ? "#ffffff" : "#111827").append(";\">").append(safeTitle).append("</h2>");
            default -> sb.append("<h2 class=\"h-accent\" style=\"color:").append(color)
                    .append(";border-color:").append(color).append(";\">").append(safeTitle).append("</h2>");
        }
    }

    private void appendExperiences(StringBuilder sb, List<CvExperience> items, Spec s, boolean dark,
                                   boolean en) {
        for (CvExperience item : items) {
            String title = text(item.getPosition());
            String company = text(item.getCompany());
            String range = dateRange(item.getStartDate(), item.getEndDate(), item.getCurrent(), en);

            if ("dateLeft".equals(s.experience())) {
                sb.append("<table class=\"date-item\"><tr><td class=\"date-col\">").append(range)
                        .append("</td><td class=\"date-body\"><p class=\"item-title\">");
                appendTitleCompany(sb, title, company);
                sb.append("</p>");
                appendDescription(sb, item.getDescription(), dark);
                sb.append("</td></tr></table>");
                continue;
            }

            boolean rail = "timeline".equals(s.experience()) || "bullet".equals(s.experience());
            sb.append("<div class=\"item").append(rail ? " item-rail" : "").append("\">");
            sb.append("<table class=\"head\"><tr><td class=\"item-title\">");
            if (rail) {
                sb.append("<span class=\"dot\" style=\"color:").append(s.accent()).append(";\">&#8226;</span> ");
            }
            appendTitleCompany(sb, title, company);
            sb.append("</td><td class=\"item-date\"")
                    .append(dark ? " style=\"color:#e2e2e2;\"" : "")
                    .append(">").append(range).append("</td></tr></table>");
            appendDescription(sb, item.getDescription(), dark);
            sb.append("</div>");
        }
    }

    private void appendEducations(StringBuilder sb, List<CvEducation> items, Spec s, boolean dark,
                                  boolean en) {
        for (CvEducation item : items) {
            String school = text(item.getSchool());
            String degree = text(item.getDegree());
            String major = text(item.getMajor());
            String range = dateRange(item.getStartDate(), item.getEndDate(), false, en);

            sb.append("<div class=\"item\"><table class=\"head\"><tr><td class=\"item-title\"><strong>")
                    .append(school).append("</strong>");
            if (StringUtils.hasText(degree) || StringUtils.hasText(major)) {
                sb.append("<span class=\"muted\"")
                        .append(dark ? " style=\"color:#dcdcdc;\"" : "").append(">");
                if (StringUtils.hasText(degree)) {
                    sb.append(" — ").append(degree);
                }
                if (StringUtils.hasText(major)) {
                    sb.append(" · ").append(major);
                }
                sb.append("</span>");
            }
            sb.append("</td><td class=\"item-date\"")
                    .append(dark ? " style=\"color:#e2e2e2;\"" : "")
                    .append(">").append(range).append("</td></tr></table>");
            appendDescription(sb, item.getDescription(), dark);
            sb.append("</div>");
        }
    }

    private void appendProjects(StringBuilder sb, List<CvProject> items, Spec s, boolean dark,
                                boolean en) {
        for (CvProject item : items) {
            sb.append("<div class=\"item\"><table class=\"head\"><tr><td class=\"item-title\"><strong>")
                    .append(text(item.getName())).append("</strong>");
            if (StringUtils.hasText(item.getRole())) {
                sb.append("<span class=\"muted\"")
                        .append(dark ? " style=\"color:#dcdcdc;\"" : "")
                        .append("> — ").append(text(item.getRole())).append("</span>");
            }
            sb.append("</td><td class=\"item-date\"")
                    .append(dark ? " style=\"color:#e2e2e2;\"" : "")
                    .append(">")
                    .append(dateRange(item.getStartDate(), item.getEndDate(), false, en)).append("</td></tr></table>");
            if (StringUtils.hasText(item.getTechnologies())) {
                sb.append("<p class=\"tech\"")
                        .append(dark ? " style=\"color:#e2e2e2;\"" : "")
                        .append(">").append(label(en, "Công nghệ", "Technologies"))
                        .append(": ").append(text(item.getTechnologies())).append("</p>");
            }
            appendDescription(sb, item.getDescription(), dark);
            if (StringUtils.hasText(item.getLink())) {
                sb.append("<p class=\"tech\">").append(text(item.getLink())).append("</p>");
            }
            sb.append("</div>");
        }
    }

    private void appendTitleCompany(StringBuilder sb, String title, String company) {
        if (StringUtils.hasText(title)) {
            sb.append("<strong>").append(title).append("</strong>");
        }
        if (StringUtils.hasText(company)) {
            if (StringUtils.hasText(title)) {
                sb.append(" — ");
            }
            sb.append(company);
        }
    }

    private void appendDescription(StringBuilder sb, String description, boolean dark) {
        if (StringUtils.hasText(description)) {
            sb.append("<div class=\"desc\">").append(nl2br(description)).append("</div>");
        }
    }

    private void appendSkills(StringBuilder sb, List<CvSkill> items, Spec s, boolean dark) {
        List<CvSkill> skills = items.stream()
                .filter(item -> StringUtils.hasText(item.getName()))
                .toList();
        if (skills.isEmpty()) {
            return;
        }

        switch (s.skills()) {
            case "inline" -> {
                sb.append("<p class=\"desc\">");
                for (int i = 0; i < skills.size(); i++) {
                    if (i > 0) {
                        sb.append(", ");
                    }
                    CvSkill skill = skills.get(i);
                    sb.append(text(skill.getName()));
                    if (StringUtils.hasText(skill.getLevel())) {
                        sb.append(" (").append(text(skill.getLevel())).append(")");
                    }
                }
                sb.append("</p>");
            }
            case "text" -> {
                for (CvSkill skill : skills) {
                    sb.append("<p class=\"skill-line\">").append(text(skill.getName()));
                    if (StringUtils.hasText(skill.getLevel())) {
                        sb.append(" <span class=\"muted\"")
                                .append(dark ? " style=\"color:#d0d0d0;\"" : "")
                                .append(">· ").append(text(skill.getLevel())).append("</span>");
                    }
                    sb.append("</p>");
                }
            }
            case "bars" -> {
                for (CvSkill skill : skills) {
                    sb.append("<div class=\"bar-item\"><p class=\"bar-label\">").append(text(skill.getName()));
                    if (StringUtils.hasText(skill.getLevel())) {
                        sb.append(" <span class=\"muted\"")
                                .append(dark ? " style=\"color:#d0d0d0;\"" : "")
                                .append(">").append(text(skill.getLevel())).append("</span>");
                    }
                    sb.append("</p><div class=\"bar-track\"")
                            .append(dark ? " style=\"background:#8f968f;\"" : "")
                            .append("><div class=\"bar-fill\" style=\"width:")
                            .append(levelWidth(skill.getLevel())).append("%;background:")
                            .append(dark ? "#ffffff" : s.accent()).append(";\"></div></div></div>");
                }
            }
            case "grid" -> {
                sb.append("<table class=\"skill-grid\"><tr>");
                for (int i = 0; i < skills.size(); i++) {
                    if (i > 0 && i % 2 == 0) {
                        sb.append("</tr><tr>");
                    }
                    sb.append("<td>&#8226; ").append(text(skills.get(i).getName())).append("</td>");
                }
                sb.append("</tr></table>");
            }
            case "tags" -> {
                for (CvSkill skill : skills) {
                    sb.append("<span class=\"tag\" style=\"color:").append(dark ? "#ffffff" : s.accent())
                            .append(";\">").append(text(skill.getName())).append("</span>");
                }
            }
            default -> {
                for (CvSkill skill : skills) {
                    sb.append("<span class=\"chip\">").append(text(skill.getName()));
                    if (StringUtils.hasText(skill.getLevel())) {
                        sb.append(" · ").append(text(skill.getLevel()));
                    }
                    sb.append("</span>");
                }
            }
        }
    }

    private void appendContacts(StringBuilder sb, CvPersonalInfo info, boolean dark) {
        List<String> values = contactValues(info);
        if (values.isEmpty()) {
            return;
        }
        sb.append("<div class=\"contact-list").append(dark ? " contact-list-dark" : "").append("\">");
        for (String value : values) {
            sb.append("<p>").append(value).append("</p>");
        }
        sb.append("</div>");
    }

    private void appendLabeledContacts(StringBuilder sb, CvPersonalInfo info, boolean en) {
        if (info == null) {
            return;
        }
        sb.append("<div class=\"labeled-contacts\">");
        if (StringUtils.hasText(info.getPhone())) {
            sb.append("<p><strong>").append(label(en, "Số điện thoại", "Phone"))
                    .append(":</strong> ").append(text(info.getPhone())).append("</p>");
        }
        if (StringUtils.hasText(info.getEmail())) {
            sb.append("<p><strong>Email:</strong> ").append(text(info.getEmail())).append("</p>");
        }
        if (StringUtils.hasText(info.getWebsite())) {
            sb.append("<p><strong>Website:</strong> ").append(text(info.getWebsite())).append("</p>");
        }
        if (StringUtils.hasText(info.getLinkedin())) {
            sb.append("<p><strong>LinkedIn:</strong> ").append(text(info.getLinkedin())).append("</p>");
        }
        if (StringUtils.hasText(info.getAddress())) {
            sb.append("<p><strong>").append(label(en, "Địa chỉ", "Address"))
                    .append(":</strong> ").append(text(info.getAddress())).append("</p>");
        }
        sb.append("</div>");
    }

    private List<String> contactValues(CvPersonalInfo info) {
        List<String> values = new ArrayList<>();
        if (info == null) {
            return values;
        }
        addContact(values, info.getPhone());
        addContact(values, info.getEmail());
        addContact(values, info.getAddress());
        addContact(values, info.getLinkedin());
        addContact(values, info.getWebsite());
        return values;
    }

    private String contactInline(CvPersonalInfo info, String separator) {
        return String.join(separator, contactValues(info));
    }

    private void addContact(List<String> values, String value) {
        if (StringUtils.hasText(value)) {
            values.add(text(value));
        }
    }

    private void appendAvatarPhoto(StringBuilder sb, CvPersonalInfo info, Spec s) {
        sb.append("<div class=\"avatar-photo\" style=\"background:").append(s.accent()).append(";\">")
                .append(initials(info)).append("</div>");
    }

    private void appendAvatar(StringBuilder sb, CvPersonalInfo info, String sizeClass, String accent) {
        sb.append("<div class=\"avatar ").append(sizeClass).append("\" style=\"background:")
                .append(accent).append(";\">").append(initials(info)).append("</div>");
    }

    private String initials(CvPersonalInfo info) {
        String rawName = info != null && StringUtils.hasText(info.getFullName())
                ? info.getFullName().trim()
                : "CV";
        String[] parts = rawName.split("\\s+");
        if (parts.length == 0) {
            return "CV";
        }
        StringBuilder sb = new StringBuilder();
        int start = Math.max(0, parts.length - 2);
        for (int i = start; i < parts.length; i++) {
            if (!parts[i].isEmpty() && Character.isLetterOrDigit(parts[i].charAt(0))) {
                sb.append(Character.toUpperCase(parts[i].charAt(0)));
            }
        }
        return sb.length() == 0 ? "CV" : text(sb.toString());
    }

    private String name(CvPersonalInfo info) {
        return name(info, false);
    }

    private String name(CvPersonalInfo info, boolean en) {
        String value = text(info != null ? info.getFullName() : null);
        return StringUtils.hasText(value) ? value : label(en, "Họ và tên", "Your Name");
    }

    private String position(Cv cv, CvPersonalInfo info) {
        return position(cv, info, isEnglish(cv));
    }

    private String position(Cv cv, CvPersonalInfo info, boolean en) {
        String value = text(info != null && StringUtils.hasText(info.getDesiredPosition())
                ? info.getDesiredPosition()
                : cv.getTargetPosition());
        return StringUtils.hasText(value) ? value
                : label(en, "Vị trí ứng tuyển", "Target Position");
    }

    private boolean isEnglish(Cv cv) {
        return cv != null && StringUtils.hasText(cv.getLanguage())
                && cv.getLanguage().toLowerCase().startsWith("en");
    }

    private String label(boolean en, String vi, String english) {
        return en ? english : vi;
    }

    private int levelWidth(String level) {
        if (!StringUtils.hasText(level)) {
            return 55;
        }
        return switch (level.trim().toLowerCase()) {
            case "thành thạo" -> 95;
            case "thuần thục" -> 90;
            case "khá" -> 70;
            case "trung bình" -> 55;
            case "cơ bản" -> 45;
            default -> 70;
        };
    }

    private String dateRange(String start, String end, Boolean current, boolean en) {
        String s = text(start);
        String e = Boolean.TRUE.equals(current) ? label(en, "Hiện tại", "Present") : text(end);
        if (!StringUtils.hasText(s) && !StringUtils.hasText(e)) {
            return "";
        }
        if (!StringUtils.hasText(s)) {
            return e;
        }
        if (!StringUtils.hasText(e)) {
            return s;
        }
        return s + " - " + e;
    }

    private String css(Spec s) {
        String accent = s.accent();
        String secondary = s.secondary();

        StringBuilder sb = new StringBuilder();
        sb.append("@page { size: A4; margin: 0; }")
                .append("* { box-sizing: border-box; }")
                .append("body { margin:0; font-family:'").append(FONT_FAMILY)
                .append("'; color:#1f2937; font-size:8.9pt; line-height:1.45; }")
                .append(".page { width:100%; }")
                .append(".layout { width:100%; height:297mm; border-collapse:collapse; }")
                .append(".layout-auto { height:auto; }")
                .append(".layout td { vertical-align:top; padding:0; }")
                .append(".layout td.rail { padding:15pt 12pt; }")
                .append(".main { padding:0; }")
                .append(".main-inner { padding:13pt 17pt 17pt; }")
                .append(".layout td.col-left { padding:13pt 14pt; }")
                .append(".layout td.col-right { padding:13pt 16pt; }")
                .append("h1 { margin:0; }")
                .append(".name { margin:0; font-size:20pt; font-weight:700; line-height:1.15; color:#111827; }")
                .append(".name-big { margin:0; font-size:23pt; font-weight:700; line-height:1.1; color:#111827; }")
                .append(".name-senior { margin:0; font-size:19pt; font-weight:700; line-height:1.2; text-align:center; text-transform:uppercase; letter-spacing:1pt; color:#111827; }")
                .append(".name-white { color:#ffffff; }")
                .append(".position { margin:3pt 0 0; font-size:9.5pt; font-weight:700; color:#4b5563; }")
                .append(".position-white { color:#f2f2f2; }")
                .append(".contact { margin:5pt 0 0; font-size:7.6pt; color:#4b5563; }")
                .append(".contact-list { margin:6pt 0 0; }")
                .append(".contact-list p { margin:0 0 2pt; font-size:7.8pt; color:#4b5563; }")
                .append(".rail.dark .contact-list p { color:#ffffff; }")
                .append(".labeled-contacts { margin-top:6pt; }")
                .append(".labeled-contacts p { margin:0 0 1pt; font-size:7.8pt; color:#374151; }")
                .append(".hdr-pad { padding:15pt 18pt 0; }")
                .append(".hdr-band { padding:16pt 18pt; }")
                .append(".hdr-black { background:#111111; color:#ffffff; padding:14pt 18pt; }")
                .append(".hdr-amber { padding:14pt 18pt; }")
                .append(".hdr-gradient { background:#8b95a6; color:#ffffff; padding:15pt 18pt; }")
                .append(".hdr-beige { margin:8pt 12pt 0; padding:12pt 15pt; }")
                .append(".hdr-card { margin:12pt 12pt 0; padding:12pt 14pt; border-radius:8pt; }")
                .append(".hdr-center { text-align:center; }")
                .append(".hdr-senior { padding:14pt 20pt 10pt; border-bottom:2.5pt double #111827; }")
                .append(".hdr-experts { padding:14pt 18pt 8pt; border-bottom:0.8pt solid #111827; }")
                .append(".hdr-left { border-left:4pt solid; padding-left:8pt; }")
                .append(".hdr-table { width:100%; border-collapse:collapse; }")
                .append(".hdr-table td { vertical-align:middle; padding:0; }")
                .append(".hdr-avatar { width:76pt; }")
                .append(".hdr-contacts { width:150pt; text-align:right; }")
                .append(".contact-bar { border-bottom:0.8pt solid #eadfd4; padding:5pt 18pt; font-size:7.4pt; color:").append(accent).append("; }")
                .append(".contact-row { border-bottom:0.8pt solid #e5e7eb; padding:5pt 18pt; text-align:center; font-size:7.4pt; color:#4b5563; }")
                .append(".header-summary { margin:5pt 0 0; font-size:7.6pt; line-height:1.4; color:#f0f0f0; }")
                .append(".avatar { display:inline-block; color:#ffffff; font-weight:700; text-align:center; vertical-align:middle; }")
                .append(".avatar-md { width:44pt; height:44pt; line-height:44pt; font-size:14pt; border-radius:22pt; }")
                .append(".avatar-lg { width:62pt; height:62pt; line-height:62pt; font-size:18pt; border-radius:31pt; }")
                .append(".avatar-xl { width:72pt; height:72pt; line-height:72pt; font-size:20pt; border-radius:36pt; }")
                .append(".avatar-photo { width:100%; height:82pt; line-height:82pt; color:#ffffff; font-size:24pt; font-weight:700; text-align:center; margin-bottom:10pt; }")
                .append(".section { margin-top:11pt; }")
                .append(".section h2 { margin:0 0 5pt; font-size:9.4pt; font-weight:700; text-transform:uppercase; letter-spacing:0.25pt; padding-bottom:2pt; }")
                .append(".h-accent { border-bottom:0.9pt solid; }")
                .append(".h-rule { color:#111827; border-bottom:0.7pt solid #111827; }")
                .append(".h-plain { }")
                .append(".h-bar { background:#2e2e2e; color:#ffffff; padding:3pt 6pt; }")
                .append(".h-band { background:#f3f4f6; text-align:center; padding:4pt 0; }")
                .append(".h-pill { display:inline-block; white-space:nowrap; border:0.8pt solid; padding:2pt 8pt; border-radius:8pt; }")
                .append(".h-number { color:#111827; border-bottom:0.7pt solid #cbd5e1; padding-bottom:2pt; }")
                .append(".h-number .num { display:inline-block; width:12pt; height:12pt; line-height:12pt; border-radius:6pt; color:#ffffff; text-align:center; font-size:7pt; margin-right:4pt; }")
                .append(".h-left { border-left:3pt solid; padding-left:6pt; }")
                .append(".h-card { padding:3pt 6pt; border-radius:4pt; }")
                .append(".h-rail { color:#ffffff; border-bottom:0.7pt solid #9a9a9a; }")
                .append(".h-rail-light { border-bottom:0.8pt solid; }")
                .append(".h-rail-box { background:#d1d5db; color:#1f2937; padding:3pt 5pt; }")
                .append(".item { margin-bottom:7pt; }")
                .append(".head { width:100%; border-collapse:collapse; }")
                .append(".item-title { font-size:9pt; vertical-align:top; padding:0; }")
                .append(".item-date { font-size:7.6pt; color:#6b7280; text-align:right; white-space:nowrap; vertical-align:top; padding-left:8pt; }")
                .append(".muted { color:#6b7280; font-weight:400; }")
                .append(".desc { margin-top:2pt; }")
                .append(".tech { margin:2pt 0 0; font-size:7.6pt; color:#4b5563; }")
                .append(".item-rail { border-left:0.8pt solid #d1d5db; padding-left:8pt; }")
                .append(".dot { font-size:7pt; }")
                .append(".date-item { width:100%; border-collapse:collapse; margin-bottom:8pt; }")
                .append(".date-col { width:62pt; vertical-align:top; font-size:7.2pt; font-weight:700; color:").append(accent).append("; padding-right:6pt; }")
                .append(".date-body { vertical-align:top; border-left:0.8pt solid #e5e7eb; padding-left:8pt; }")
                .append(".date-body .item-title { margin:0; }")
                .append(".skill-line { margin:0 0 3pt; font-size:8pt; }")
                .append(".bar-item { margin-bottom:5pt; }")
                .append(".bar-label { margin:0 0 2pt; font-size:8pt; }")
                .append(".bar-track { width:100%; height:3pt; background:#e2e8f0; }")
                .append(".bar-fill { height:3pt; }")
                .append(".chip { display:inline-block; background:#f1f5f9; border:0.6pt solid #e2e8f0; padding:1.5pt 5pt; margin:0 3pt 3pt 0; font-size:7.8pt; }")
                .append(".tag { display:inline-block; background:#eef8f1; padding:1.5pt 6pt; margin:0 3pt 3pt 0; font-size:7.8pt; }")
                .append(".skill-grid { width:100%; border-collapse:collapse; font-size:7.8pt; }")
                .append(".skill-grid td { padding:0 4pt 2pt 0; vertical-align:top; }")
                .append(".main-inner .section:first-child, .rail .section:first-child, .col-left .section:first-child, .col-right .section:first-child { margin-top:0; }")
                .append(".h-accent, .h-rail-light, .h-left, .h-rule, .h-number, .h-rail { }")
                .append(".serif { font-family:'Lora', Georgia, 'Times New Roman', serif; }")
                // Các override cho rail tối phải nằm cuối để thắng cascade của openhtmltopdf.
                .append(".rail.dark { color:#ffffff; }")
                .append(".rail.dark .muted, .rail.dark .item-date, .rail.dark .desc, .rail.dark .tech { color:#e2e2e2; }")
                .append(".rail.dark strong, .rail.dark .item-title { color:#ffffff; }")
                .append(".rail.dark .position { color:#f2f2f2; }")
                .append(".rail.dark .chip { background:#6f6f6f; border-color:#b0b0b0; color:#ffffff; }")
                .append(".rail.dark .tag { background:#6f6f6f; }")
                .append(".rail.dark .bar-track { background:#8f968f; }")
                .append(".rail.dark .contact-list p { color:#ffffff; }");

        if (s.serif()) {
            sb.append(".page { font-family:'Lora', Georgia, 'Times New Roman', serif; }");
        }
        if ("impressive6".equals(s.design()) || "ambitious".equals(s.design())) {
            sb.append(".rail .name, .rail .name-big { font-size:17pt; }");
        }
        return sb.toString();
    }

    private String safeColor(String value) {
        if (StringUtils.hasText(value) && value.matches("^#[0-9A-Fa-f]{6}$")) {
            return value;
        }
        return "#0069DB";
    }

    private String text(String value) {
        return StringUtils.hasText(value) ? HtmlUtils.htmlEscape(value.trim(), "UTF-8") : "";
    }

    private String nl2br(String value) {
        return text(value).replace("\r\n", "\n").replace("\n", "<br/>");
    }
}



