package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.FileUploadResponse;
import org.springframework.web.multipart.MultipartFile;

public interface StorageService {

    FileUploadResponse uploadFile(MultipartFile file, String folder);

    StoredFile downloadFile(String folder, String fileName);

    record StoredFile(byte[] bytes, String contentType, String fileName) {
    }
}
