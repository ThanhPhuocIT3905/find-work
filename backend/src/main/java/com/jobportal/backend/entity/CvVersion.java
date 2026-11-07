package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Ảnh chụp (snapshot) nội dung CV tại một thời điểm, dùng cho tính năng
 * "Lưu nhiều phiên bản CV".
 */
@Entity
@Table(name = "cv_versions", indexes = @Index(name = "ix_cv_versions_cv", columnList = "cv_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CvVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cv_id", nullable = false)
    private Cv cv;

    @Column(nullable = false, length = 150)
    private String name;

    /** Nội dung CV dạng JSON. */
    @Column(columnDefinition = "TEXT", nullable = false)
    private String snapshot;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
