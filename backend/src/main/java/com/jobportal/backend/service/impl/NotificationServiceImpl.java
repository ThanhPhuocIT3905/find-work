package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.response.NotificationListResponse;
import com.jobportal.backend.dto.response.NotificationResponse;
import com.jobportal.backend.entity.Notification;
import com.jobportal.backend.entity.NotificationType;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.NotificationRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.EmailNotificationService;
import com.jobportal.backend.service.NotificationService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final EmailNotificationService emailNotificationService;
    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    void ensureNotificationsTable() {
        try {
            jdbcTemplate.execute("""
                    CREATE TABLE IF NOT EXISTS public.notifications (
                        id UUID PRIMARY KEY,
                        user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
                        type VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
                        title VARCHAR(255) NOT NULL,
                        message TEXT NOT NULL,
                        target_url VARCHAR(500),
                        is_read BOOLEAN NOT NULL DEFAULT FALSE,
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    )
                    """);
            jdbcTemplate.execute("""
                    CREATE INDEX IF NOT EXISTS idx_notifications_user_created
                    ON public.notifications (user_id, created_at DESC)
                    """);
            // 1. Tự động đồng bộ thông báo cho tất cả lịch phỏng vấn đã có trong DB
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        a.user_id,
                        'INTERVIEW_SCHEDULED',
                        'Thư mời phỏng vấn: ' || j.title,
                        c.name || ' đã lên lịch phỏng vấn vị trí "' || j.title || '"'
                            || COALESCE(' • Địa điểm/Link: ' || COALESCE(NULLIF(i.location, ''), NULLIF(i.meeting_link, '')), '')
                            || COALESCE(' • Người PV: ' || NULLIF(i.interviewer_name, ''), '')
                            || ' (' || COALESCE(i.duration_minutes, 60) || ' phút).',
                        '/candidate/applications',
                        FALSE,
                        COALESCE(i.created_at, NOW())
                    FROM public.interviews i
                    JOIN public.applications a ON a.id = i.application_id
                    JOIN public.jobs j ON j.id = a.job_id
                    JOIN public.companies c ON c.id = j.company_id
                    WHERE NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = a.user_id
                            AND n.type = 'INTERVIEW_SCHEDULED'
                            AND n.title = 'Thư mời phỏng vấn: ' || j.title
                      )
                    """);
            // 2. Tự động đồng bộ thông báo cho các hồ sơ đã được cập nhật trạng thái (Trúng tuyển, Vào vòng trong, Đang xem xét...)
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        a.user_id,
                        'APPLICATION_STATUS_CHANGED',
                        'Cập nhật hồ sơ: ' || j.title,
                        c.name || ' đã cập nhật trạng thái hồ sơ vị trí "' || j.title || '" sang: '
                            || CASE a.status
                                WHEN 'ACCEPTED' THEN 'Chúc mừng! Bạn đã trúng tuyển'
                                WHEN 'SHORTLISTED' THEN 'Hồ sơ phù hợp / Mời phỏng vấn'
                                WHEN 'REVIEWING' THEN 'Đang xem xét hồ sơ'
                                WHEN 'REJECTED' THEN 'Chưa phù hợp trong đợt tuyển này'
                                ELSE a.status
                               END || '.',
                        '/candidate/applications',
                        FALSE,
                        COALESCE(a.applied_at, NOW())
                    FROM public.applications a
                    JOIN public.jobs j ON j.id = a.job_id
                    JOIN public.companies c ON c.id = j.company_id
                    WHERE a.status <> 'APPLIED'
                      AND NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = a.user_id
                            AND n.type = 'APPLICATION_STATUS_CHANGED'
                            AND n.title = 'Cập nhật hồ sơ: ' || j.title
                      )
                    """);
            // 3. [NHÀ TUYỂN DỤNG] Đồng bộ thông báo hồ sơ ứng viên đã nộp vào tin tuyển dụng của công ty
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        c.user_id,
                        'APPLICATION_RECEIVED',
                        'Hồ sơ ứng tuyển: ' || j.title,
                        'Ứng viên ' || u.full_name || ' (' || u.email || ') đã nộp CV ứng tuyển vị trí "' || j.title || '".',
                        '/recruiter/applications?jobId=' || j.id,
                        FALSE,
                        COALESCE(a.applied_at, NOW())
                    FROM public.applications a
                    JOIN public.jobs j ON j.id = a.job_id
                    JOIN public.companies c ON c.id = j.company_id
                    JOIN public.users u ON u.id = a.user_id
                    WHERE c.user_id IS NOT NULL
                      AND NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = c.user_id
                            AND n.type = 'APPLICATION_RECEIVED'
                            AND n.message LIKE '%' || u.email || '%'
                            AND n.title = 'Hồ sơ ứng tuyển: ' || j.title
                      )
                    """);
            // 4. [NHÀ TUYỂN DỤNG] Đồng bộ thông báo nhắc lịch phỏng vấn của doanh nghiệp
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        c.user_id,
                        'INTERVIEW_SCHEDULED',
                        'Lịch phỏng vấn ứng viên: ' || u.full_name,
                        'Phỏng vấn vị trí "' || j.title || '" với ứng viên ' || u.full_name
                            || COALESCE(' • Địa điểm/Link: ' || COALESCE(NULLIF(i.location, ''), NULLIF(i.meeting_link, '')), '')
                            || COALESCE(' • Người PV: ' || NULLIF(i.interviewer_name, ''), '') || '.',
                        '/recruiter/interviews',
                        FALSE,
                        COALESCE(i.created_at, NOW())
                    FROM public.interviews i
                    JOIN public.applications a ON a.id = i.application_id
                    JOIN public.jobs j ON j.id = a.job_id
                    JOIN public.companies c ON c.id = j.company_id
                    JOIN public.users u ON u.id = a.user_id
                    WHERE c.user_id IS NOT NULL
                      AND NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = c.user_id
                            AND n.type = 'INTERVIEW_SCHEDULED'
                            AND n.title = 'Lịch phỏng vấn ứng viên: ' || u.full_name
                      )
                    """);
            // 5. [NHÀ TUYỂN DỤNG] Đồng bộ thông báo trạng thái xác minh hồ sơ công ty
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        c.user_id,
                        CASE WHEN c.is_verified THEN 'COMPANY_VERIFIED' ELSE 'SYSTEM' END,
                        CASE WHEN c.is_verified
                             THEN 'Doanh nghiệp đã xác minh: ' || c.name
                             ELSE 'Hoàn thiện xác minh doanh nghiệp: ' || c.name
                        END,
                        CASE WHEN c.is_verified
                             THEN 'Hồ sơ doanh nghiệp "' || c.name || '" đã được xác minh chính thức trên hệ thống FindWork.'
                             ELSE 'Doanh nghiệp "' || c.name || '" hiện chưa xác minh. Hãy bổ sung đầy đủ Mã số thuế, Website và Email tên miền công ty để được cấp tích xanh xác minh.'
                        END,
                        '/recruiter/company',
                        FALSE,
                        COALESCE(c.created_at, NOW())
                    FROM public.companies c
                    WHERE c.user_id IS NOT NULL
                      AND NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = c.user_id
                            AND n.target_url = '/recruiter/company'
                      )
                    """);
            // 6. [ADMIN] Đồng bộ thông báo kiểm duyệt doanh nghiệp & tin tuyển dụng cho Quản trị viên
            jdbcTemplate.execute("""
                    INSERT INTO public.notifications (id, user_id, type, title, message, target_url, is_read, created_at)
                    SELECT
                        gen_random_uuid(),
                        admin_u.id,
                        'COMPANY_CLAIM_SUBMITTED',
                        'Kiểm duyệt hệ thống doanh nghiệp & tin đăng',
                        'Hiện có ' || (SELECT COUNT(*) FROM public.companies WHERE is_verified = FALSE)
                            || ' doanh nghiệp chưa xác minh và '
                            || (SELECT COUNT(*) FROM public.jobs WHERE status = 'ACTIVE')
                            || ' tin tuyển dụng đang hoạt động. Bấm để kiểm tra và quản lý.',
                        '/admin/companies',
                        FALSE,
                        NOW()
                    FROM public.users admin_u
                    WHERE admin_u.role = 'ROLE_ADMIN'
                      AND NOT EXISTS (
                          SELECT 1 FROM public.notifications n
                          WHERE n.user_id = admin_u.id
                      )
                    """);
        } catch (Exception ex) {
            log.debug("Bỏ qua khởi tạo bảng notifications: {}", ex.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationListResponse getMyNotifications(
            Principal principal, boolean unreadOnly, Pageable pageable) {
        User user = getUser(principal);
        Page<Notification> page = notificationRepository.findByUserAndFilter(user.getId(), unreadOnly, pageable);
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(user.getId());

        List<NotificationResponse> items = page.getContent().stream()
                .map(NotificationResponse::fromEntity)
                .toList();

        return new NotificationListResponse(
                items,
                unreadCount,
                page.getTotalElements(),
                page.getTotalPages(),
                page.getNumber()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(Principal principal) {
        User user = getUser(principal);
        return notificationRepository.countByUserIdAndIsReadFalse(user.getId());
    }

    @Override
    @Transactional
    public NotificationResponse markAsRead(UUID id, Principal principal) {
        User user = getUser(principal);
        Notification notification = notificationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo"));
        if (!Boolean.TRUE.equals(notification.getIsRead())) {
            notification.setIsRead(true);
            notification = notificationRepository.save(notification);
        }
        return NotificationResponse.fromEntity(notification);
    }

    @Override
    @Transactional
    public int markAllAsRead(Principal principal) {
        User user = getUser(principal);
        return notificationRepository.markAllAsReadByUserId(user.getId());
    }

    @Override
    @Transactional
    public void deleteNotification(UUID id, Principal principal) {
        User user = getUser(principal);
        Notification notification = notificationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo"));
        notificationRepository.delete(notification);
    }

    @Override
    @Transactional
    public void notifyUser(
            User recipient,
            NotificationType type,
            String title,
            String message,
            String targetUrl,
            boolean sendEmail
    ) {
        if (recipient == null) {
            return;
        }
        try {
            Notification notification = Notification.builder()
                    .user(recipient)
                    .type(type == null ? NotificationType.SYSTEM : type)
                    .title(title)
                    .message(message)
                    .targetUrl(targetUrl)
                    .isRead(false)
                    .build();
            notificationRepository.save(notification);

            if (sendEmail) {
                emailNotificationService.sendNotificationEmail(
                        recipient.getEmail(),
                        recipient.getFullName(),
                        title,
                        message,
                        targetUrl
                );
            }
        } catch (Exception ex) {
            log.warn("Không thể lưu thông báo cho user {}: {}", recipient.getEmail(), ex.getMessage());
        }
    }

    @Override
    @Transactional
    public void notifyAllAdmins(
            NotificationType type,
            String title,
            String message,
            String targetUrl
    ) {
        try {
            List<User> admins = userRepository.findByRole(Role.ROLE_ADMIN);
            for (User admin : admins) {
                notifyUser(admin, type, title, message, targetUrl, false);
            }
        } catch (Exception ex) {
            log.warn("Không thể gửi thông báo tới Admin: {}", ex.getMessage());
        }
    }

    private User getUser(Principal principal) {
        if (principal == null) {
            throw new ResourceNotFoundException("Người dùng không tồn tại");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }
}
