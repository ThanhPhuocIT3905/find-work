package com.jobportal.backend.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** DTO cho trang quản trị công cụ AI: thống kê và danh sách kết quả gần đây. */
public final class AdminAiResponses {

    private AdminAiResponses() {
    }

    public record ToolUsage(String tool, long count) {
    }

    public record AdminAiStats(
            long totalResults,
            long resultsLast7Days,
            long distinctUsers,
            List<ToolUsage> tools
    ) {
    }

    public record AdminAiResultItem(
            UUID id,
            String tool,
            String title,
            Integer score,
            String userEmail,
            String userName,
            Instant createdAt
    ) {
    }
}
