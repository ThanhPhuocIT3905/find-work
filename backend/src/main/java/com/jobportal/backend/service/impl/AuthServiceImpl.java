package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.GoogleAuthRequest;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;
import java.util.Map;
import java.util.UUID;
import com.jobportal.backend.dto.request.ChangePasswordRequest;
import com.jobportal.backend.dto.request.LoginRequest;
import com.jobportal.backend.dto.request.RegisterRequest;
import com.jobportal.backend.dto.request.UpdateProfileRequest;
import com.jobportal.backend.dto.response.AuthResponse;
import com.jobportal.backend.dto.response.UserResponse;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.entity.UserStatus;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.exception.UnauthorizedException;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.security.JwtUtils;
import com.jobportal.backend.service.AuthService;
import com.jobportal.backend.util.MediaUrls;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email này đã được sử dụng: " + normalizedEmail);
        }

        // Không cho phép đăng ký trực tiếp quyền ADMIN qua API public
        Role assignedRole = request.getRole() == null || request.getRole() == Role.ROLE_ADMIN
                ? Role.ROLE_CANDIDATE
                : request.getRole();

        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(StringUtils.hasText(request.getPhone()) ? request.getPhone().trim() : null)
                .role(assignedRole)
                .status(UserStatus.ACTIVE)
                .build();

        // Flush để @CreationTimestamp được gán trước khi trả về AuthResponse
        User savedUser = userRepository.saveAndFlush(user);

        String token = jwtUtils.generateTokenFromUsername(savedUser.getEmail());

        return AuthResponse.builder()
                .accessToken(token)
                .user(mapToUserResponse(savedUser))
                .build();
    }

    // Phương thức đăng nhập xác thực người dùng và tạo token JWT
    @Override
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtUtils.generateToken(authentication);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));

        return AuthResponse.builder()
                .accessToken(token)
                .user(mapToUserResponse(user))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Principal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Vui lòng đăng nhập để tiếp tục");
        }
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));
        return mapToUserResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateCurrentUser(UpdateProfileRequest request, Principal principal) {
        User user = getUser(principal);

        user.setFullName(request.fullName().trim());
        user.setPhone(StringUtils.hasText(request.phone()) ? request.phone().trim() : null);
        if (request.avatarUrl() != null) {
            user.setAvatarUrl(StringUtils.hasText(request.avatarUrl())
                    ? MediaUrls.normalize(request.avatarUrl().trim())
                    : null);
        }

        User saved = userRepository.save(user);
        return mapToUserResponse(saved);
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request, Principal principal) {
        User user = getUser(principal);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Vui lòng đăng nhập để tiếp tục");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(MediaUrls.normalize(user.getAvatarUrl()))
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }

    @Override
    @Transactional
    public AuthResponse loginWithGoogle(GoogleAuthRequest request) {
        // 1. Xác thực token với máy chủ Google và lấy thông tin người dùng
        String googleUserInfoUrl = "https://www.googleapis.com/oauth2/v3/userinfo";
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(request.getToken());
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        Map<String, Object> googleUser;
        try {
            ResponseEntity<Map> response = restTemplate.exchange(
                    googleUserInfoUrl,
                    HttpMethod.GET,
                    entity,
                    Map.class);
            googleUser = response.getBody();
        } catch (Exception e) {
            throw new IllegalArgumentException("Token Google không hợp lệ hoặc đã hết hạn");
        }

        if (googleUser == null || !googleUser.containsKey("email")) {
            throw new IllegalArgumentException("Không thể lấy thông tin email từ Google");
        }

        String email = ((String) googleUser.get("email")).toLowerCase().trim();
        String name = (String) googleUser.get("name");
        String picture = (String) googleUser.get("picture");

        // 2. Tìm kiếm người dùng trong cơ sở dữ liệu
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            // Người dùng mới -> Tự động đăng ký
            Role assignedRole = request.getRole() == null || request.getRole() == Role.ROLE_ADMIN
                    ? Role.ROLE_CANDIDATE
                    : request.getRole();

            user = User.builder()
                    .email(email)
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .fullName(name != null && !name.isBlank() ? name.trim() : "Người dùng Google")
                    .avatarUrl(picture)
                    .role(assignedRole)
                    .status(UserStatus.ACTIVE)
                    .build();

            user = userRepository.saveAndFlush(user);
        } else {
            // Đã có tài khoản -> Cập nhật avatar nếu trước đó chưa có
            if (user.getAvatarUrl() == null && picture != null) {
                user.setAvatarUrl(picture);
                user = userRepository.save(user);
            }
        }

        if (user.getStatus() == UserStatus.INACTIVE || user.getStatus() == UserStatus.BANNED) {
            throw new IllegalArgumentException("Tài khoản này đã bị khóa hoặc ngừng hoạt động");
        }

        // 3. Tạo JWT token của FindWork
        String appToken = jwtUtils.generateTokenFromUsername(user.getEmail());

        return AuthResponse.builder()
                .accessToken(appToken)
                .user(mapToUserResponse(user))
                .build();
    }
}
