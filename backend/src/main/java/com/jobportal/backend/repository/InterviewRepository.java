package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Interview;
import com.jobportal.backend.entity.InterviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InterviewRepository extends JpaRepository<Interview, UUID> {

    Optional<Interview> findByIdAndApplicationJobCompanyId(UUID id, UUID companyId);

    @Query("""
            SELECT i FROM Interview i
            WHERE i.application.job.company.id = :companyId
              AND (:status IS NULL OR i.status = :status)
              AND i.scheduledAt >= :from
              AND i.scheduledAt <= :to
            """)
    Page<Interview> findByCompanyAndFilters(
            @Param("companyId") UUID companyId,
            @Param("status") InterviewStatus status,
            @Param("from") Instant from,
            @Param("to") Instant to,
            Pageable pageable
    );

    List<Interview> findTop5ByApplicationJobCompanyIdAndStatusAndScheduledAtAfterOrderByScheduledAtAsc(
            UUID companyId, InterviewStatus status, Instant after);

    @Query("""
            SELECT i FROM Interview i
            JOIN FETCH i.application a
            JOIN FETCH a.job j
            JOIN FETCH j.company c
            JOIN FETCH a.user u
            WHERE u.id = :userId
            ORDER BY i.scheduledAt DESC
            """)
    List<Interview> findByApplicationUserIdOrderByScheduledAtAsc(@Param("userId") UUID userId);
}
