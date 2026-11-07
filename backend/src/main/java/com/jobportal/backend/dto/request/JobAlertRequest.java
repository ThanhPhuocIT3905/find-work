package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record JobAlertRequest(
        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không hợp lệ")
        @Size(max = 150, message = "Email tối đa 150 ký tự")
        String email,

        @Size(max = 200, message = "Từ khóa tối đa 200 ký tự")
        String keyword,

        @Size(max = 150, message = "Địa điểm tối đa 150 ký tự")
        String location,

        @Size(max = 100, message = "Ngành nghề tối đa 100 ký tự")
        String category
) {}
