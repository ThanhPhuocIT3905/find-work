package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Cv;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CvRepository extends JpaRepository<Cv, UUID> {

    List<Cv> findByUserIdOrderByUpdatedAtDesc(UUID userId);

    Optional<Cv> findByIdAndUserId(UUID id, UUID userId);

    long countByUserId(UUID userId);
}
