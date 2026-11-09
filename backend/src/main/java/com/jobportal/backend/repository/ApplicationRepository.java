package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Application;
import com.jobportal.backend.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {

    boolean existsByJobIdAndUserId(UUID jobId, UUID userId);

    Optional<Application> findByJobIdAndUserId(UUID jobId, UUID userId);

    Page<Application> findAllByUserId(UUID userId, Pageable pageable);

    Page<Application> findAllByJobId(UUID jobId, Pageable pageable);

    List<Application> findAllByJobId(UUID jobId);

    List<Application> findAllByJobCompanyId(UUID companyId);

    Page<Application> findAllByJobIdAndStatus(UUID jobId, ApplicationStatus status, Pageable pageable);

    long countByJobId(UUID jobId);

    long countByJobCompanyId(UUID companyId);

    long countByJobCompanyIdAndStatus(UUID companyId, ApplicationStatus status);

    Optional<Application> findByIdAndJobCompanyId(UUID id, UUID companyId);

    List<Application> findAllByJobCompanyIdOrderByAppliedAtDesc(UUID companyId);

    @Query("""
            SELECT a FROM Application a
            WHERE a.job.company.id = :companyId
              AND (:jobId IS NULL OR a.job.id = :jobId)
              AND (:status IS NULL OR a.status = :status)
              AND (:keyword IS NULL
                   OR LOWER(a.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(a.user.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(a.job.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Application> findByCompanyAndFilters(
            @Param("companyId") UUID companyId,
            @Param("jobId") UUID jobId,
            @Param("status") ApplicationStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    long countByUserId(UUID userId);

    long countByStatus(ApplicationStatus status);

    @Query("""
            SELECT a FROM Application a
            WHERE a.job.id = :jobId
              AND (:status IS NULL OR a.status = :status)
              AND (:keyword IS NULL
                   OR LOWER(a.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(a.user.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Application> findByJobAndFilters(
            @Param("jobId") UUID jobId,
            @Param("status") ApplicationStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Query("""
            SELECT COUNT(a) FROM Application a
            WHERE a.job.id = :jobId
              AND (:status IS NULL OR a.status = :status)
              AND (:keyword IS NULL
                   OR LOWER(a.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(a.user.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    long countByJobAndFilters(
            @Param("jobId") UUID jobId,
            @Param("status") ApplicationStatus status,
            @Param("keyword") String keyword
    );

    @Query("""
            SELECT a FROM Application a
            WHERE a.user.id = :userId
              AND (:status IS NULL OR a.status = :status)
            """)
    Page<Application> findByUserAndStatus(
            @Param("userId") UUID userId,
            @Param("status") ApplicationStatus status,
            Pageable pageable
    );
}
