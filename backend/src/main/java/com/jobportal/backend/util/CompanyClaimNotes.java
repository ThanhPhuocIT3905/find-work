package com.jobportal.backend.util;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/**
 * Lưu yêu cầu nhận quyền sở hữu công ty (claim) tạm thời trong cột
 * {@code companies.verification_note}.
 *
 * <p>Định dạng: {@code [CLAIM_REQUEST]|userId|email|website|requestedAtEpochMillis}.
 * Cách này tránh phải thêm bảng/cột mới, trong khi vẫn đủ dữ liệu để admin duyệt
 * hoặc từ chối yêu cầu.</p>
 */
public final class CompanyClaimNotes {

    private static final String PREFIX = "[CLAIM_REQUEST]";

    private CompanyClaimNotes() {
    }

    public record Claim(UUID userId, String email, String website, Instant requestedAt) {
    }

    public static String prefix() {
        return PREFIX;
    }

    public static String encode(Claim claim) {
        return PREFIX
                + "|" + claim.userId()
                + "|" + nullToEmpty(claim.email())
                + "|" + nullToEmpty(claim.website())
                + "|" + claim.requestedAt().toEpochMilli();
    }

    public static boolean isClaim(String note) {
        return note != null && note.startsWith(PREFIX);
    }

    public static Optional<Claim> parse(String note) {
        if (!isClaim(note)) {
            return Optional.empty();
        }
        String[] parts = note.split("\\|", -1);
        if (parts.length < 5) {
            return Optional.empty();
        }
        try {
            UUID userId = UUID.fromString(parts[1]);
            Instant requestedAt = Instant.ofEpochMilli(Long.parseLong(parts[4]));
            return Optional.of(new Claim(userId, parts[2], parts[3], requestedAt));
        } catch (RuntimeException ex) {
            return Optional.empty();
        }
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value.replace("|", " ");
    }
}
