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

    @Override
    public byte[] render(Cv cv) {
        String html = buildHtml(cv);
        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.useFont(fontSupplier("/fonts/NotoSans-Regular.ttf"), FONT_FAMILY, 400, FontStyle.NORMAL, true);
            builder.useFont(fontSupplier("/fonts/NotoSans-Bold.ttf"), FONT_FAMILY, 700, FontStyle.NORMAL, true);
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
        String accent = safeColor(cv.getAccentColor());
        String template = StringUtils.hasText(cv.getTemplateCode()) ? cv.getTemplateCode() : "modern";
        CvPersonalInfo info = cv.getPersonalInfo();

        StringBuilder sb = new StringBuilder(8192);
        sb.append("<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\"/>")
                .append("<style>")
                .append(css(accent, template))
                .append("</style></head><body><div class=\"page\">");

        appendHeader(sb, cv, info, accent, template);

        for (String section : sectionOrder(template)) {
            switch (section) {
                case "summary" -> appendSummary(sb, info);
                case "experience" -> appendExperiences(sb, cv.getExperiences());
                case "education" -> appendEducations(sb, cv.getEducations());
                case "projects" -> appendProjects(sb, cv.getProjects());
                case "skills" -> appendSkills(sb, cv.getSkills());
                default -> {
                }
            }
        }

        sb.append("</div></body></html>");
        return sb.toString();
    }

    private List<String> sectionOrder(String template) {
        return switch (template) {
            case "student" -> List.of("summary", "education", "experience", "projects", "skills");
            case "it" -> List.of("summary", "skills", "experience", "projects", "education");
            case "business" -> List.of("summary", "experience", "skills", "education", "projects");
            case "minimal" -> List.of("summary", "experience", "education", "projects", "skills");
            default -> List.of("summary", "experience", "education", "projects", "skills");
        };
    }

    private void appendHeader(StringBuilder sb, Cv cv, CvPersonalInfo info, String accent, String template) {
        String name = text(info != null ? info.getFullName() : null);
        if (!StringUtils.hasText(name)) {
            name = "Họ và tên";
        }
        String position = text(info != null && StringUtils.hasText(info.getDesiredPosition())
                ? info.getDesiredPosition()
                : cv.getTargetPosition());

        sb.append("<header class=\"header header-").append(template).append("\">");
        sb.append("<h1 class=\"name\">").append(name).append("</h1>");
        if (StringUtils.hasText(position)) {
            sb.append("<p class=\"position\">").append(position).append("</p>");
        }

        List<String> contacts = new ArrayList<>();
        if (info != null) {
            addContact(contacts, info.getPhone());
            addContact(contacts, info.getEmail());
            addContact(contacts, info.getAddress());
            addContact(contacts, info.getLinkedin());
            addContact(contacts, info.getWebsite());
        }
        if (!contacts.isEmpty()) {
            sb.append("<p class=\"contact\">");
            for (int i = 0; i < contacts.size(); i++) {
                if (i > 0) {
                    sb.append("<span class=\"sep\"> | </span>");
                }
                sb.append(contacts.get(i));
            }
            sb.append("</p>");
        }
        sb.append("</header>");
    }

    private void addContact(List<String> contacts, String value) {
        if (StringUtils.hasText(value)) {
            contacts.add(text(value));
        }
    }

    private void appendSummary(StringBuilder sb, CvPersonalInfo info) {
        if (info == null || !StringUtils.hasText(info.getSummary())) {
            return;
        }
        sectionStart(sb, "Giới thiệu bản thân");
        sb.append("<p class=\"summary\">").append(nl2br(info.getSummary())).append("</p>");
        sectionEnd(sb);
    }

    private void appendExperiences(StringBuilder sb, List<CvExperience> items) {
        if (items == null || items.isEmpty()) {
            return;
        }
        sectionStart(sb, "Kinh nghiệm làm việc");
        for (CvExperience item : items) {
            String title = text(item.getPosition());
            String company = text(item.getCompany());
            sb.append("<div class=\"item\">");
            sb.append("<table class=\"item-head\"><tr><td class=\"item-title\">");
            if (StringUtils.hasText(title)) {
                sb.append("<strong>").append(title).append("</strong>");
            }
            if (StringUtils.hasText(company)) {
                if (StringUtils.hasText(title)) {
                    sb.append(" — ");
                }
                sb.append(company);
            }
            sb.append("</td><td class=\"item-date\">").append(dateRange(item.getStartDate(), item.getEndDate(), item.getCurrent())).append("</td></tr></table>");
            if (StringUtils.hasText(item.getDescription())) {
                sb.append("<div class=\"desc\">").append(nl2br(item.getDescription())).append("</div>");
            }
            sb.append("</div>");
        }
        sectionEnd(sb);
    }

    private void appendEducations(StringBuilder sb, List<CvEducation> items) {
        if (items == null || items.isEmpty()) {
            return;
        }
        sectionStart(sb, "Học vấn");
        for (CvEducation item : items) {
            sb.append("<div class=\"item\">");
            sb.append("<table class=\"item-head\"><tr><td class=\"item-title\"><strong>")
                    .append(text(item.getSchool())).append("</strong>");
            String degree = text(item.getDegree());
            String major = text(item.getMajor());
            if (StringUtils.hasText(degree) || StringUtils.hasText(major)) {
                sb.append("<span class=\"muted\">");
                if (StringUtils.hasText(degree)) {
                    sb.append(" — ").append(degree);
                }
                if (StringUtils.hasText(major)) {
                    sb.append(" · ").append(major);
                }
                sb.append("</span>");
            }
            sb.append("</td><td class=\"item-date\">").append(dateRange(item.getStartDate(), item.getEndDate(), false)).append("</td></tr></table>");
            if (StringUtils.hasText(item.getDescription())) {
                sb.append("<div class=\"desc\">").append(nl2br(item.getDescription())).append("</div>");
            }
            sb.append("</div>");
        }
        sectionEnd(sb);
    }

    private void appendProjects(StringBuilder sb, List<CvProject> items) {
        if (items == null || items.isEmpty()) {
            return;
        }
        sectionStart(sb, "Dự án");
        for (CvProject item : items) {
            sb.append("<div class=\"item\">");
            sb.append("<table class=\"item-head\"><tr><td class=\"item-title\"><strong>")
                    .append(text(item.getName())).append("</strong>");
            if (StringUtils.hasText(item.getRole())) {
                sb.append("<span class=\"muted\"> — ").append(text(item.getRole())).append("</span>");
            }
            sb.append("</td><td class=\"item-date\">")
                    .append(dateRange(item.getStartDate(), item.getEndDate(), false)).append("</td></tr></table>");
            if (StringUtils.hasText(item.getTechnologies())) {
                sb.append("<p class=\"tech\">Công nghệ: ").append(text(item.getTechnologies())).append("</p>");
            }
            if (StringUtils.hasText(item.getDescription())) {
                sb.append("<div class=\"desc\">").append(nl2br(item.getDescription())).append("</div>");
            }
            if (StringUtils.hasText(item.getLink())) {
                sb.append("<p class=\"link\">").append(text(item.getLink())).append("</p>");
            }
            sb.append("</div>");
        }
        sectionEnd(sb);
    }

    private void appendSkills(StringBuilder sb, List<CvSkill> items) {
        if (items == null || items.isEmpty()) {
            return;
        }
        List<CvSkill> technical = items.stream()
                .filter(s -> !"soft".equalsIgnoreCase(s.getCategory()))
                .toList();
        List<CvSkill> soft = items.stream()
                .filter(s -> "soft".equalsIgnoreCase(s.getCategory()))
                .toList();

        sectionStart(sb, "Kỹ năng");
        appendSkillGroup(sb, "Chuyên môn", technical);
        appendSkillGroup(sb, "Kỹ năng mềm", soft);
        sectionEnd(sb);
    }

    private void appendSkillGroup(StringBuilder sb, String label, List<CvSkill> skills) {
        if (skills.isEmpty()) {
            return;
        }
        sb.append("<p class=\"skill-label\">").append(label).append("</p><p class=\"skills\">");
        for (int i = 0; i < skills.size(); i++) {
            if (i > 0) {
                sb.append(" ");
            }
            CvSkill skill = skills.get(i);
            sb.append("<span class=\"chip\">").append(text(skill.getName()));
            if (StringUtils.hasText(skill.getLevel())) {
                sb.append(" · ").append(text(skill.getLevel()));
            }
            sb.append("</span>");
        }
        sb.append("</p>");
    }

    private void sectionStart(StringBuilder sb, String title) {
        sb.append("<section class=\"section\"><h2>").append(title).append("</h2>");
    }

    private void sectionEnd(StringBuilder sb) {
        sb.append("</section>");
    }

    private String dateRange(String start, String end, Boolean current) {
        String s = text(start);
        String e = Boolean.TRUE.equals(current) ? "Hiện tại" : text(end);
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

    private String css(String accent, String template) {
        String headerBg = switch (template) {
            case "modern", "it" -> accent;
            case "professional" -> "#ffffff";
            case "business" -> "#fff7ed";
            default -> "#ffffff";
        };
        String headerColor = switch (template) {
            case "modern", "it" -> "#ffffff";
            default -> "#111827";
        };
        String headerBorder = switch (template) {
            case "professional" -> "border-left: 6pt solid " + accent + "; padding-left: 14pt;";
            case "business" -> "border-bottom: 2pt solid " + accent + ";";
            default -> "border-bottom: 1pt solid #e5e7eb;";
        };
        return """
                @page { size: A4; margin: 0; }
                * { box-sizing: border-box; }
                body { margin: 0; font-family: 'Noto Sans'; color: #1f2937; font-size: 10pt; line-height: 1.5; }
                .page { padding: 30pt 34pt 34pt; }
                .header { background: %s; color: %s; padding: 18pt 18pt 16pt; margin-bottom: 16pt; %s }
                .name { margin: 0; font-size: 23pt; font-weight: 700; letter-spacing: -0.3pt; color: inherit; }
                .position { margin: 4pt 0 0; font-size: 11.5pt; font-weight: 700; opacity: 0.95; }
                .contact { margin: 8pt 0 0; font-size: 8.8pt; opacity: 0.95; }
                .sep { opacity: 0.55; }
                .section { margin-top: 14pt; }
                .section h2 { margin: 0 0 7pt; font-size: 11.5pt; font-weight: 700; color: %s; text-transform: uppercase; letter-spacing: 0.4pt; border-bottom: 1.2pt solid %s; padding-bottom: 3pt; }
                .item { margin-bottom: 9pt; }
                .item-head { width: 100%%; border-collapse: collapse; }
                .item-title { font-size: 10.3pt; vertical-align: top; padding: 0; }
                .item-date { font-size: 8.8pt; color: #6b7280; text-align: right; white-space: nowrap; vertical-align: top; padding: 0 0 0 10pt; }
                .muted { color: #6b7280; font-weight: 400; }
                .desc { margin-top: 3pt; white-space: normal; }
                .tech, .link { margin: 3pt 0 0; font-size: 8.8pt; color: #4b5563; }
                .summary { margin: 0; }
                .skill-label { margin: 0 0 3pt; font-weight: 700; font-size: 9.2pt; color: #374151; }
                .skills { margin: 0 0 6pt; }
                .chip { display: inline-block; background: #f1f5f9; border: 0.6pt solid #e2e8f0; border-radius: 3pt; padding: 1.5pt 5pt; margin: 0 3pt 3pt 0; font-size: 8.8pt; }
                """.formatted(headerBg, headerColor, headerBorder, accent, accent);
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
