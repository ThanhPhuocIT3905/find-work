package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;
import java.util.List;

public record SeekerProfileRequest(
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự")
        String fullName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
        String phone,

        @Size(max = 150, message = "Chức danh tối đa 150 ký tự")
        String title,

        String bio,
        String resumeUrl,
        List<String> skills
) {}
