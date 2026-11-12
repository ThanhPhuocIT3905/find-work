package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "cv_skills", indexes = @Index(name = "ix_cv_skills_cv", columnList = "cv_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CvSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cv_id", nullable = false)
    private Cv cv;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(length = 255)
    private String level;

    /** technical | soft | certificate | award | activity | interest | reference */
    @Column(nullable = false, length = 20)
    @Builder.Default
    private String category = "technical";

    @Column(name = "order_index", nullable = false)
    @Builder.Default
    private Integer orderIndex = 0;
}
