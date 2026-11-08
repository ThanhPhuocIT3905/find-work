package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Lịch sử kết quả của các công cụ AI (luyện phỏng vấn, phân tích kỹ năng,
 * định hướng nghề nghiệp, lộ trình học, JD, sàng lọc CV...).
 *
 * <p>Kết quả được lưu dưới dạng JSON để mỗi công cụ có thể tiến hoá cấu trúc
 * mà không cần thêm bảng riêng.</p>
 */
@Entity
@Table(name = "ai_tool_results", indexes = {
        @Index(name = "ix_ai_tool_user", columnList = "user_id"),
        @Index(name = "ix_ai_tool_tool", columnList = "tool"),
        @Index(name = "ix_ai_tool_created", columnList = "created_at")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiToolResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 60)
    private String tool;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "score")
    private Integer score;

    @Column(name = "input_data", columnDefinition = "TEXT")
    private String inputData;

    @Column(name = "result_data", columnDefinition = "TEXT")
    private String resultData;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
