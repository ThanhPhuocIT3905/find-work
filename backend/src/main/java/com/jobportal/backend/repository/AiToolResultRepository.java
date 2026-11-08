package com.jobportal.backend.repository;

import com.jobportal.backend.entity.AiToolResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AiToolResultRepository extends JpaRepository<AiToolResult, UUID> {

    List<AiToolResult> findTop20ByUserIdAndToolOrderByCreatedAtDesc(UUID userId, String tool);

    List<AiToolResult> findTop20ByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<AiToolResult> findByIdAndUserId(UUID id, UUID userId);

    // Dành cho quản trị viên
    @Query(value = "SELECT r FROM AiToolResult r JOIN FETCH r.user ORDER BY r.createdAt DESC",
            countQuery = "SELECT COUNT(r) FROM AiToolResult r")
    Page<AiToolResult> findAllWithUser(Pageable pageable);

    long countByCreatedAtAfter(Instant instant);

    @Query("SELECT r.tool, COUNT(r) FROM AiToolResult r GROUP BY r.tool ORDER BY COUNT(r) DESC")
    List<Object[]> countGroupByTool();

    @Query("SELECT COUNT(DISTINCT r.user.id) FROM AiToolResult r")
    long countDistinctUsers();
}
