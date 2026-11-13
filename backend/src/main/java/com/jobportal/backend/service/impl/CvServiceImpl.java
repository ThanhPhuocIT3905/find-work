package com.jobportal.backend.service.impl;

import tools.jackson.databind.ObjectMapper;
import com.jobportal.backend.dto.request.*;
import com.jobportal.backend.dto.response.*;
import com.jobportal.backend.entity.*;
import com.jobportal.backend.exception.ForbiddenOperationException;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.*;
import com.jobportal.backend.service.CvPdfService;
import com.jobportal.backend.service.CvService;
import com.jobportal.backend.service.StorageService;
import com.jobportal.backend.util.MediaUrls;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.Principal;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CvServiceImpl implements CvService {

    private static final int MAX_VERSIONS = 10;
    private static final DateTimeFormatter VERSION_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.systemDefault());

    private final CvRepository cvRepository;
    private final CvTemplateRepository templateRepository;
    private final CvVersionRepository versionRepository;
    private final UserRepository userRepository;
    private final SeekerProfileRepository seekerProfileRepository;
    private final ApplicationRepository applicationRepository;
    private final CvPdfService cvPdfService;
    private final StorageService storageService;
    private final ObjectMapper objectMapper;
    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    void ensureCvSchemaAndCleanLegacyBrand() {
        try {
            jdbcTemplate.execute("""
                    ALTER TABLE public.cv_skills
                    ALTER COLUMN name TYPE VARCHAR(255),
                    ALTER COLUMN level TYPE VARCHAR(255);
                    """);
            jdbcTemplate.update("""
                    UPDATE public.cv_educations
                    SET school = 'Học viện Phát triển Nghề nghiệp FindWork'
                    WHERE school ILIKE '%TopCV%' AND school ILIKE '%Trung tâm%'
                    """);
            jdbcTemplate.update("""
                    UPDATE public.cv_educations
                    SET school = 'FindWork Career Academy'
                    WHERE school ILIKE '%TopCV%'
                    """);
        } catch (Exception ex) {
            log.debug("Đồng bộ bảng cv_skills / cv_educations: {}", ex.getMessage());
        }
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void migrateLegacySupabaseUrlsAndSyncCvsToR2() {
        Map<UUID, String> userLatestR2ResumeUrl = new HashMap<>();

        // 1. Với mọi ứng viên đã có CV mẫu trong bảng cvs: nếu hồ sơ chưa có resumeUrl hoặc đang trỏ tới supabase.co
        // thì xuất PDF từ CV mẫu mới nhất lên Cloudflare R2 và đồng bộ sang seeker_profiles + applications
        for (SeekerProfile profile : seekerProfileRepository.findAll()) {
            try {
                User owner = profile.getUser();
                if (owner == null) {
                    continue;
                }
                List<Cv> userCvs = cvRepository.findByUserIdOrderByUpdatedAtDesc(owner.getId());
                String currentUrl = profile.getResumeUrl();
                boolean isLegacyOrBlank = !StringUtils.hasText(currentUrl) || currentUrl.contains("supabase.co");

                if (!userCvs.isEmpty() && isLegacyOrBlank) {
                    Cv latestCv = userCvs.get(0);
                    byte[] pdfBytes = cvPdfService.render(latestCv);
                    FileUploadResponse uploaded = storageService.uploadBytes(
                            pdfBytes, latestCv.getName() + ".pdf", "application/pdf", "resumes");
                    profile.setResumeUrl(uploaded.fileUrl());
                    seekerProfileRepository.save(profile);
                    userLatestR2ResumeUrl.put(owner.getId(), uploaded.fileUrl());
                    log.info("Đã đồng bộ CV mẫu '{}' của '{}' lên Cloudflare R2: {}",
                            latestCv.getName(), owner.getEmail(), uploaded.fileUrl());
                } else if (StringUtils.hasText(currentUrl) && currentUrl.contains("supabase.co")) {
                    String migrated = migrateRemoteFileToR2(currentUrl, "resumes");
                    if (StringUtils.hasText(migrated)) {
                        profile.setResumeUrl(migrated);
                        seekerProfileRepository.save(profile);
                        userLatestR2ResumeUrl.put(owner.getId(), migrated);
                    } else {
                        profile.setResumeUrl(null);
                        seekerProfileRepository.save(profile);
                    }
                }
            } catch (Exception ex) {
                log.warn("Lỗi đồng bộ CV hồ sơ {}: {}", profile.getId(), ex.getMessage());
            }
        }

        // 2. Đồng bộ các đơn ứng tuyển đang trỏ về supabase.co sang R2
        for (Application app : applicationRepository.findAll()) {
            try {
                String appResume = app.getResumeUrl();
                if (StringUtils.hasText(appResume) && appResume.contains("supabase.co")) {
                    UUID userId = app.getUser() != null ? app.getUser().getId() : null;
                    String replacement = userId != null ? userLatestR2ResumeUrl.get(userId) : null;
                    if (!StringUtils.hasText(replacement) && userId != null) {
                        List<Cv> userCvs = cvRepository.findByUserIdOrderByUpdatedAtDesc(userId);
                        if (!userCvs.isEmpty()) {
                            Cv latestCv = userCvs.get(0);
                            byte[] pdfBytes = cvPdfService.render(latestCv);
                            FileUploadResponse uploaded = storageService.uploadBytes(
                                    pdfBytes, latestCv.getName() + ".pdf", "application/pdf", "resumes");
                            replacement = uploaded.fileUrl();
                            userLatestR2ResumeUrl.put(userId, replacement);
                        }
                    }
                    if (!StringUtils.hasText(replacement)) {
                        replacement = migrateRemoteFileToR2(appResume, "resumes");
                    }
                    if (StringUtils.hasText(replacement)) {
                        app.setResumeUrl(replacement);
                        applicationRepository.save(app);
                        log.info("Đã chuyển CV của đơn ứng tuyển {} sang Cloudflare R2: {}", app.getId(), replacement);
                    }
                }
            } catch (Exception ex) {
                log.warn("Lỗi di trú CV đơn ứng tuyển {}: {}", app.getId(), ex.getMessage());
            }
        }

        // 3. Chuyển các logo công ty và avatar người dùng còn trỏ về supabase.co sang R2
        try {
            jdbcTemplate.query(
                    "SELECT id, logo_url FROM public.companies WHERE logo_url ILIKE '%supabase.co%'",
                    rs -> {
                        UUID companyId = UUID.fromString(rs.getString("id"));
                        String oldLogo = rs.getString("logo_url");
                        String migrated = migrateRemoteFileToR2(oldLogo, "logos");
                        if (StringUtils.hasText(migrated)) {
                            jdbcTemplate.update(
                                    "UPDATE public.companies SET logo_url = ? WHERE id = ?",
                                    migrated, companyId);
                        }
                    }
            );
            jdbcTemplate.query(
                    "SELECT id, avatar_url FROM public.users WHERE avatar_url ILIKE '%supabase.co%'",
                    rs -> {
                        UUID uid = UUID.fromString(rs.getString("id"));
                        String oldAvatar = rs.getString("avatar_url");
                        String migrated = migrateRemoteFileToR2(oldAvatar, "avatars");
                        if (StringUtils.hasText(migrated)) {
                            jdbcTemplate.update(
                                    "UPDATE public.users SET avatar_url = ? WHERE id = ?",
                                    migrated, uid);
                        }
                    }
            );
        } catch (Exception e) {
            log.warn("Lỗi khi di trú logo/avatar từ Supabase sang Cloudflare R2: {}", e.getMessage());
        }
    }

    private String migrateRemoteFileToR2(String oldUrl, String folder) {
        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .followRedirects(HttpClient.Redirect.NORMAL)
                    .build();
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(oldUrl.trim()))
                    .timeout(Duration.ofSeconds(15))
                    .GET()
                    .build();
            HttpResponse<byte[]> res = client.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (res.statusCode() >= 200 && res.statusCode() < 300 && res.body() != null && res.body().length > 0) {
                String path = URI.create(oldUrl.trim()).getPath();
                String fileName = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : "file.pdf";
                String contentType = res.headers().firstValue("Content-Type").orElse(null);
                return storageService.uploadBytes(res.body(), fileName, contentType, folder).fileUrl();
            }
        } catch (Exception ex) {
            log.debug("Không tải được file cũ {} để di trú sang R2: {}", oldUrl, ex.getMessage());
        }
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvSummaryResponse> list(Principal principal) {
        User user = currentUser(principal);
        return cvRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).stream()
                .map(CvSummaryResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CvResponse get(UUID id, Principal principal) {
        return CvResponse.fromEntity(ownedCv(id, principal));
    }

    @Override
    @Transactional
    public CvResponse create(CvRequest request, Principal principal) {
        User user = currentUser(principal);
        Cv cv = Cv.builder()
                .user(user)
                .name(request.name().trim())
                .status("SAVED")
                .build();
        applyRequest(cv, request);
        Cv saved = cvRepository.save(cv);
        autoSyncCvEntityToProfile(saved, user);
        return CvResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public CvResponse update(UUID id, CvRequest request, Principal principal) {
        Cv cv = ownedCv(id, principal);
        snapshot(cv);
        applyRequest(cv, request);
        cv.setStatus("SAVED");
        Cv saved = cvRepository.save(cv);
        autoSyncCvEntityToProfile(saved, cv.getUser());
        return CvResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public void delete(UUID id, Principal principal) {
        Cv cv = ownedCv(id, principal);
        versionRepository.deleteByCvId(cv.getId());
        cvRepository.delete(cv);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvTemplateResponse> templates() {
        return templateRepository.findByIsActiveTrueOrderByOrderIndexAsc().stream()
                .map(CvTemplateResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvVersionResponse> versions(UUID id, Principal principal) {
        Cv cv = ownedCv(id, principal);
        return versionRepository.findByCvIdOrderByCreatedAtDesc(cv.getId()).stream()
                .map(CvVersionResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportPdf(UUID id, Principal principal) {
        Cv cv = ownedCv(id, principal);
        return cvPdfService.render(cv);
    }

    @Override
    @Transactional
    public FileUploadResponse syncToProfile(UUID id, Principal principal) {
        User user = currentUser(principal);
        FileUploadResponse uploaded = exportPdfToStorage(id, user);
        SeekerProfile profile = seekerProfileRepository.findByUserId(user.getId())
                .orElseGet(() -> SeekerProfile.builder()
                        .user(user)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .build());
        profile.setResumeUrl(uploaded.fileUrl());
        seekerProfileRepository.save(profile);
        return uploaded;
    }

    @Override
    @Transactional(readOnly = true)
    public FileUploadResponse exportPdfToStorage(UUID id, User owner) {
        Cv cv = cvRepository.findByIdAndUserId(id, owner.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV mẫu đã chọn"));
        byte[] pdfBytes = cvPdfService.render(cv);
        String safeFileName = (StringUtils.hasText(cv.getName()) ? cv.getName().trim() : "findwork-cv") + ".pdf";
        return storageService.uploadBytes(pdfBytes, safeFileName, "application/pdf", "resumes");
    }

    private void autoSyncCvEntityToProfile(Cv cv, User user) {
        try {
            if (user == null) {
                return;
            }
            byte[] pdfBytes = cvPdfService.render(cv);
            String safeFileName = (StringUtils.hasText(cv.getName()) ? cv.getName().trim() : "findwork-cv") + ".pdf";
            FileUploadResponse uploaded = storageService.uploadBytes(
                    pdfBytes, safeFileName, "application/pdf", "resumes");
            SeekerProfile profile = seekerProfileRepository.findByUserId(user.getId())
                    .orElseGet(() -> SeekerProfile.builder()
                            .user(user)
                            .fullName(user.getFullName())
                            .phone(user.getPhone())
                            .build());
            profile.setResumeUrl(uploaded.fileUrl());
            seekerProfileRepository.save(profile);
        } catch (Exception ex) {
            log.warn("Không thể tự động đồng bộ PDF CV sang hồ sơ: {}", ex.getMessage());
        }
    }

    private User currentUser(Principal principal) {
        if (principal == null) {
            throw new ForbiddenOperationException("Bạn cần đăng nhập để sử dụng tính năng này");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    private Cv ownedCv(UUID id, Principal principal) {
        User user = currentUser(principal);
        Cv cv = cvRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV"));
        return cv;
    }

    private void applyRequest(Cv cv, CvRequest request) {
        cv.setName(request.name().trim());
        cv.setTemplateCode(defaultIfBlank(request.templateCode(), cv.getTemplateCode(), "modern"));
        cv.setAccentColor(defaultIfBlank(request.accentColor(), cv.getAccentColor(), "#0069DB"));
        cv.setFontFamily(defaultIfBlank(request.fontFamily(), cv.getFontFamily(), "Nunito Sans"));
        cv.setTargetPosition(trimToNull(request.targetPosition()));
        cv.setTargetCategory(trimToNull(request.targetCategory()));
        cv.setLanguage(defaultIfBlank(request.language(), cv.getLanguage(), "vi"));

        applyPersonalInfo(cv, request.personalInfo());
        replaceExperiences(cv, request.experiences());
        replaceEducations(cv, request.educations());
        replaceProjects(cv, request.projects());
        replaceSkills(cv, request.skills());
    }

    private void applyPersonalInfo(Cv cv, CvPersonalInfoDto dto) {
        if (dto == null) {
            return;
        }
        CvPersonalInfo info = cv.getPersonalInfo();
        if (info == null) {
            info = new CvPersonalInfo();
            info.setCv(cv);
            cv.setPersonalInfo(info);
        }
        info.setFullName(trimToNull(dto.fullName()));
        info.setEmail(trimToNull(dto.email()));
        info.setPhone(trimToNull(dto.phone()));
        info.setAddress(trimToNull(dto.address()));
        info.setAvatarUrl(MediaUrls.normalize(trimToNull(dto.avatarUrl())));
        info.setLinkedin(trimToNull(dto.linkedin()));
        info.setWebsite(trimToNull(dto.website()));
        info.setDesiredPosition(trimToNull(dto.desiredPosition()));
        info.setSummary(trimToNull(dto.summary()));
    }

    private void replaceExperiences(Cv cv, List<CvExperienceDto> items) {
        List<CvExperience> target = cv.getExperiences();
        target.clear();
        if (items == null) {
            return;
        }
        int index = 0;
        for (CvExperienceDto dto : items) {
            if (isBlank(dto.company()) && isBlank(dto.position()) && isBlank(dto.description())) {
                continue;
            }
            CvExperience item = CvExperience.builder()
                    .cv(cv)
                    .company(trimToNull(dto.company()))
                    .position(trimToNull(dto.position()))
                    .startDate(trimToNull(dto.startDate()))
                    .endDate(Boolean.TRUE.equals(dto.current()) ? null : trimToNull(dto.endDate()))
                    .current(Boolean.TRUE.equals(dto.current()))
                    .description(trimToNull(dto.description()))
                    .orderIndex(dto.orderIndex() != null ? dto.orderIndex() : index)
                    .build();
            target.add(item);
            index++;
        }
    }

    private void replaceEducations(Cv cv, List<CvEducationDto> items) {
        List<CvEducation> target = cv.getEducations();
        target.clear();
        if (items == null) {
            return;
        }
        int index = 0;
        for (CvEducationDto dto : items) {
            if (isBlank(dto.school()) && isBlank(dto.degree()) && isBlank(dto.major())) {
                continue;
            }
            CvEducation item = CvEducation.builder()
                    .cv(cv)
                    .school(trimToNull(dto.school()))
                    .degree(trimToNull(dto.degree()))
                    .major(trimToNull(dto.major()))
                    .startDate(trimToNull(dto.startDate()))
                    .endDate(trimToNull(dto.endDate()))
                    .description(trimToNull(dto.description()))
                    .orderIndex(dto.orderIndex() != null ? dto.orderIndex() : index)
                    .build();
            target.add(item);
            index++;
        }
    }

    private void replaceProjects(Cv cv, List<CvProjectDto> items) {
        List<CvProject> target = cv.getProjects();
        target.clear();
        if (items == null) {
            return;
        }
        int index = 0;
        for (CvProjectDto dto : items) {
            if (isBlank(dto.name()) && isBlank(dto.description()) && isBlank(dto.role())) {
                continue;
            }
            CvProject item = CvProject.builder()
                    .cv(cv)
                    .name(trimToNull(dto.name()))
                    .role(trimToNull(dto.role()))
                    .startDate(trimToNull(dto.startDate()))
                    .endDate(trimToNull(dto.endDate()))
                    .description(trimToNull(dto.description()))
                    .technologies(trimToNull(dto.technologies()))
                    .link(trimToNull(dto.link()))
                    .orderIndex(dto.orderIndex() != null ? dto.orderIndex() : index)
                    .build();
            target.add(item);
            index++;
        }
    }

    private void replaceSkills(Cv cv, List<CvSkillDto> items) {
        List<CvSkill> target = cv.getSkills();
        target.clear();
        if (items == null) {
            return;
        }
        int index = 0;
        for (CvSkillDto dto : items) {
            if (isBlank(dto.name())) {
                continue;
            }
            CvSkill item = CvSkill.builder()
                    .cv(cv)
                    .name(dto.name().trim())
                    .level(trimToNull(dto.level()))
                    .category(StringUtils.hasText(dto.category()) ? dto.category().trim() : "technical")
                    .orderIndex(dto.orderIndex() != null ? dto.orderIndex() : index)
                    .build();
            target.add(item);
            index++;
        }
    }

    private void snapshot(Cv cv) {
        try {
            String json = objectMapper.writeValueAsString(CvResponse.fromEntity(cv));
            versionRepository.save(CvVersion.builder()
                    .cv(cv)
                    .name("Bản lưu " + VERSION_FORMAT.format(Instant.now()))
                    .snapshot(json)
                    .build());

            List<CvVersion> all = versionRepository.findByCvIdOrderByCreatedAtAsc(cv.getId());
            if (all.size() > MAX_VERSIONS) {
                for (int i = 0; i < all.size() - MAX_VERSIONS; i++) {
                    versionRepository.delete(all.get(i));
                }
            }
        } catch (Exception e) {
            log.warn("Không thể lưu phiên bản CV {}: {}", cv.getId(), e.getMessage());
        }
    }

    private boolean isBlank(String value) {
        return !StringUtils.hasText(value);
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private String defaultIfBlank(String value, String fallback, String defaultValue) {
        if (StringUtils.hasText(value)) {
            return value.trim();
        }
        return StringUtils.hasText(fallback) ? fallback : defaultValue;
    }
}
