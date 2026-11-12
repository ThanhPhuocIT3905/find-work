package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.FileUploadResponse;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.service.StorageService;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Service
@Slf4j
public class StorageServiceImpl implements StorageService {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final Set<String> ALLOWED_FOLDERS =
            Set.of("resumes", "logos", "banners", "avatars", "general");

    private static final Map<String, Set<String>> ALLOWED_EXTENSIONS = Map.of(
            "resumes", Set.of(".pdf", ".doc", ".docx"),
            "logos", Set.of(".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"),
            "banners", Set.of(".png", ".jpg", ".jpeg", ".webp", ".gif"),
            "avatars", Set.of(".png", ".jpg", ".jpeg", ".webp", ".gif"),
            "general", Set.of(".pdf", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".doc", ".docx")
    );

    private static final DateTimeFormatter AMZ_DATE_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'").withZone(ZoneOffset.UTC);
    private static final DateTimeFormatter DATE_STAMP_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd").withZone(ZoneOffset.UTC);
    private static final String EMPTY_PAYLOAD_SHA256 =
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

    @Value("${r2.access-key-id:}")
    private String r2AccessKeyId;

    @Value("${r2.secret-access-key:}")
    private String r2SecretAccessKey;

    @Value("${r2.endpoint:}")
    private String r2Endpoint;

    @Value("${r2.bucket:viufilm-media}")
    private String r2Bucket;

    @Value("${r2.public-url:}")
    private String r2PublicUrl;

    @Value("${r2.prefix:findwork}")
    private String r2Prefix;

    @Value("${supabase.url:}")
    private String supabaseUrl;

    @Value("${supabase.key:}")
    private String supabaseKey;

    @Value("${supabase.bucket:findwork-uploads}")
    private String supabaseBucket;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();
    private final RestClient restClient = RestClient.create();
    private final Path localCacheRoot =
            Path.of(System.getProperty("java.io.tmpdir"), "findwork-cloud-cache");

    @PostConstruct
    void init() {
        try {
            Files.createDirectories(localCacheRoot);
        } catch (IOException ignored) {
        }
        if (isR2Configured()) {
            log.info("Cấu hình lưu trữ Cloud: Cloudflare R2 đang hoạt động (bucket={}, endpoint={}, prefix={})",
                    r2Bucket, r2Endpoint, r2Prefix);
        } else if (StringUtils.hasText(supabaseUrl) && StringUtils.hasText(supabaseKey)) {
            log.info("Cấu hình lưu trữ Cloud: Supabase Storage dự phòng (bucket={})", supabaseBucket);
        } else {
            log.warn("Chưa cấu hình Cloudflare R2 hoặc Supabase Storage — sử dụng bộ nhớ cục bộ dự phòng.");
        }
    }

