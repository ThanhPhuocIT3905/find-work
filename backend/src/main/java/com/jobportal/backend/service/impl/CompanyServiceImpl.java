package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.CompanyOwnershipRequests.ClaimCompanyRequest;
import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.ClaimableCompanyResponse;
import com.jobportal.backend.dto.response.CompanyClaimResponse;
import com.jobportal.backend.dto.response.CompanyClaimResult;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.NotificationType;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.entity.UserStatus;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.CompanyService;
import com.jobportal.backend.service.NotificationService;
import com.jobportal.backend.util.CompanyClaimNotes;
import com.jobportal.backend.util.CompanyDomains;
import com.jobportal.backend.util.MediaUrls;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JdbcTemplate jdbcTemplate;
    private final NotificationService notificationService;

    /**
     * Đảm bảo các ràng buộc cột trong PostgreSQL khớp với thiết kế mới
     * (cho phép công ty chưa có chủ sở hữu user_id = NULL và đủ độ dài VARCHAR).
     */
    @PostConstruct
    public void ensureSchemaConstraints() {
        String[] statements = {
                "ALTER TABLE public.companies ALTER COLUMN user_id DROP NOT NULL",
                "ALTER TABLE public.companies ALTER COLUMN name TYPE VARCHAR(255)",
                "ALTER TABLE public.companies ALTER COLUMN location TYPE VARCHAR(255)",
                "ALTER TABLE public.companies ALTER COLUMN industry TYPE VARCHAR(255)",
                "ALTER TABLE public.companies ALTER COLUMN company_size TYPE VARCHAR(100)",
                "ALTER TABLE public.companies ALTER COLUMN phone TYPE VARCHAR(100)",
                "ALTER TABLE public.companies ALTER COLUMN email TYPE VARCHAR(255)",
                "ALTER TABLE public.jobs ALTER COLUMN title TYPE VARCHAR(255)",
                "ALTER TABLE public.jobs ALTER COLUMN education TYPE VARCHAR(255)",
                "ALTER TABLE public.jobs ALTER COLUMN experience TYPE VARCHAR(150)",
                "ALTER TABLE public.jobs ALTER COLUMN level TYPE VARCHAR(100)",
                "ALTER TABLE public.jobs ALTER COLUMN work_mode TYPE VARCHAR(100)",
                "ALTER TABLE public.jobs ALTER COLUMN location TYPE VARCHAR(255)",
                "ALTER TABLE public.jobs ALTER COLUMN category TYPE VARCHAR(150)"
        };
        for (String sql : statements) {
            try {
                jdbcTemplate.execute(sql);
            } catch (Exception e) {
                log.debug("Bỏ qua câu lệnh cập nhật cột DB ({}): {}", sql, e.getMessage());
            }
        }
    }

    @Override
    @Transactional
    public CompanyResponse createOrUpdateProfile(CompanyRequest request, Principal principal) {
        User user = getUser(principal);

        Company company = companyRepository.findByUserId(user.getId())
                .orElseGet(() -> Company.builder().user(user).build());

        applyRequest(company, request);

        Company saved = companyRepository.save(company);
        return CompanyResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public CompanyResponse createByAdmin(CompanyRequest request) {
        String name = request.name() == null ? "" : request.name().trim();

        // Trùng tên tuyệt đối: dùng lại hồ sơ đã có thay vì tạo bản ghi trùng.
        Optional<Company> sameName = companyRepository.findFirstByNameIgnoreCase(name);
        if (sameName.isPresent()) {
            return CompanyResponse.fromEntity(sameName.get());
        }

        String website = normalizeUrl(request.website());
        if (website != null) {
            Optional<Company> sameWebsite = companyRepository.findFirstByWebsiteIgnoreCase(website);
            if (sameWebsite.isPresent()) {
                throw new IllegalArgumentException(
                        "Website " + website + " đã thuộc công ty \""
                                + sameWebsite.get().getName() + "\". Hãy chọn công ty đó trong danh sách.");
            }
        }

        // Công ty do admin tạo từ luồng nhập tin: chưa gắn tài khoản nhà tuyển dụng.
        Company company = Company.builder().user(null).build();
        applyRequest(company, request);

        Company saved = companyRepository.save(company);
        return CompanyResponse.fromEntityWithOwner(saved, 0L);
    }

    @Override
    @Transactional
    public CompanyResponse updateByAdmin(UUID companyId, CompanyRequest request) {
        Company company = findCompany(companyId);
        String website = normalizeUrl(request.website());
        if (website != null) {
            companyRepository.findFirstByWebsiteIgnoreCase(website).ifPresent(existing -> {
                if (!existing.getId().equals(company.getId())) {
                    throw new IllegalArgumentException(
                            "Website " + website + " đã thuộc công ty \"" + existing.getName() + "\".");
                }
            });
        }
        applyRequest(company, request);
        Company saved = companyRepository.save(company);
        long activeJobs = jobRepository.countByCompanyIdAndStatus(saved.getId(), JobStatus.ACTIVE);
        return CompanyResponse.fromEntityWithOwner(saved, activeJobs);
    }

    @Override
    @Transactional
    public CompanyResponse updateVerifiedStatus(UUID companyId, boolean verified) {
        Company company = findCompany(companyId);
        company.setVerified(verified);
        Company saved = companyRepository.save(company);
        if (saved.getUser() != null) {
            notificationService.notifyUser(
                    saved.getUser(),
                    verified ? NotificationType.COMPANY_VERIFIED : NotificationType.SYSTEM,
                    verified
                            ? "Doanh nghiệp đã được xác minh: " + saved.getName()
                            : "Cập nhật trạng thái xác minh: " + saved.getName(),
                    verified
                            ? "Chúc mừng! Hồ sơ doanh nghiệp \"" + saved.getName() + "\" của bạn đã được Admin xác minh chính thức."
                            : "Trạng thái xác minh của doanh nghiệp \"" + saved.getName() + "\" đã được chuyển về Chưa xác minh.",
                    "/recruiter/company",
                    true
            );
        }
        long activeJobs = jobRepository.countByCompanyIdAndStatus(saved.getId(), JobStatus.ACTIVE);
        return CompanyResponse.fromEntityWithOwner(saved, activeJobs);
    }

    /** Gán toàn bộ trường hồ sơ công ty từ request (dùng chung cho recruiter và admin). */
    private void applyRequest(Company company, CompanyRequest request) {
        company.setName(request.name().trim());
        company.setLogoUrl(StringUtils.hasText(request.logoUrl())
                ? MediaUrls.normalize(request.logoUrl().trim())
                : null);
        company.setWebsite(normalizeUrl(request.website()));
        company.setDescription(StringUtils.hasText(request.description()) ? request.description().trim() : null);
        company.setLocation(StringUtils.hasText(request.location()) ? request.location().trim() : null);
        company.setIndustry(StringUtils.hasText(request.industry()) ? request.industry().trim() : null);
        company.setTaxCode(normalizeTaxCode(request.taxCode()));
        company.setPhone(normalizePhone(request.phone()));
        company.setEmail(normalizeEmail(request.email()));
        company.setCompanySize(StringUtils.hasText(request.companySize()) ? request.companySize().trim() : null);
        company.setFoundedYear(normalizeFoundedYear(request.foundedYear()));
        company.setCulture(StringUtils.hasText(request.culture()) ? request.culture().trim() : null);
        company.setBenefits(StringUtils.hasText(request.benefits()) ? request.benefits().trim() : null);
        company.setBannerUrl(StringUtils.hasText(request.bannerUrl())
                ? MediaUrls.normalize(request.bannerUrl().trim())
                : null);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getMyCompany(Principal principal) {
        User user = getUser(principal);
        Company company = companyRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Doanh nghiệp chưa tạo hồ sơ"));
        return CompanyResponse.fromEntity(company);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công ty"));
        return CompanyResponse.fromEntity(company);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyPublicResponse> getPublicCompanies(String keyword, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        return companyRepository.searchCompanies(normalizedKeyword, pageable)
                .map(company -> CompanyPublicResponse.fromEntity(
                        company,
                        jobRepository.countByCompanyIdAndStatus(company.getId(), JobStatus.ACTIVE),
                        jobRepository
                                .findTop2ByCompanyIdAndStatusOrderByCreatedAtDesc(company.getId(), JobStatus.ACTIVE)
                                .stream()
                                .map(job -> job.getTitle())
                                .toList()
                ));
    }

    // ===== Admin quản lý chủ sở hữu =====

    @Override
    @Transactional
    public CompanyResponse assignOwner(UUID companyId, String email) {
        Company company = findCompany(companyId);
        if (!StringUtils.hasText(email)) {
            throw new IllegalArgumentException("Vui lòng nhập email nhà tuyển dụng");
        }
        User recruiter = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy tài khoản với email " + email.trim()));
        linkOwner(company, recruiter);
        notificationService.notifyUser(
                recruiter,
                NotificationType.COMPANY_CLAIM_APPROVED,
                "Bạn đã được gán quyền quản lý công ty: " + company.getName(),
                "Quản trị viên đã gán tài khoản của bạn làm chủ sở hữu doanh nghiệp \"" + company.getName() + "\".",
                "/recruiter/company",
                true
        );
        return CompanyResponse.fromEntityWithOwner(company);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyClaimResponse> getPendingClaims() {
        return companyRepository.findByVerificationNoteStartingWith(CompanyClaimNotes.prefix())
                .stream()
                .map(company -> CompanyClaimNotes.parse(company.getVerificationNote())
                        .map(claim -> toClaimResponse(company, claim))
                        .orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    @Override
    @Transactional
    public CompanyResponse approveClaim(UUID companyId) {
        Company company = findCompany(companyId);
        CompanyClaimNotes.Claim claim = CompanyClaimNotes.parse(company.getVerificationNote())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Công ty này không có yêu cầu nhận quyền đang chờ duyệt"));
        User recruiter = userRepository.findById(claim.userId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Tài khoản gửi yêu cầu không còn tồn tại"));
        linkOwner(company, recruiter);
        notificationService.notifyUser(
                recruiter,
                NotificationType.COMPANY_CLAIM_APPROVED,
                "Đã phê duyệt quyền sở hữu công ty",
                "Yêu cầu nhận quyền quản lý doanh nghiệp \"" + company.getName() + "\" của bạn đã được Admin phê duyệt.",
                "/recruiter/company",
                true
        );
        return CompanyResponse.fromEntityWithOwner(company);
    }

    @Override
    @Transactional
    public void rejectClaim(UUID companyId) {
        Company company = findCompany(companyId);
        Optional<CompanyClaimNotes.Claim> parsedClaim = CompanyClaimNotes.parse(company.getVerificationNote());
        if (parsedClaim.isEmpty()) {
            throw new IllegalArgumentException(
                    "Công ty này không có yêu cầu nhận quyền đang chờ duyệt");
        }
        company.setVerificationNote(null);
        companyRepository.save(company);
        userRepository.findById(parsedClaim.get().userId()).ifPresent(recruiter ->
                notificationService.notifyUser(
                        recruiter,
                        NotificationType.COMPANY_CLAIM_REJECTED,
                        "Yêu cầu nhận quyền sở hữu công ty bị từ chối",
                        "Yêu cầu nhận quyền sở hữu công ty \"" + company.getName()
                                + "\" chưa được chấp thuận. Vui lòng kiểm tra lại thông tin tên miền hoặc liên hệ quản trị viên.",
                        "/recruiter/company",
                        true
                )
        );
    }

    // ===== Nhà tuyển dụng nhận công ty =====

    @Override
    @Transactional(readOnly = true)
    public List<ClaimableCompanyResponse> searchClaimable(String keyword, int limit) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : "";
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return companyRepository
                .searchClaimable(normalizedKeyword, PageRequest.of(0, safeLimit))
                .stream()
                .map(ClaimableCompanyResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional
    public CompanyClaimResult claimCompany(ClaimCompanyRequest request, Principal principal) {
        User recruiter = getUser(principal);
        Company company = findCompany(request.companyId());

        if (company.getUser() != null) {
            if (company.getUser().getId().equals(recruiter.getId())) {
                return CompanyClaimResult.claimed(
                        "Bạn đã là chủ sở hữu công ty này.",
                        CompanyResponse.fromEntityWithOwner(company));
            }
            throw new IllegalArgumentException(
                    "Công ty \"" + company.getName() + "\" đã có chủ sở hữu.");
        }

        companyRepository.findByUserId(recruiter.getId()).ifPresent(existing -> {
            throw new IllegalArgumentException(
                    "Tài khoản này đã sở hữu công ty \"" + existing.getName()
                            + "\". Mỗi tài khoản chỉ quản lý một công ty.");
        });

        // Mỗi nhà tuyển dụng chỉ được có một yêu cầu nhận công ty chờ duyệt tại một thời điểm.
        companyRepository.findByVerificationNoteStartingWith(CompanyClaimNotes.prefix())
                .stream()
                .filter(other -> !other.getId().equals(company.getId()))
                .filter(other -> CompanyClaimNotes.parse(other.getVerificationNote())
                        .map(claim -> claim.userId().equals(recruiter.getId()))
                        .orElse(false))
                .findFirst()
                .ifPresent(other -> {
                    throw new IllegalArgumentException(
                            "Bạn đang có yêu cầu nhận công ty \"" + other.getName()
                                    + "\" chờ admin duyệt. Vui lòng chờ kết quả trước khi gửi yêu cầu khác.");
                });

        if (CompanyClaimNotes.isClaim(company.getVerificationNote())) {
            Optional<CompanyClaimNotes.Claim> existingClaim =
                    CompanyClaimNotes.parse(company.getVerificationNote());
            if (existingClaim.isPresent()
                    && existingClaim.get().userId().equals(recruiter.getId())) {
                return CompanyClaimResult.pending(
                        "Yêu cầu nhận công ty đã được gửi trước đó và đang chờ admin duyệt.",
                        CompanyResponse.fromEntity(company));
            }
            throw new IllegalArgumentException(
                    "Công ty đang có một yêu cầu nhận quyền khác chờ admin duyệt.");
        }

        String suppliedWebsite = StringUtils.hasText(request.website())
                ? request.website().trim()
                : null;

        boolean domainMatched = CompanyDomains.matches(recruiter.getEmail(), company.getWebsite())
                || CompanyDomains.matches(recruiter.getEmail(), suppliedWebsite)
                || sameCompanyEmailDomain(recruiter.getEmail(), company.getEmail());

        if (domainMatched) {
            linkOwner(company, recruiter);
            notificationService.notifyUser(
                    recruiter,
                    NotificationType.COMPANY_VERIFIED,
                    "Xác minh quyền sở hữu doanh nghiệp thành công",
                    "Tài khoản của bạn đã được xác minh tự động với doanh nghiệp \"" + company.getName() + "\".",
                    "/recruiter/company",
                    true
            );
            return CompanyClaimResult.claimed(
                    "Email doanh nghiệp khớp tên miền website nên quyền sở hữu đã được xác minh tự động.",
                    CompanyResponse.fromEntityWithOwner(company));
        }

        CompanyClaimNotes.Claim claim = new CompanyClaimNotes.Claim(
                recruiter.getId(),
                recruiter.getEmail(),
                suppliedWebsite != null ? suppliedWebsite : company.getWebsite(),
                Instant.now());
        company.setVerificationNote(CompanyClaimNotes.encode(claim));
        companyRepository.save(company);

        notificationService.notifyAllAdmins(
                NotificationType.COMPANY_CLAIM_SUBMITTED,
                "Yêu cầu nhận quyền sở hữu công ty: " + company.getName(),
                "Nhà tuyển dụng " + recruiter.getFullName() + " (" + recruiter.getEmail()
                        + ") vừa gửi yêu cầu nhận quyền quản lý doanh nghiệp \"" + company.getName() + "\".",
                "/admin/moderation"
        );

        return CompanyClaimResult.pending(
                "Đã gửi yêu cầu nhận công ty. Admin sẽ đối chiếu và duyệt trong thời gian sớm nhất.",
                CompanyResponse.fromEntity(company));
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyClaimResponse getMyClaim(Principal principal) {
        User recruiter = getUser(principal);
        return companyRepository.findByVerificationNoteStartingWith(CompanyClaimNotes.prefix())
                .stream()
                .map(company -> CompanyClaimNotes.parse(company.getVerificationNote())
                        .filter(claim -> claim.userId().equals(recruiter.getId()))
                        .map(claim -> toClaimResponse(company, claim))
                        .orElse(null))
                .filter(java.util.Objects::nonNull)
                .findFirst()
                .orElse(null);
    }

    /** Gắn tài khoản nhà tuyển dụng làm chủ sở hữu và đánh dấu công ty đã xác minh. */
    private void linkOwner(Company company, User recruiter) {
        if (recruiter.getRole() != Role.ROLE_RECRUITER) {
            throw new IllegalArgumentException(
                    "Tài khoản " + recruiter.getEmail() + " không phải nhà tuyển dụng.");
        }
        if (recruiter.getStatus() == UserStatus.BANNED) {
            throw new IllegalArgumentException(
                    "Tài khoản " + recruiter.getEmail() + " đang bị khóa.");
        }
        companyRepository.findByUserId(recruiter.getId()).ifPresent(existing -> {
            if (!existing.getId().equals(company.getId())) {
                throw new IllegalArgumentException(
                        "Tài khoản này đã sở hữu công ty \"" + existing.getName()
                                + "\". Mỗi tài khoản chỉ quản lý một công ty.");
            }
        });

        company.setUser(recruiter);
        company.setVerified(true);
        company.setVerificationNote(null);
        companyRepository.save(company);
    }

    private CompanyClaimResponse toClaimResponse(Company company, CompanyClaimNotes.Claim claim) {
        String requesterName = userRepository.findById(claim.userId())
                .map(User::getFullName)
                .orElse(claim.email());
        return new CompanyClaimResponse(
                company.getId(),
                company.getName(),
                MediaUrls.normalize(company.getLogoUrl()),
                company.getWebsite(),
                claim.userId(),
                claim.email(),
                requesterName,
                claim.requestedAt(),
                CompanyDomains.matches(claim.email(), company.getWebsite())
                        || sameCompanyEmailDomain(claim.email(), company.getEmail())
        );
    }

    private boolean sameCompanyEmailDomain(String recruiterEmail, String companyEmail) {
        return CompanyDomains.matchesAnyCompanyEmailDomain(recruiterEmail, companyEmail);
    }

    private Company findCompany(UUID companyId) {
        return companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công ty"));
    }

    private String normalizeTaxCode(String taxCode) {
        if (!StringUtils.hasText(taxCode)) {
            return null;
        }
        String normalized = taxCode.trim().replaceAll("\\s+", "");
        if (!normalized.matches("^[0-9][0-9-]{9,19}$")) {
            throw new IllegalArgumentException(
                    "Mục [Mã số thuế]: Giá trị \"" + taxCode.trim() + "\" không hợp lệ (chỉ gồm 10-20 chữ số và dấu gạch ngang).");
        }
        return normalized;
    }

    private String normalizePhone(String phone) {
        if (!StringUtils.hasText(phone)) {
            return null;
        }
        String[] parts = phone.trim().split("\\s*(?:[,;|/]|\\s+-\\s+)\\s*");
        List<String> validPhones = new java.util.ArrayList<>();
        for (String part : parts) {
            String token = part.trim();
            if (token.isEmpty()) {
                continue;
            }
            String digits = token.replaceAll("[^0-9]", "");
            if (digits.length() < 7 || digits.length() > 16 || !token.matches("^[0-9+().\\-\\s]{7,30}$")) {
                throw new IllegalArgumentException(
                        "Mục [Số điện thoại]: Giá trị \"" + token + "\" không hợp lệ (mỗi số cần 8-15 chữ số, nhiều số ngăn cách bằng dấu phẩy hoặc gạch ngang).");
            }
            validPhones.add(token);
        }
        if (validPhones.isEmpty()) {
            return null;
        }
        String joined = String.join(" - ", validPhones);
        return joined.length() > 100 ? joined.substring(0, 100) : joined;
    }

    private String normalizeEmail(String email) {
        String normalized = CompanyDomains.normalizeEmailList(email, "Email doanh nghiệp");
        if (normalized != null && normalized.length() > 255) {
            throw new IllegalArgumentException(
                    "Mục [Email doanh nghiệp]: Tổng độ dài các email không được vượt quá 255 ký tự.");
        }
        return normalized;
    }

    private Integer normalizeFoundedYear(Integer foundedYear) {
        if (foundedYear == null) {
            return null;
        }
        int currentYear = java.time.Year.now().getValue();
        if (foundedYear < 1900 || foundedYear > currentYear) {
            throw new IllegalArgumentException(
                    "Mục [Năm thành lập]: Phải nằm trong khoảng từ 1900 đến " + currentYear + ".");
        }
        return foundedYear;
    }

    private String normalizeUrl(String url) {
        if (!StringUtils.hasText(url)) {
            return null;
        }
        String trimmed = url.trim();
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            throw new IllegalArgumentException(
                    "Mục [Website]: Phải bắt đầu bằng http:// hoặc https://.");
        }
        if (trimmed.length() > 255) {
            throw new IllegalArgumentException(
                    "Mục [Website]: Độ dài tối đa là 255 ký tự (hiện tại " + trimmed.length() + " ký tự).");
        }
        return trimmed;
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }
}
