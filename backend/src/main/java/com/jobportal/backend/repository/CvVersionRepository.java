package com.jobportal.backend.repository;

import com.jobportal.backend.entity.CvVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CvVersionRepository extends JpaRepository<CvVersion, UUID> {

    List<CvVersion> findByCvIdOrderByCreatedAtDesc(UUID cvId);

    List<CvVersion> findByCvIdOrderByCreatedAtAsc(UUID cvId);

    long countByCvId(UUID cvId);

    void deleteByCvId(UUID cvId);
}
