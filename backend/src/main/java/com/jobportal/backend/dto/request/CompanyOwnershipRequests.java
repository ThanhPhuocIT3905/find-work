package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/** Dữ liệu cho các thao tác admin gán chủ sở hữu / recruiter nhận công ty. */
public final class CompanyOwnershipRequests {

    private CompanyOwnershipRequests() {
    }

    /** Admin gán công ty cho một tài khoản nhà tuyển dụng theo email. */
    public record AssignOwnerRequest(
            @NotBlank(message = "Vui lòng nhập email nhà tuyển dụng")
            @Email(message = "Email không hợp lệ")
            String email
    ) {
    }

    /** Nhà tuyển dụng gửi yêu cầu nhận một công ty chưa có chủ sở hữu. */
    public record ClaimCompanyRequest(
            @NotNull(message = "Vui lòng chọn công ty")
            UUID companyId,
            String website
    ) {
    }
}
