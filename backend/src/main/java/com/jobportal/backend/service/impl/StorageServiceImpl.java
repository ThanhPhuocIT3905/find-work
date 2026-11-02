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
import java.util.Objects;
import java.util.UUID;

@Service
@Slf4j
public class StorageServiceImpl implements StorageService {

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
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File tải lên không được rỗng");
        }

        String originalFilename = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        String extension = "";
        int dotIndex = originalFilename.lastIndexOf('.');
        if (dotIndex > 0) {
            extension = originalFilename.substring(dotIndex);
        }

        // Tạo tên file độc nhất bằng UUID để tránh trùng lặp
        String subFolder = (folder != null && !folder.isBlank()) ? folder.trim() + "/" : "";
        String uniqueFileName = subFolder + UUID.randomUUID() + extension;

        String uploadUrl = String.format("%s/storage/v1/object/%s/%s", supabaseUrl, bucketName, uniqueFileName);

        try {
            byte[] fileBytes = file.getBytes();
            String contentType = file.getContentType() != null ? file.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE;

            // Gọi REST API tới Supabase Storage
            restClient.post()
                    .uri(uploadUrl)
                    .header("Authorization", "Bearer " + supabaseKey)
                    .header("apiKey", supabaseKey)
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(fileBytes)
                    .retrieve()
                    .toBodilessEntity();

            // Link công khai để truy cập file
            String publicUrl = String.format("%s/storage/v1/object/public/%s/%s", supabaseUrl, bucketName, uniqueFileName);

            return new FileUploadResponse(originalFilename, publicUrl, contentType, file.getSize());

        } catch (IOException e) {
            log.error("Lỗi khi đọc file upload: {}", e.getMessage());
            throw new IllegalArgumentException("Không thể đọc file: " + e.getMessage());
        } catch (Exception e) {
            log.error("Lỗi khi tải file lên Supabase Storage: {}", e.getMessage());
            throw new IllegalArgumentException("Tải file lên Supabase Storage thất bại: " + e.getMessage());
        }
    }
}