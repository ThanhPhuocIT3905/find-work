package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.service.StorageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
@Slf4j
public class StorageServiceImpl implements StorageService {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final Set<String> ALLOWED_FOLDERS = Set.of("resumes", "logos", "avatars", "general");

    private static final Map<String, Set<String>> ALLOWED_EXTENSIONS = Map.of(
            "resumes", Set.of(".pdf", ".doc", ".docx"),
            "logos", Set.of(".png", ".jpg", ".jpeg", ".webp"),
            "avatars", Set.of(".png", ".jpg", ".jpeg", ".webp"),
            "general", Set.of(".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx")
    );

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.key}")
    private String supabaseKey;

    @Value("${supabase.bucket}")
    private String bucketName;

    private final RestClient restClient;

    public StorageServiceImpl() {
        this.restClient = RestClient.create();
    }

    @Override
    public FileUploadResponse uploadFile(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File tải lên không được rỗng");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Kích thước file không được vượt quá 10MB");
        }

        String safeFolder = sanitizeFolder(folder);
        String originalFilename = StringUtils.cleanPath(
                Objects.requireNonNullElse(file.getOriginalFilename(), "file"));
        String extension = extractExtension(originalFilename);

        Set<String> allowed = ALLOWED_EXTENSIONS.getOrDefault(safeFolder, ALLOWED_EXTENSIONS.get("general"));
        if (!allowed.contains(extension)) {
            throw new IllegalArgumentException(
                    "Định dạng file không được hỗ trợ. Chỉ chấp nhận: " + String.join(", ", allowed));
        }

        String contentType = file.getContentType() != null
                ? file.getContentType()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;
        if (!isAllowedContentType(safeFolder, contentType)) {
            throw new IllegalArgumentException("Loại nội dung file không hợp lệ");
        }

        // Tạo tên file độc nhất bằng UUID để tránh trùng lặp
        String uniqueFileName = safeFolder + "/" + UUID.randomUUID() + extension;
        String uploadUrl = String.format("%s/storage/v1/object/%s/%s", supabaseUrl, bucketName, uniqueFileName);

        try {
            byte[] fileBytes = file.getBytes();

            restClient.post()
                    .uri(uploadUrl)
                    .header("Authorization", "Bearer " + supabaseKey)
                    .header("apiKey", supabaseKey)
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(fileBytes)
                    .retrieve()
                    .toBodilessEntity();

            String publicUrl = String.format(
                    "%s/storage/v1/object/public/%s/%s", supabaseUrl, bucketName, uniqueFileName);

            return new FileUploadResponse(originalFilename, publicUrl, contentType, file.getSize());
        } catch (IOException e) {
            log.error("Lỗi khi đọc file upload: {}", e.getMessage());
            throw new IllegalArgumentException("Không thể đọc file tải lên");
        } catch (Exception e) {
            log.error("Lỗi khi tải file lên Supabase Storage: {}", e.getMessage());
            throw new IllegalArgumentException("Tải file lên máy chủ lưu trữ thất bại. Vui lòng thử lại");
        }
    }

    private String sanitizeFolder(String folder) {
        if (!StringUtils.hasText(folder)) {
            return "general";
        }
        String normalized = folder.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_FOLDERS.contains(normalized)) {
            return "general";
        }
        return normalized;
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex <= 0 || dotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIndex).toLowerCase(Locale.ROOT);
    }

    private boolean isAllowedContentType(String folder, String contentType) {
        String normalized = contentType.toLowerCase(Locale.ROOT);
        if (folder.equals("resumes")) {
            return normalized.contains("pdf")
                    || normalized.contains("msword")
                    || normalized.contains("wordprocessingml");
        }
        if (folder.equals("logos") || folder.equals("avatars")) {
            return normalized.startsWith("image/");
        }
        return normalized.startsWith("image/")
                || normalized.contains("pdf")
                || normalized.contains("msword")
                || normalized.contains("wordprocessingml");
    }
}
