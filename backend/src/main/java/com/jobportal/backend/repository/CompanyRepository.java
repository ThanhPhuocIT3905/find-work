package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CompanyRepository extends JpaRepository<Company, UUID> {

    Optional<Company> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);

    Optional<Company> findFirstByNameIgnoreCase(String name);

    Optional<Company> findFirstByWebsiteIgnoreCase(String website);

    /** Các công ty đang có yêu cầu nhận quyền chờ admin duyệt. */
    List<Company> findByVerificationNoteStartingWith(String prefix);

    /** Công ty chưa có chủ sở hữu, tìm theo tên hoặc website. */
    @Query("""
            SELECT c FROM Company c
            WHERE c.user IS NULL
              AND (c.verificationNote IS NULL
                   OR c.verificationNote NOT LIKE '[CLAIM_REQUEST]%')
              AND (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.website, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY c.name ASC
            """)
    List<Company> searchClaimable(@Param("keyword") String keyword, Pageable pageable);

    @Query("""
            SELECT c FROM Company c
            WHERE (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.industry, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Company> searchCompanies(@Param("keyword") String keyword, Pageable pageable);

    @Query("""
            SELECT c FROM Company c
            LEFT JOIN c.user u
            WHERE (:keyword IS NULL OR :keyword = ''
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.industry, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.taxCode, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.website, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(u.email, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:verified IS NULL
                   OR (:verified = TRUE AND c.verified = TRUE)
                   OR (:verified = FALSE AND (c.verified IS NULL OR c.verified = FALSE)))
              AND (:hasOwner IS NULL
                   OR (:hasOwner = TRUE AND c.user IS NOT NULL)
                   OR (:hasOwner = FALSE AND c.user IS NULL))
            """)
    Page<Company> searchAdminCompanies(
            @Param("keyword") String keyword,
            @Param("verified") Boolean verified,
            @Param("hasOwner") Boolean hasOwner,
            Pageable pageable
    );

    @Query("""
            SELECT COUNT(c) FROM Company c
            WHERE (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    long countByKeyword(@Param("keyword") String keyword);
}
