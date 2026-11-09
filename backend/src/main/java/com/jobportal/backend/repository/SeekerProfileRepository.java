package com.jobportal.backend.repository;

import com.jobportal.backend.entity.SeekerProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SeekerProfileRepository extends JpaRepository<SeekerProfile, UUID> {
    Optional<SeekerProfile> findByUserId(UUID userId);
    boolean existsByUserId(UUID userId);

    @Query(value = """
            SELECT p.id, p.user_id, p.full_name, p.phone, p.title, p.bio, p.resume_url,
                   p.skills, p.created_at, p.updated_at
            FROM seeker_profiles p
            JOIN users u ON u.id = p.user_id
            WHERE u.role = 'ROLE_CANDIDATE'
              AND u.status = 'ACTIVE'
              AND (:keyword = ''
                   OR LOWER(COALESCE(p.full_name, u.full_name)) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(p.title, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(p.bio, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:skill = ''
                   OR EXISTS (
                       SELECT 1 FROM unnest(COALESCE(p.skills, ARRAY[]::text[])) s
                       WHERE LOWER(s) LIKE LOWER(CONCAT('%', :skill, '%'))
                   ))
            ORDER BY p.updated_at DESC NULLS LAST
            """, countQuery = """
            SELECT COUNT(*)
            FROM seeker_profiles p
            JOIN users u ON u.id = p.user_id
            WHERE u.role = 'ROLE_CANDIDATE'
              AND u.status = 'ACTIVE'
              AND (:keyword = ''
                   OR LOWER(COALESCE(p.full_name, u.full_name)) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(p.title, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(p.bio, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:skill = ''
                   OR EXISTS (
                       SELECT 1 FROM unnest(COALESCE(p.skills, ARRAY[]::text[])) s
                       WHERE LOWER(s) LIKE LOWER(CONCAT('%', :skill, '%'))
                   ))
            """, nativeQuery = true)
    Page<SeekerProfile> searchCandidates(
            @Param("keyword") String keyword,
            @Param("skill") String skill,
            Pageable pageable
    );
}
