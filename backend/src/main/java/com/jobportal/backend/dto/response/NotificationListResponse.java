package com.jobportal.backend.dto.response;

import java.util.List;

public record NotificationListResponse(
        List<NotificationResponse> items,
        long unreadCount,
        long totalElements,
        int totalPages,
        int page
) {
}
