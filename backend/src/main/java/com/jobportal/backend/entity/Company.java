package com.jobportal.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "companies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    /**
     * Tài khoản nhà tuyển dụng sở hữu hồ sơ.
     * Có thể null với công ty do admin tạo từ luồng nhập tin (công ty "chưa có chủ"),
     * sau đó nhà tuyển dụng có thể nhận quyền sở hữu.
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "logo_url", columnDefinition = "TEXT")
    private String logoUrl;

    @Column(length = 255)
    private String website;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 150)
    private String location;

    @Column(length = 150)
    private String industry;

    @Column(name = "tax_code", length = 50)
    private String taxCode;

    @Column(length = 100)
    private String phone;

    @Column(length = 255)
    private String email;

    @Column(name = "company_size", length = 50)
    private String companySize;

    @Column(name = "founded_year")
    private Integer foundedYear;

    @Column(columnDefinition = "TEXT")
    private String culture;

    @Column(columnDefinition = "TEXT")
    private String benefits;

    @Column(name = "banner_url", columnDefinition = "TEXT")
    private String bannerUrl;

    // Dùng default false ở mức DB để an toàn khi thêm cột vào bảng đã có dữ liệu.
    @Column(name = "is_verified", columnDefinition = "boolean default false")
    @Builder.Default
    private Boolean verified = false;

    @Column(name = "verification_note", columnDefinition = "TEXT")
    private String verificationNote;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}