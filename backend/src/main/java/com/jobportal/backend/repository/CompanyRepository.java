package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CompanyRepository extends JpaRepository<Company, UUID> {

    Optional<Company> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);

    @Query("""
            SELECT c FROM Company c
            WHERE (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Company> searchCompanies(@Param("keyword") String keyword, Pageable pageable);

    @Query("""
            SELECT COUNT(c) FROM Company c
            WHERE (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.location, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    long countByKeyword(@Param("keyword") String keyword);
}
