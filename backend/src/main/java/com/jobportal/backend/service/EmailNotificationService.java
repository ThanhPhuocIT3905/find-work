package com.jobportal.backend.service;

import tools.jackson.databind.ObjectMapper;
import com.jobportal.backend.entity.Interview;
import com.jobportal.backend.entity.InterviewMode;
import com.jobportal.backend.util.CompanyDomains;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Dịch vụ gửi email thông báo tự động của FindWork.
 * Hỗ trợ đồng thời:
 * 1. Brevo HTTP API (BREVO_API_KEY) — Miễn phí 300 email/ngày, chỉ cần xác thực Gmail cá nhân (không bắt buộc mua tên miền riêng).
 * 2. Resend HTTP API (RESEND_API_KEY) — Miễn phí 100 email/ngày (3.000/tháng), phù hợp khi đã trỏ tên miền riêng (ví dụ findworkvn.viuphuthien.id.vn).
 * Nếu chưa cấu hình API key, hệ thống ghi log chi tiết nội dung email để kiểm tra mà không làm gián đoạn luồng nghiệp vụ.
 */
@Service
@Slf4j
public class EmailNotificationService {

    private static final DateTimeFormatter VN_DATE_TIME =
            DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${app.mail.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.mail.brevo-api-key:}")
    private String brevoApiKey;

    @Value("${app.mail.from-email:no-reply@findworkvn.viuphuthien.id.vn}")
    private String fromEmail;

    @Value("${app.mail.from-name:FindWork Tuyển dụng}")
    private String fromName;

    @Value("${app.mail.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    public boolean isConfigured() {
        return StringUtils.hasText(brevoApiKey) || StringUtils.hasText(resendApiKey);
    }

    public void sendEmailAsync(String rawRecipientEmail, String subject, String htmlBody) {
        List<String> recipients = CompanyDomains.extractEmails(rawRecipientEmail);
        if (recipients.isEmpty()) {
            return;
        }
        CompletableFuture.runAsync(() -> {
            for (String to : recipients) {
                sendSingleEmail(to, subject, htmlBody);
            }
        });
    }

    public void sendInterviewScheduledEmail(Interview interview, boolean isUpdate) {
        var app = interview.getApplication();
        var candidate = app.getUser();
        var job = app.getJob();
        var company = job.getCompany();

        String timeStr = VN_DATE_TIME.format(interview.getScheduledAt());
        String modeStr = interview.getMode() == InterviewMode.ONLINE ? "Trực tuyến (Online)" : "Trực tiếp tại văn phòng (Onsite)";
        String locationOrLink = interview.getMode() == InterviewMode.ONLINE
                ? (StringUtils.hasText(interview.getMeetingLink()) ? interview.getMeetingLink() : "Đang cập nhật link họp")
                : (StringUtils.hasText(interview.getLocation()) ? interview.getLocation() : company.getLocation());

        String subject = (isUpdate ? "[FindWork] Cập nhật lịch phỏng vấn: " : "[FindWork] Thư mời phỏng vấn: ")
                + job.getTitle() + " - " + company.getName();

        String actionUrl = frontendUrl.replaceAll("/+$", "") + "/candidate/applications";

        String html = buildEmailLayout(
                isUpdate ? "Lịch phỏng vấn của bạn vừa được cập nhật" : "Chúc mừng! Bạn có lịch hẹn phỏng vấn mới",
                "<p>Xin chào <strong>" + escapeHtml(candidate.getFullName()) + "</strong>,</p>"
                        + "<p>Nhà tuyển dụng <strong>" + escapeHtml(company.getName()) + "</strong> vừa "
                        + (isUpdate ? "cập nhật lịch phỏng vấn" : "lên lịch phỏng vấn")
                        + " cho hồ sơ ứng tuyển vị trí <strong>" + escapeHtml(job.getTitle()) + "</strong> của bạn.</p>"
                        + "<div style='background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;'>"
                        + "<p style='margin:6px 0;'><strong>🕒 Thời gian:</strong> " + escapeHtml(timeStr) + " (" + interview.getDurationMinutes() + " phút)</p>"
                        + "<p style='margin:6px 0;'><strong>📍 Hình thức:</strong> " + escapeHtml(modeStr) + "</p>"
                        + "<p style='margin:6px 0;'><strong>" + (interview.getMode() == InterviewMode.ONLINE ? "🔗 Link tham gia:" : "🏢 Địa điểm:") + "</strong> "
                        + escapeHtml(locationOrLink != null ? locationOrLink : "Trao đổi trực tiếp") + "</p>"
                        + (StringUtils.hasText(interview.getInterviewerName())
                        ? "<p style='margin:6px 0;'><strong>👤 Người phỏng vấn:</strong> " + escapeHtml(interview.getInterviewerName()) + "</p>"
                        : "")
                        + (StringUtils.hasText(interview.getNotes())
                        ? "<p style='margin:6px 0;'><strong>📝 Ghi chú từ HR:</strong> " + escapeHtml(interview.getNotes()) + "</p>"
                        : "")
                        + "</div>"
                        + "<p>Vui lòng có mặt đúng giờ và kiểm tra chi tiết trên hệ thống FindWork.</p>",
                "Xem chi tiết lịch phỏng vấn",
                actionUrl
        );

        sendEmailAsync(candidate.getEmail(), subject, html);
    }

