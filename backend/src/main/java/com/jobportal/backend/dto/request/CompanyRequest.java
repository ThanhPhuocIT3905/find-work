package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CompanyRequest(
        @NotBlank(message = "Tên công ty không được để trống")
        @Size(max = 150, message = "Tên công ty tối đa 150 ký tự")
        String name,

        String logoUrl,
        String website,
        String description,

        @Size(max = 150, message = "Địa điểm tối đa 150 ký tự")
        String location,

        @Size(max = 150, message = "Lĩnh vực hoạt động tối đa 150 ký tự")
        String industry,

        @Pattern(
                regexp = "^$|^[0-9][0-9\\-\\s]{8,19}$",
                message = "Mã số thuế chỉ gồm chữ số, dấu gạch ngang và khoảng trắng (10-20 ký tự)"
        )
        String taxCode,

        @Size(max = 100, message = "Mục [Số điện thoại]: Tối đa 100 ký tự")
        String phone,

        @Size(max = 255, message = "Mục [Email doanh nghiệp]: Tối đa 255 ký tự")
        String email,

        @Size(max = 50, message = "Quy mô nhân sự tối đa 50 ký tự")
        String companySize,

        Integer foundedYear,

        String culture,

        String benefits,

        String bannerUrl
) {}
