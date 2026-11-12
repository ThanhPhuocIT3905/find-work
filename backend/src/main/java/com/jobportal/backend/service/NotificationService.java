package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.NotificationListResponse;
import com.jobportal.backend.dto.response.NotificationResponse;
import com.jobportal.backend.entity.NotificationType;
import com.jobportal.backend.entity.User;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.UUID;

public interface NotificationService {

    NotificationListResponse getMyNotifications(Principal principal, boolean unreadOnly, Pageable pageable);

    long getUnreadCount(Principal principal);

    NotificationResponse markAsRead(UUID id, Principal principal);

    int markAllAsRead(Principal principal);

    void deleteNotification(UUID id, Principal principal);

    void notifyUser(
            User recipient,
            NotificationType type,
            String title,
            String message,
            String targetUrl,
            boolean sendEmail
    );

    void notifyAllAdmins(
            NotificationType type,
            String title,
            String message,
            String targetUrl
    );
}
