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
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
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
    private final CvPdfService cvPdfService;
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
        info.setAvatarUrl(trimToNull(dto.avatarUrl()));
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
