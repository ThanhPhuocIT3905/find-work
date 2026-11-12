package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.ChangePasswordRequest;
import com.jobportal.backend.dto.request.GoogleAuthRequest;
import com.jobportal.backend.dto.request.LoginRequest;
import com.jobportal.backend.dto.request.RegisterRequest;
import com.jobportal.backend.dto.request.UpdateProfileRequest;
import com.jobportal.backend.dto.response.AuthResponse;
import com.jobportal.backend.dto.response.UserResponse;

import java.security.Principal;

public interface AuthService {
    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse loginWithGoogle(GoogleAuthRequest request);

    UserResponse getCurrentUser(Principal principal);

    UserResponse updateCurrentUser(UpdateProfileRequest request, Principal principal);

    void changePassword(ChangePasswordRequest request, Principal principal);
}
