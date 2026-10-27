package com.jobportal.backend.dto.request;

import com.jobportal.backend.entity.Role;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @Size(max = 20, message = "Phone number must be at most 20 characters long")
    private String phone;

    @NotNull(message = "Role is required (ROLE_CANDIDATE or ROLE_RECRUITER)")
    private Role role;
}
