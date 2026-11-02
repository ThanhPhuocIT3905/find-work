package com.jobportal.backend.repository.specification;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobStatus;
import com.jobportal.backend.entity.JobType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class JobSpecification {

    public static Specification<Job> filterPublicJobs(
            String keyword,
            String location,
            JobType jobType,
            Integer minSalary,
            String skill
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Chỉ lấy các tin đang ACTIVE
            predicates.add(cb.equal(root.get("status"), JobStatus.ACTIVE));

            // Tìm kiếm theo từ khóa trong title hoặc description
            if (StringUtils.hasText(keyword)) {
                String pattern = "%" + keyword.toLowerCase().trim() + "%";
                Predicate titleLike = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descLike = cb.like(cb.lower(root.get("description")), pattern);
                predicates.add(cb.or(titleLike, descLike));
            }

            // Lọc theo địa điểm
            if (StringUtils.hasText(location)) {
                predicates.add(cb.like(cb.lower(root.get("location")), "%" + location.toLowerCase().trim() + "%"));
            }

            // Lọc theo loại hình công việc (FULL_TIME, REMOTE,...)
            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }

            // Lọc mức lương tối thiểu (vị trí có salary_max >= minSalary hoặc thỏa thuận)
            if (minSalary != null) {
                Predicate salaryOk = cb.greaterThanOrEqualTo(root.get("salaryMax"), minSalary);
                Predicate negotiable = cb.isTrue(root.get("isNegotiable"));
                predicates.add(cb.or(salaryOk, negotiable));
            }

            // Lọc theo skill
            if (StringUtils.hasText(skill)) {
                predicates.add(cb.isMember(skill, root.get("skills")));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}