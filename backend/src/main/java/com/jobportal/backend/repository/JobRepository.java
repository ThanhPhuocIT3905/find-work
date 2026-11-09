package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID>, JpaSpecificationExecutor<Job> {

    Page<Job> findAllByCompanyId(UUID companyId, Pageable pageable);

    List<Job> findAllByCompanyId(UUID companyId);

    Page<Job> findAllByCompanyIdAndStatus(UUID companyId, JobStatus status, Pageable pageable);

    List<Job> findTop2ByCompanyIdAndStatusOrderByCreatedAtDesc(UUID companyId, JobStatus status);

    @Query("SELECT j FROM Job j WHERE j.category IS NULL OR TRIM(j.category) = ''")
    List<Job> findJobsWithoutCategory();

    List<Job> findByCategory(String category);

    long countByCompanyId(UUID companyId);

    long countByStatus(JobStatus status);

    long countByCompanyIdAndStatus(UUID companyId, JobStatus status);

    long countByStatusAndDeadlineBefore(JobStatus status, Instant deadline);

    @Query("""
            SELECT COUNT(j) FROM Job j
            WHERE j.company.id = :companyId
              AND (:status IS NULL OR j.status = :status)
              AND (:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    long countByCompanyAndFilters(
            @Param("companyId") UUID companyId,
            @Param("status") JobStatus status,
            @Param("keyword") String keyword
    );

    @Query("""
            SELECT j FROM Job j
            WHERE j.company.id = :companyId
              AND (:status IS NULL OR j.status = :status)
              AND (:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Job> findByCompanyAndFilters(
            @Param("companyId") UUID companyId,
            @Param("status") JobStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Query("""
            SELECT j FROM Job j
            WHERE (:keyword IS NULL
                   OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(j.company.name) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:status IS NULL OR j.status = :status)
            """)
    Page<Job> searchAdminJobs(
            @Param("keyword") String keyword,
            @Param("status") JobStatus status,
            Pageable pageable
    );

    @Query("""
            SELECT j.category, COUNT(j) FROM Job j
            WHERE j.status = :status
              AND (j.deadline IS NULL OR j.deadline >= :now)
            GROUP BY j.category
            """)
    List<Object[]> countActiveJobsByCategory(
            @Param("status") JobStatus status,
            @Param("now") Instant now
    );
}