    public void sendNotificationEmail(String toEmail, String recipientName, String title, String message, String targetPath) {
        if (!StringUtils.hasText(toEmail)) {
            return;
        }
        String actionUrl = frontendUrl.replaceAll("/+$", "")
                + (StringUtils.hasText(targetPath) ? (targetPath.startsWith("/") ? targetPath : "/" + targetPath) : "");
        String html = buildEmailLayout(
                title,
                "<p>Xin chào <strong>" + escapeHtml(recipientName != null ? recipientName : "bạn") + "</strong>,</p>"
                        + "<p style='line-height:1.6;'>" + escapeHtml(message) + "</p>",
                "Xem trên FindWork",
                actionUrl
        );
        sendEmailAsync(toEmail, "[FindWork] " + title, html);
    }

    private void sendSingleEmail(String toEmail, String subject, String htmlBody) {
        try {
            if (StringUtils.hasText(brevoApiKey)) {
                sendViaBrevo(toEmail, subject, htmlBody);
                return;
            }
            if (StringUtils.hasText(resendApiKey)) {
                sendViaResend(toEmail, subject, htmlBody);
                return;
            }
            log.info("[Email Preview - Chưa cấu hình BREVO_API_KEY / RESEND_API_KEY] To: {} | Subject: {}", toEmail, subject);
        } catch (Exception ex) {
            log.warn("Không thể gửi email tới {}: {}", toEmail, ex.getMessage());
        }
    }

    private void sendViaBrevo(String toEmail, String subject, String htmlBody) throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sender", Map.of("name", fromName, "email", fromEmail));
        payload.put("to", List.of(Map.of("email", toEmail)));
        payload.put("subject", subject);
        payload.put("htmlContent", htmlBody);

        String body = objectMapper.writeValueAsString(payload);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                .timeout(Duration.ofSeconds(15))
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .header("api-key", brevoApiKey.trim())
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            log.info("Đã gửi email qua Brevo tới {}", toEmail);
        } else {
            log.warn("Brevo trả về mã {} khi gửi tới {}: {}", response.statusCode(), toEmail, response.body());
        }
    }

    private void sendViaResend(String toEmail, String subject, String htmlBody) throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("from", fromName + " <" + fromEmail + ">");
        payload.put("to", List.of(toEmail));
        payload.put("subject", subject);
        payload.put("html", htmlBody);

        String body = objectMapper.writeValueAsString(payload);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.resend.com/emails"))
                .timeout(Duration.ofSeconds(15))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + resendApiKey.trim())
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            log.info("Đã gửi email qua Resend tới {}", toEmail);
        } else {
            log.warn("Resend trả về mã {} khi gửi tới {}: {}", response.statusCode(), toEmail, response.body());
        }
    }

    private String buildEmailLayout(String heading, String contentHtml, String ctaLabel, String ctaUrl) {
        return """
                <div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;color:#0f172a;">
                  <div style="background:linear-gradient(135deg,#0866d9,#0284c7);padding:20px 24px;color:#ffffff;">
                    <div style="font-size:18px;font-weight:800;letter-spacing:-0.02em;">FindWork</div>
                    <div style="font-size:12px;opacity:0.9;margin-top:2px;">Nền tảng tuyển dụng & phát triển sự nghiệp thông minh</div>
                  </div>
                  <div style="padding:24px;">
                    <h2 style="margin:0 0 14px;font-size:18px;color:#0f172a;">%s</h2>
                    <div style="font-size:14px;color:#334155;line-height:1.6;">%s</div>
                    <div style="margin-top:22px;">
                      <a href="%s" style="display:inline-block;background:#0866d9;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:10px 20px;border-radius:10px;">%s</a>
                    </div>
                  </div>
                  <div style="background:#f8fafc;padding:14px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                    Email này được gửi tự động từ hệ thống FindWork.
                  </div>
                </div>
                """.formatted(escapeHtml(heading), contentHtml, ctaUrl, escapeHtml(ctaLabel));
    }

    private static String escapeHtml(String input) {
        if (input == null) return "";
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
