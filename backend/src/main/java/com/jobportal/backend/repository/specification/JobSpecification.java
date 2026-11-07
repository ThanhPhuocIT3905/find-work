package com.jobportal.backend.repository.specification;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class JobSpecification {

    public static Specification<Job> filterPublicJobs(
            String keyword,
            String location,
            String category,
            JobType jobType,
            Integer minSalary,
            String skill,
            UUID companyId
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Chỉ lấy các tin đang ACTIVE và còn trong hạn nộp
            predicates.add(cb.equal(root.get("status"), JobStatus.ACTIVE));

            Instant now = Instant.now();
            Predicate noDeadline = cb.isNull(root.get("deadline"));
            Predicate notExpired = cb.greaterThanOrEqualTo(root.get("deadline"), now);
            predicates.add(cb.or(noDeadline, notExpired));

            // Lọc theo công ty (trang thông tin doanh nghiệp)
            if (companyId != null) {
                predicates.add(cb.equal(root.get("company").get("id"), companyId));
            }

            // Tìm kiếm theo từ khóa trong tiêu đề, mô tả hoặc tên công ty
            if (StringUtils.hasText(keyword)) {
                String pattern = "%" + keyword.toLowerCase().trim() + "%";
                Predicate titleLike = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descLike = cb.like(cb.lower(root.get("description")), pattern);
                Join<Object, Object> companyJoin = root.join("company", JoinType.LEFT);
                Predicate companyLike = cb.like(cb.lower(companyJoin.get("name")), pattern);
                predicates.add(cb.or(titleLike, descLike, companyLike));
            }

            // Lọc theo địa điểm
            if (StringUtils.hasText(location)) {
                predicates.add(cb.like(
                        cb.lower(root.get("location")),
                        "%" + location.toLowerCase().trim() + "%"
                ));
            }

            // Lọc theo loại hình công việc (FULL_TIME, REMOTE,...)
            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }

            // Lọc theo ngành nghề
            if (StringUtils.hasText(category)) {
                predicates.add(cb.equal(root.get("category"), category.trim()));
            }

            // Lọc mức lương tối thiểu (vị trí có salary_max >= minSalary hoặc thỏa thuận)
            if (minSalary != null) {
                Predicate salaryOk = cb.greaterThanOrEqualTo(root.get("salaryMax"), minSalary);
                Predicate negotiable = cb.isTrue(root.get("isNegotiable"));
                predicates.add(cb.or(salaryOk, negotiable));
            }

            // Lọc theo skill
            if (StringUtils.hasText(skill)) {
                predicates.add(cb.isMember(skill.trim(), root.get("skills")));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
