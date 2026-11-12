package com.jobportal.backend.util;

import org.springframework.util.StringUtils;

import java.net.URI;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Đối chiếu tên miền email của nhà tuyển dụng với website công ty.
 *
 * <p>Dùng để tự động duyệt yêu cầu nhận công ty (claim) khi nhà tuyển dụng
 * đăng ký bằng email doanh nghiệp trùng với tên miền website công ty.</p>
 */
public final class CompanyDomains {

    /** Các tên miền email cá nhân, không dùng để xác minh quyền sở hữu công ty. */
    private static final Set<String> FREE_EMAIL_DOMAINS = Set.of(
            "gmail.com", "googlemail.com",
            "yahoo.com", "yahoo.com.vn", "ymail.com",
            "hotmail.com", "outlook.com", "live.com", "msn.com",
            "icloud.com", "me.com", "mac.com",
            "proton.me", "protonmail.com",
            "aol.com", "mail.com", "gmx.com", "gmx.net",
            "yandex.com", "zoho.com",
            "example.com"
    );

    private static final Pattern EMAIL_TOKEN_PATTERN =
            Pattern.compile("[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}");

    private CompanyDomains() {
    }

    /**
     * Tách và chuẩn hóa danh sách email từ một chuỗi có thể chứa 1 hoặc nhiều email
     * (ngăn cách bởi dấu phẩy, chấm phẩy, gạch ngang " - ", gạch chéo "/" hoặc khoảng trắng).
     * Nếu có token không phải email hợp lệ, ném IllegalArgumentException chỉ rõ token lỗi.
     */
    public static List<String> parseAndValidateEmails(String raw, String fieldLabel) {
        if (!StringUtils.hasText(raw)) {
            return List.of();
        }
        // Tách theo các dấu phân cách phổ biến: ",", ";", "|", "/", hoặc " - "
        String[] parts = raw.trim().split("\\s*(?:[,;|/]|\\s+-\\s+)\\s*");
        Set<String> normalized = new LinkedHashSet<>();
        for (String part : parts) {
            String token = part.trim();
            if (token.isEmpty()) {
                continue;
            }
            // Trường hợp người dùng nhập 2 email cách nhau bằng khoảng trắng
            Matcher matcher = EMAIL_TOKEN_PATTERN.matcher(token);
            List<String> foundInPart = new ArrayList<>();
            while (matcher.find()) {
                foundInPart.add(matcher.group().toLowerCase(Locale.ROOT));
            }
            String leftover = matcher.replaceAll("").replaceAll("[\\s()\\[\\]<>\"'-]", "");
            if (foundInPart.isEmpty() || !leftover.isEmpty()) {
                throw new IllegalArgumentException(
                        "Mục [" + fieldLabel + "]: Giá trị \"" + token
                                + "\" không đúng định dạng email (ví dụ hợp lệ: hr@congty.vn hoặc hr@congty.vn, info@congty.vn).");
            }
            normalized.addAll(foundInPart);
        }
        return List.copyOf(normalized);
    }

    /** Chuẩn hóa chuỗi chứa 1 hoặc nhiều email về dạng chuẩn ngăn cách bằng ", ". */
    public static String normalizeEmailList(String raw, String fieldLabel) {
        List<String> emails = parseAndValidateEmails(raw, fieldLabel);
        if (emails.isEmpty()) {
            return null;
        }
        return String.join(", ", emails);
    }

    /** Trích xuất tất cả email hợp lệ xuất hiện trong chuỗi (không ném lỗi). */
    public static List<String> extractEmails(String raw) {
        if (!StringUtils.hasText(raw)) {
            return List.of();
        }
        Matcher matcher = EMAIL_TOKEN_PATTERN.matcher(raw);
        Set<String> result = new LinkedHashSet<>();
        while (matcher.find()) {
            result.add(matcher.group().toLowerCase(Locale.ROOT));
        }
        return List.copyOf(result);
    }

    /** Lấy phần tên miền sau dấu {@code @}, viết thường. */
    public static String emailDomain(String email) {
        if (!StringUtils.hasText(email)) {
            return "";
        }
        List<String> extracted = extractEmails(email);
        String target = extracted.isEmpty() ? email.trim() : extracted.get(0);
        int at = target.lastIndexOf('@');
        if (at < 0 || at == target.length() - 1) {
            return "";
        }
        return target.substring(at + 1).trim().toLowerCase(Locale.ROOT);
    }

    /**
     * Kiểm tra xem email của nhà tuyển dụng có cùng tên miền doanh nghiệp với BẤT KỲ email nào
     * trong danh sách email của công ty hay không (bỏ qua các tên miền miễn phí như gmail.com).
     */
    public static boolean matchesAnyCompanyEmailDomain(String recruiterEmail, String companyEmailsRaw) {
        String recruiterDomain = emailDomain(recruiterEmail);
        if (isFreeEmailDomain(recruiterDomain)) {
            return false;
        }
        for (String companyEmail : extractEmails(companyEmailsRaw)) {
            String domain = emailDomain(companyEmail);
            if (!isFreeEmailDomain(domain) && recruiterDomain.equals(domain)) {
                return true;
            }
        }
        return false;
    }

    /** Lấy host của website, bỏ tiền tố {@code www.}. */
    public static String websiteHost(String website) {
        if (!StringUtils.hasText(website)) {
            return "";
        }
        String value = website.trim();
        if (!value.contains("://")) {
            value = "https://" + value;
        }
        try {
            String host = URI.create(value).getHost();
            if (!StringUtils.hasText(host)) {
                return "";
            }
            host = host.toLowerCase(Locale.ROOT);
            return host.startsWith("www.") ? host.substring(4) : host;
        } catch (RuntimeException ex) {
            return "";
        }
    }

    public static boolean isFreeEmailDomain(String domain) {
        return !StringUtils.hasText(domain) || FREE_EMAIL_DOMAINS.contains(domain);
    }

    /**
     * Email doanh nghiệp khớp website khi host trùng tên miền hoặc là tên miền con.
     * Ví dụ: {@code hr@fpt.com.vn} khớp {@code https://careers.fpt.com.vn}.
     */
    public static boolean matches(String email, String website) {
        String domain = emailDomain(email);
        if (isFreeEmailDomain(domain)) {
            return false;
        }
        String host = websiteHost(website);
        if (!StringUtils.hasText(host)) {
            return false;
        }
        return host.equals(domain)
                || host.endsWith("." + domain)
                || domain.endsWith("." + host);
    }
}
