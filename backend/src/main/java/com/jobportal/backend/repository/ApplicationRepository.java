package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {
    boolean existsByJobIdAndUserId(UUID jobId, UUID userId);
    Optional<Application> findByJobIdAndUserId(UUID jobId, UUID userId);
    Page<Application> findAllByUserId(UUID userId, Pageable pageable);
    Page<Application> findAllByJobId(UUID jobId, Pageable pageable);
}
