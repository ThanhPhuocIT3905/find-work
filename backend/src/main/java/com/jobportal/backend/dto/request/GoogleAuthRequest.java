package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.Role;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoogleAuthRequest {

    @NotBlank(message = "Token Google không được để trống")
    private String token;

    // Vai trò đăng ký (ROLE_CANDIDATE hoặc ROLE_RECRUITER)
    private Role role;
}