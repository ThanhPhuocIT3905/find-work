package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.UserStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class UserResponse {
    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private String avatarUrl;
    private Role role;
    private UserStatus status;
    private Instant createdAt;
}
