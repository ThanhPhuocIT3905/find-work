package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * CV do ứng viên tạo bằng công cụ Tạo CV AI.
 * Mỗi CV thuộc về một người dùng và có thể có nhiều phiên bản lưu trữ.
 */
@Entity
@Table(name = "cvs", indexes = {
        @Index(name = "ix_cvs_user", columnList = "user_id"),
        @Index(name = "ix_cvs_updated", columnList = "updated_at")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cv {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "template_code", nullable = false, length = 50)
    @Builder.Default
    private String templateCode = "modern";

    @Column(name = "accent_color", nullable = false, length = 20)
    @Builder.Default
    private String accentColor = "#0069DB";

    @Column(name = "font_family", nullable = false, length = 50)
    @Builder.Default
    private String fontFamily = "Nunito Sans";

    @Column(name = "target_position", length = 150)
    private String targetPosition;

    @Column(name = "target_category", length = 100)
    private String targetCategory;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String language = "vi";

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "DRAFT";

    @OneToOne(mappedBy = "cv", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private CvPersonalInfo personalInfo;

    @OneToMany(mappedBy = "cv", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<CvExperience> experiences = new ArrayList<>();

    @OneToMany(mappedBy = "cv", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<CvEducation> educations = new ArrayList<>();

    @OneToMany(mappedBy = "cv", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<CvProject> projects = new ArrayList<>();

    @OneToMany(mappedBy = "cv", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<CvSkill> skills = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
