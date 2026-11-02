package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface CompanyRepository extends JpaRepository<Company, UUID> {
    Optional<Company> findByUserId(UUID userId);
    boolean existsByUserId(UUID userId);
}