package com.jobportal.backend.repository;

import com.jobportal.backend.entity.CoverLetter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CoverLetterRepository extends JpaRepository<CoverLetter, UUID> {

    Optional<CoverLetter> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByIdAndUserId(UUID id, UUID userId);

    Page<CoverLetter> findAllByUserIdOrderByUpdatedAtDesc(UUID userId, Pageable pageable);

    @Query("""
            SELECT cl FROM CoverLetter cl
            WHERE cl.userId = :userId
              AND (:keyword IS NULL
                   OR LOWER(cl.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(cl.position) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(cl.companyName) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY cl.updatedAt DESC
            """)
    Page<CoverLetter> findByUserAndFilters(
            @Param("userId") UUID userId,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    void deleteByIdAndUserId(UUID id, UUID userId);
}
