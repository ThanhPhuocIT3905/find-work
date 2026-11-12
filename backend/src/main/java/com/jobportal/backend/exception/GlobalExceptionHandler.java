package com.jobportal.backend.exception;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@RestControllerAdvice
@RequiredArgsConstructor
@Slf4j
public class GlobalExceptionHandler {

    private final MessageSource messageSource;

    private String msg(String key, Object... args) {
        return messageSource.getMessage(key, args, key, LocaleContextHolder.getLocale());
    }

    private static final Map<String, String> FIELD_LABELS = Map.ofEntries(
            Map.entry("title", "Tiêu đề tin tuyển dụng"),
            Map.entry("description", "Mô tả công việc / Giới thiệu"),
            Map.entry("companyId", "Công ty trong hệ thống"),
            Map.entry("company_id", "Công ty trong hệ thống"),
            Map.entry("companyName", "Tên công ty"),
            Map.entry("name", "Tên doanh nghiệp"),
            Map.entry("location", "Địa điểm"),
            Map.entry("workMode", "Hình thức làm việc"),
            Map.entry("work_mode", "Hình thức làm việc"),
            Map.entry("level", "Cấp bậc"),
            Map.entry("experience", "Kinh nghiệm"),
            Map.entry("education", "Học vấn"),
            Map.entry("category", "Ngành nghề"),
            Map.entry("salaryMin", "Lương tối thiểu"),
            Map.entry("salary_min", "Lương tối thiểu"),
            Map.entry("salaryMax", "Lương tối đa"),
            Map.entry("salary_max", "Lương tối đa"),
            Map.entry("requirements", "Yêu cầu ứng viên"),
            Map.entry("benefits", "Phúc lợi"),
            Map.entry("skills", "Kỹ năng"),
            Map.entry("website", "Website"),
            Map.entry("industry", "Lĩnh vực"),
            Map.entry("taxCode", "Mã số thuế"),
            Map.entry("tax_code", "Mã số thuế"),
            Map.entry("phone", "Số điện thoại"),
            Map.entry("email", "Email"),
            Map.entry("companySize", "Quy mô nhân sự"),
            Map.entry("company_size", "Quy mô nhân sự"),
            Map.entry("foundedYear", "Năm thành lập"),
            Map.entry("founded_year", "Năm thành lập"),
            Map.entry("logoUrl", "Logo URL"),
            Map.entry("logo_url", "Logo URL"),
            Map.entry("bannerUrl", "Ảnh bìa URL"),
            Map.entry("banner_url", "Ảnh bìa URL"),
            Map.entry("fullName", "Họ và tên"),
            Map.entry("full_name", "Họ và tên"),
            Map.entry("user_id", "Tài khoản sở hữu")
    );