    public boolean isR2Configured() {
        return StringUtils.hasText(r2AccessKeyId)
                && StringUtils.hasText(r2SecretAccessKey)
                && StringUtils.hasText(r2Endpoint)
                && StringUtils.hasText(r2Bucket);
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
                : guessContentType(extension);
        if (!isAllowedContentType(safeFolder, contentType)) {
            throw new IllegalArgumentException("Loại nội dung file không hợp lệ");
        }

        String fileName = UUID.randomUUID() + extension;
        byte[] fileBytes;
        try {
            fileBytes = file.getBytes();
        } catch (IOException e) {
            log.error("Lỗi khi đọc file upload: {}", e.getMessage());
            throw new IllegalArgumentException("Không thể đọc file tải lên");
        }

        // Lưu bản cache cục bộ để phục vụ cực nhanh
        saveToLocalCache(safeFolder, fileName, fileBytes);

        // 1. Ưu tiên tải lên Cloudflare R2 nếu đã cấu hình trong .env
        if (isR2Configured()) {
            uploadToCloudflareR2(safeFolder, fileName, fileBytes, contentType);
            String publicUrl = buildServedFileUrl(safeFolder, fileName);
            return new FileUploadResponse(originalFilename, publicUrl, contentType, file.getSize());
        }

        // 2. Dự phòng Supabase Storage nếu không cấu hình R2
        if (StringUtils.hasText(supabaseUrl) && StringUtils.hasText(supabaseKey)) {
            String uniqueFileName = safeFolder + "/" + fileName;
            String uploadUrl = String.format("%s/storage/v1/object/%s/%s",
                    supabaseUrl.replaceAll("/+$", ""), supabaseBucket, uniqueFileName);
            try {
                restClient.post()
                        .uri(uploadUrl)
                        .header("Authorization", "Bearer " + supabaseKey)
                        .header("apiKey", supabaseKey)
                        .contentType(MediaType.parseMediaType(contentType))
                        .body(fileBytes)
                        .retrieve()
                        .toBodilessEntity();

                String publicUrl = String.format(
                        "%s/storage/v1/object/public/%s/%s",
                        supabaseUrl.replaceAll("/+$", ""), supabaseBucket, uniqueFileName);
                return new FileUploadResponse(originalFilename, publicUrl, contentType, file.getSize());
            } catch (Exception e) {
                log.warn("Lỗi tải lên Supabase Storage ({}), chuyển sang URL phục vụ trực tiếp: {}",
                        e.getMessage(), fileName);
            }
        }

        String fallbackUrl = buildBackendFileGatewayUrl(safeFolder, fileName);
        return new FileUploadResponse(originalFilename, fallbackUrl, contentType, file.getSize());
    }

    @Override
    public StoredFile downloadFile(String folder, String fileName) {
        String safeFolder = sanitizeFolder(folder);
        String cleanName = sanitizeFileName(fileName);
        String extension = extractExtension(cleanName);
        String contentType = guessContentType(extension);

        // 1. Kiểm tra cache cục bộ trước
        Path cached = localCacheRoot.resolve(safeFolder).resolve(cleanName);
        if (Files.isRegularFile(cached)) {
            try {
                return new StoredFile(Files.readAllBytes(cached), contentType, cleanName);
            } catch (IOException ignored) {
            }
        }

        // 2. Tải từ Cloudflare R2 bằng AWS Signature V4
        if (isR2Configured()) {
            byte[] r2Bytes = downloadFromCloudflareR2(safeFolder, cleanName);
            if (r2Bytes != null) {
                saveToLocalCache(safeFolder, cleanName, r2Bytes);
                return new StoredFile(r2Bytes, contentType, cleanName);
            }
        }

        throw new ResourceNotFoundException("Không tìm thấy tệp lưu trữ: " + safeFolder + "/" + cleanName);
    }

