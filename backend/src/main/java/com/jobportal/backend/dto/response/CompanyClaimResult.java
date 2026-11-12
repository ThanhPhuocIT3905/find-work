package com.jobportal.backend.dto.response;

/**
 * Kết quả gửi yêu cầu nhận công ty.
 *
 * @param status {@code CLAIMED} nếu được duyệt ngay do khớp tên miền email,
 *               {@code PENDING} nếu đang chờ admin duyệt
 */
public record CompanyClaimResult(
        String status,
        String message,
        CompanyResponse company
) {
    public static CompanyClaimResult claimed(String message, CompanyResponse company) {
        return new CompanyClaimResult("CLAIMED", message, company);
    }

    public static CompanyClaimResult pending(String message, CompanyResponse company) {
        return new CompanyClaimResult("PENDING", message, company);
    }
}
