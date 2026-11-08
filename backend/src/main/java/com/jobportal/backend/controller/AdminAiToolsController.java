package com.jobportal.backend.controller;

import com.jobportal.backend.dto.response.AdminAiResponses;
import com.jobportal.backend.entity.AiToolResult;
import com.jobportal.backend.repository.AiToolResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Quản trị và kiểm duyệt kết quả của các công cụ AI.
 *
 * <p>Chỉ thống kê và cho phép xoá kết quả vi phạm; không thay đổi cấu trúc
 * bảng dữ liệu để tránh migration không cần thiết.</p>
 */
@RestController
@RequestMapping("/api/admin/ai-tools")
@RequiredArgsConstructor
public class AdminAiToolsController {

    private final AiToolResultRepository repository;

    @GetMapping("/stats")
    public ResponseEntity<AdminAiResponses.AdminAiStats> getStats() {
        long total = repository.count();
        long last7Days = repository.countByCreatedAtAfter(
                Instant.now().minus(7, ChronoUnit.DAYS));
        long distinctUsers = repository.countDistinctUsers();

        List<AdminAiResponses.ToolUsage> tools = new ArrayList<>();
        for (Object[] row : repository.countGroupByTool()) {
            String tool = row[0] == null ? "" : row[0].toString();
            long count = row[1] instanceof Number number ? number.longValue() : 0L;
            tools.add(new AdminAiResponses.ToolUsage(tool, count));
        }

        return ResponseEntity.ok(new AdminAiResponses.AdminAiStats(
                total, last7Days, distinctUsers, tools));
    }

    @GetMapping("/recent")
    public ResponseEntity<Page<AdminAiResponses.AdminAiResultItem>> getRecent(
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable
    ) {
        Page<AdminAiResponses.AdminAiResultItem> page = repository
                .findAllWithUser(pageable)
                .map(this::toItem);
        return ResponseEntity.ok(page);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private AdminAiResponses.AdminAiResultItem toItem(AiToolResult result) {
        String email = result.getUser() != null ? result.getUser().getEmail() : null;
        String name = result.getUser() != null ? result.getUser().getFullName() : null;
        return new AdminAiResponses.AdminAiResultItem(
                result.getId(),
                result.getTool(),
                result.getTitle(),
                result.getScore(),
                email,
                name,
                result.getCreatedAt()
        );
    }
}