    private static String labelForField(String field) {
        if (field == null) return "Dữ liệu";
        return FIELD_LABELS.getOrDefault(field, field);
    }

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status,
            String error,
            String message,
            HttpServletRequest request
    ) {
        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status", status.value());
        body.put("error", error);
        body.put("message", message);
        if (request != null) {
            body.put("path", request.getRequestURI());
        }
        return ResponseEntity.status(status).body(body);
    }

    @ExceptionHandler(AiUnavailableException.class)
    public ResponseEntity<Map<String, Object>> handleAiUnavailable(
            AiUnavailableException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI Unavailable",
                ex.getMessage(),
                request
        );
    }

    @ExceptionHandler(WebScrapeException.class)
    public ResponseEntity<Map<String, Object>> handleWebScrape(
            WebScrapeException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_GATEWAY,
                "Web Scrape Failed",
                ex.getMessage(),
                request
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgumentException(
            IllegalArgumentException ex, HttpServletRequest request) {
        String msg = ex.getMessage() != null ? ex.getMessage() : "Dữ liệu không hợp lệ";
        Map<String, String> errors = inferFieldErrorsFromMessage(msg);
        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("error", "Bad Request");
        body.put("message", msg);
        if (!errors.isEmpty()) {
            body.put("errors", errors);
        }
        if (request != null) {
            body.put("path", request.getRequestURI());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(
            ResourceNotFoundException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.NOT_FOUND, "Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(ForbiddenOperationException.class)
    public ResponseEntity<Map<String, Object>> handleForbidden(
            ForbiddenOperationException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.FORBIDDEN, "Forbidden", ex.getMessage(), request);
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<Map<String, Object>> handleUnauthorized(
            UnauthorizedException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", ex.getMessage(), request);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(
            AccessDeniedException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.FORBIDDEN,
                "Forbidden",
                msg("error.access_denied"),
                request
        );
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleBadCredentials(
            BadCredentialsException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                "Unauthorized",
                msg("error.bad_credentials"),
                request
        );
    }

    @ExceptionHandler(LockedException.class)
    public ResponseEntity<Map<String, Object>> handleLocked(
            LockedException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.FORBIDDEN,
                "Forbidden",
                msg("error.account_locked"),
                request
        );
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<Map<String, Object>> handleDisabled(
            DisabledException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.FORBIDDEN,
                "Forbidden",
                msg("error.account_disabled"),
                request
        );
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String, Object>> handleAuthentication(
            AuthenticationException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                "Unauthorized",
                msg("error.auth_expired"),
                request
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = error instanceof FieldError fieldError
                    ? fieldError.getField()
                    : error.getObjectName();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        String detailedMessage = errors.entrySet().stream()
                .map(entry -> "Mục [" + labelForField(entry.getKey()) + "]: " + entry.getValue())
                .collect(Collectors.joining(" | "));
        if (detailedMessage.isBlank()) {
            detailedMessage = "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại các trường đánh dấu đỏ.";
        }

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("error", "Validation Failed");
        body.put("message", detailedMessage != null && !detailedMessage.isBlank()
                ? detailedMessage
                : errors.values().stream().findFirst().orElse(msg("error.validation_failed")));
        body.put("errors", errors);
        if (request != null) {
            body.put("path", request.getRequestURI());
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Bad Request",
                msg("error.type_mismatch", ex.getName()),
                request
        );
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> handleMissingParam(
            MissingServletRequestParameterException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Bad Request",
                msg("error.missing_param", ex.getParameterName()),
                request
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadableBody(
            HttpMessageNotReadableException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Bad Request",
                msg("error.unreadable_body"),
                request
        );
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSize(
            MaxUploadSizeExceededException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "Payload Too Large",
                msg("error.max_upload_size"),
                request
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrity(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        String cause = ex.getMostSpecificCause() != null
                ? ex.getMostSpecificCause().getMessage()
                : ex.getMessage();
        log.warn("Data integrity violation: {}", cause);

        Map<String, String> errors = new LinkedHashMap<>();
        String friendlyMessage = msg("error.data_integrity");

        if (cause != null) {
            // 1. Lỗi NOT NULL: null value in column "xyz" of relation "..." violates not-null constraint
            Matcher notNullMatcher = Pattern.compile(
                    "null value in column \"([^\"]+)\"", Pattern.CASE_INSENSITIVE).matcher(cause);
            if (notNullMatcher.find()) {
                String col = notNullMatcher.group(1);
                String camelField = snakeToCamel(col);
                String label = labelForField(col);
                String err = "Mục [" + label + "] không được để trống.";
                errors.put(camelField, err);
                friendlyMessage = err;
            }

            // 2. Lỗi vượt quá độ dài cột VARCHAR(N): value too long for type character varying(N)
            Matcher tooLongMatcher = Pattern.compile(
                    "value too long for type character varying\\((\\d+)\\)", Pattern.CASE_INSENSITIVE).matcher(cause);
            if (tooLongMatcher.find()) {
                String maxLen = tooLongMatcher.group(1);
                friendlyMessage = "Có mục văn bản vượt quá giới hạn tối đa " + maxLen
                        + " ký tự của cơ sở dữ liệu (thường ở mục Học vấn, Kinh nghiệm, Cấp bậc, Quy mô hoặc Địa điểm). Vui lòng rút gọn nội dung.";
                if ("100".equals(maxLen)) {
                    errors.put("education", "Mục [Học vấn] hoặc [Ngành nghề] vượt quá tối đa 100 ký tự.");
                } else if ("50".equals(maxLen)) {
                    errors.put("experience", "Mục [Kinh nghiệm], [Cấp bậc], [Hình thức làm việc] hoặc [Quy mô] vượt quá 50 ký tự.");
                } else if ("150".equals(maxLen)) {
                    errors.put("location", "Mục [Địa điểm], [Tên công ty] hoặc [Lĩnh vực] vượt quá 150 ký tự.");
                } else if ("20".equals(maxLen)) {
                    errors.put("phone", "Mục [Số điện thoại] vượt quá 20 ký tự.");
                }
            }

            // 3. Lỗi trùng khóa UNIQUE: Key (col)=(val) already exists
            Matcher uniqueMatcher = Pattern.compile(
                    "Key \\(([^)]+)\\)=\\(([^)]+)\\) already exists", Pattern.CASE_INSENSITIVE).matcher(cause);
            if (uniqueMatcher.find()) {
                String col = uniqueMatcher.group(1).trim();
                String val = uniqueMatcher.group(2).trim();
                String camelField = snakeToCamel(col);
                String label = labelForField(col);
                String err = "Mục [" + label + "] có giá trị \"" + val + "\" đã tồn tại trong hệ thống.";
                errors.put(camelField, err);
                friendlyMessage = err;
            }
        }

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status", HttpStatus.CONFLICT.value());
        body.put("error", "Conflict");
        body.put("message", friendlyMessage);
        if (!errors.isEmpty()) {
            body.put("errors", errors);
        }
        if (request != null) {
            body.put("path", request.getRequestURI());
        }
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    private Map<String, String> inferFieldErrorsFromMessage(String msg) {
        Map<String, String> errors = new LinkedHashMap<>();
        String lower = msg.toLowerCase(Locale.ROOT);
        if (lower.contains("tiêu đề")) errors.put("title", msg);
        if (lower.contains("mô tả công việc")) errors.put("description", msg);
        if (lower.contains("chọn công ty") || lower.contains("chưa có công ty")) errors.put("companyId", msg);
        if (lower.contains("tên công ty") || lower.contains("tên doanh nghiệp")) errors.put("name", msg);
        if (lower.contains("website")) errors.put("website", msg);
        if (lower.contains("mã số thuế")) errors.put("taxCode", msg);
        if (lower.contains("số điện thoại")) errors.put("phone", msg);
        if (lower.contains("email")) errors.put("email", msg);
        if (lower.contains("năm thành lập")) errors.put("foundedYear", msg);
        if (lower.contains("học vấn")) errors.put("education", msg);
        if (lower.contains("kinh nghiệm")) errors.put("experience", msg);
        if (lower.contains("cấp bậc")) errors.put("level", msg);
        if (lower.contains("lương")) errors.put("salaryMin", msg);
        return errors;
    }

    private String snakeToCamel(String snake) {
        if (snake == null || !snake.contains("_")) return snake;
        StringBuilder sb = new StringBuilder();
        boolean upperNext = false;
        for (char c : snake.toCharArray()) {
            if (c == '_') {
                upperNext = true;
            } else if (upperNext) {
                sb.append(Character.toUpperCase(c));
                upperNext = false;
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(
            Exception ex, HttpServletRequest request) {
        log.error("Unexpected error", ex);
        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                msg("error.internal_server"),
                request
        );
    }
}