    private void uploadToCloudflareR2(String folder, String fileName, byte[] fileBytes, String contentType) {
        String objectKey = buildR2ObjectKey(folder, fileName);
        URI endpointUri = URI.create(r2Endpoint.trim().replaceAll("/+$", ""));
        String host = endpointUri.getHost();
        String canonicalUri = "/" + r2Bucket.trim() + "/" + objectKey;
        URI targetUri = URI.create(endpointUri + canonicalUri);

        Instant now = Instant.now();
        String amzDate = AMZ_DATE_FORMAT.format(now);
        String dateStamp = DATE_STAMP_FORMAT.format(now);
        String payloadHash = sha256Hex(fileBytes);

        String canonicalHeaders = "content-type:" + contentType + "\n"
                + "host:" + host + "\n"
                + "x-amz-content-sha256:" + payloadHash + "\n"
                + "x-amz-date:" + amzDate + "\n";
        String signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

        String canonicalRequest = "PUT\n"
                + canonicalUri + "\n"
                + "\n"
                + canonicalHeaders + "\n"
                + signedHeaders + "\n"
                + payloadHash;

        String credentialScope = dateStamp + "/auto/s3/aws4_request";
        String stringToSign = "AWS4-HMAC-SHA256\n"
                + amzDate + "\n"
                + credentialScope + "\n"
                + sha256Hex(canonicalRequest.getBytes(StandardCharsets.UTF_8));

        byte[] signingKey = getSignatureKey(r2SecretAccessKey.trim(), dateStamp, "auto", "s3");
        String signature = HexFormat.of().formatHex(hmacSha256(signingKey, stringToSign));

        String authorization = "AWS4-HMAC-SHA256 "
                + "Credential=" + r2AccessKeyId.trim() + "/" + credentialScope + ", "
                + "SignedHeaders=" + signedHeaders + ", "
                + "Signature=" + signature;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(targetUri)
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", contentType)
                    .header("x-amz-content-sha256", payloadHash)
                    .header("x-amz-date", amzDate)
                    .header("Authorization", authorization)
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(fileBytes))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Cloudflare R2 trả về mã {} khi tải lên {}: {}",
                        response.statusCode(), objectKey, response.body());
                throw new IllegalArgumentException(
                        "Không thể lưu tệp lên Cloudflare R2 (HTTP " + response.statusCode() + ")");
            }
            log.info("Đã tải file lên Cloudflare R2 thành công: bucket={}, key={} ({} bytes)",
                    r2Bucket, objectKey, fileBytes.length);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi kết nối Cloudflare R2 khi tải file {}: {}", objectKey, e.getMessage());
            throw new IllegalArgumentException("Tải file lên Cloudflare R2 thất bại. Vui lòng thử lại.");
        }
    }

    private byte[] downloadFromCloudflareR2(String folder, String fileName) {
        String objectKey = buildR2ObjectKey(folder, fileName);
        URI endpointUri = URI.create(r2Endpoint.trim().replaceAll("/+$", ""));
        String host = endpointUri.getHost();
        String canonicalUri = "/" + r2Bucket.trim() + "/" + objectKey;
        URI targetUri = URI.create(endpointUri + canonicalUri);

        Instant now = Instant.now();
        String amzDate = AMZ_DATE_FORMAT.format(now);
        String dateStamp = DATE_STAMP_FORMAT.format(now);

        String canonicalHeaders = "host:" + host + "\n"
                + "x-amz-content-sha256:" + EMPTY_PAYLOAD_SHA256 + "\n"
                + "x-amz-date:" + amzDate + "\n";
        String signedHeaders = "host;x-amz-content-sha256;x-amz-date";

        String canonicalRequest = "GET\n"
                + canonicalUri + "\n"
                + "\n"
                + canonicalHeaders + "\n"
                + signedHeaders + "\n"
                + EMPTY_PAYLOAD_SHA256;

        String credentialScope = dateStamp + "/auto/s3/aws4_request";
        String stringToSign = "AWS4-HMAC-SHA256\n"
                + amzDate + "\n"
                + credentialScope + "\n"
                + sha256Hex(canonicalRequest.getBytes(StandardCharsets.UTF_8));

        byte[] signingKey = getSignatureKey(r2SecretAccessKey.trim(), dateStamp, "auto", "s3");
        String signature = HexFormat.of().formatHex(hmacSha256(signingKey, stringToSign));

        String authorization = "AWS4-HMAC-SHA256 "
                + "Credential=" + r2AccessKeyId.trim() + "/" + credentialScope + ", "
                + "SignedHeaders=" + signedHeaders + ", "
                + "Signature=" + signature;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(targetUri)
                    .timeout(Duration.ofSeconds(20))
                    .header("x-amz-content-sha256", EMPTY_PAYLOAD_SHA256)
                    .header("x-amz-date", amzDate)
                    .header("Authorization", authorization)
                    .GET()
                    .build();

            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return response.body();
            }
            log.warn("Không tìm thấy object trên Cloudflare R2 (HTTP {}): {}", response.statusCode(), objectKey);
            return null;
        } catch (Exception e) {
            log.warn("Lỗi tải object từ Cloudflare R2 ({}): {}", objectKey, e.getMessage());
            return null;
        }
    }

    private String buildR2ObjectKey(String folder, String fileName) {
        String cleanPrefix = StringUtils.hasText(r2Prefix)
                ? r2Prefix.trim().replaceAll("^/+|/+$", "")
                : "findwork";
        return cleanPrefix + "/" + folder + "/" + fileName;
    }

    private String buildServedFileUrl(String folder, String fileName) {
        if (StringUtils.hasText(r2PublicUrl)) {
            String base = r2PublicUrl.trim().replaceAll("/+$", "");
            return base + "/" + buildR2ObjectKey(folder, fileName);
        }
        return buildBackendFileGatewayUrl(folder, fileName);
    }

    private String buildBackendFileGatewayUrl(String folder, String fileName) {
        try {
            return ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/api/public/files/")
                    .path(folder + "/" + fileName)
                    .toUriString();
        } catch (Exception e) {
            return "http://localhost:8080/api/public/files/" + folder + "/" + fileName;
        }
    }

    private void saveToLocalCache(String folder, String fileName, byte[] bytes) {
        try {
            Path dir = localCacheRoot.resolve(folder);
            Files.createDirectories(dir);
            Files.write(dir.resolve(fileName), bytes);
        } catch (IOException ignored) {
        }
    }

    private static String sha256Hex(byte[] data) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(data));
        } catch (Exception e) {
            throw new IllegalStateException("Không thể tính SHA-256", e);
        }
    }

    private static byte[] hmacSha256(byte[] key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            throw new IllegalStateException("Không thể ký HmacSHA256", e);
        }
    }

    private static byte[] getSignatureKey(String key, String dateStamp, String regionName, String serviceName) {
        byte[] kSecret = ("AWS4" + key).getBytes(StandardCharsets.UTF_8);
        byte[] kDate = hmacSha256(kSecret, dateStamp);
        byte[] kRegion = hmacSha256(kDate, regionName);
        byte[] kService = hmacSha256(kRegion, serviceName);
        return hmacSha256(kService, "aws4_request");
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

    private String sanitizeFileName(String fileName) {
        if (!StringUtils.hasText(fileName)) {
            throw new IllegalArgumentException("Tên file không hợp lệ");
        }
        String cleaned = StringUtils.cleanPath(fileName).replace("\\", "/");
        int slash = cleaned.lastIndexOf('/');
        String base = slash >= 0 ? cleaned.substring(slash + 1) : cleaned;
        if (base.contains("..") || base.isBlank()) {
            throw new IllegalArgumentException("Tên file không hợp lệ");
        }
        return base;
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex <= 0 || dotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIndex).toLowerCase(Locale.ROOT);
    }

    private String guessContentType(String extension) {
        return switch (extension) {
            case ".pdf" -> MediaType.APPLICATION_PDF_VALUE;
            case ".png" -> MediaType.IMAGE_PNG_VALUE;
            case ".jpg", ".jpeg" -> MediaType.IMAGE_JPEG_VALUE;
            case ".webp" -> "image/webp";
            case ".gif" -> MediaType.IMAGE_GIF_VALUE;
            case ".svg" -> "image/svg+xml";
            case ".doc" -> "application/msword";
            case ".docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            default -> MediaType.APPLICATION_OCTET_STREAM_VALUE;
        };
    }

    private boolean isAllowedContentType(String folder, String contentType) {
        String normalized = contentType.toLowerCase(Locale.ROOT);
        if (folder.equals("resumes")) {
            return normalized.contains("pdf")
                    || normalized.contains("msword")
                    || normalized.contains("wordprocessingml");
        }
        if (folder.equals("logos") || folder.equals("banners") || folder.equals("avatars")) {
            return normalized.startsWith("image/");
        }
        return normalized.startsWith("image/")
                || normalized.contains("pdf")
                || normalized.contains("msword")
                || normalized.contains("wordprocessingml");
    }
}
