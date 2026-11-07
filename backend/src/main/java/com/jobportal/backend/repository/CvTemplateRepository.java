package com.jobportal.backend.repository;

import com.jobportal.backend.entity.CvTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CvTemplateRepository extends JpaRepository<CvTemplate, UUID> {

    List<CvTemplate> findByIsActiveTrueOrderByOrderIndexAsc();

    Optional<CvTemplate> findByCode(String code);
}
