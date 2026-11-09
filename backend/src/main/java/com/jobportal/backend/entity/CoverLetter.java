package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cover_letters",
        indexes = {
                @Index(name = "idx_cover_letters_user_id", columnList = "user_id"),
                @Index(name = "idx_cover_letters_job_id", columnList = "job_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoverLetter {

    public enum CoverLetterStatus {
        DRAFT, FINAL
    }

    public enum CoverLetterLength {
        SHORT, STANDARD, DETAILED
    }

    public enum CoverLetterStyle {
        PROFESSIONAL, FORMAL, CONCISE, FRIENDLY
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id")
    private Job job;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "position", nullable = false, length = 200)
    private String position;

    @Column(name = "company_name", nullable = false, length = 200)
    private String companyName;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "language", nullable = false, length = 10)
    @Builder.Default
    private String language = "vi";

    @Column(name = "style", nullable = false, length = 30)
    @Builder.Default
    private String style = "professional";

    @Column(name = "length", nullable = false, length = 20)
    @Builder.Default
    private String length = "standard";

    @Column(name = "version", nullable = false)
    @Builder.Default
    private Integer version = 1;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private CoverLetterStatus status = CoverLetterStatus.DRAFT;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
