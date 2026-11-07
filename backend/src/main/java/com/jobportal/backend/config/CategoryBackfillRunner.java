package com.jobportal.backend.config;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.util.JobCategories;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Gán ngành nghề cho các tin tuyển dụng cũ chưa có category.
 * Chạy một lần cho mỗi tin nên có thể chạy lại an toàn (idempotent).
 */
@Component
@Order(50)
@RequiredArgsConstructor
@Slf4j
public class CategoryBackfillRunner implements ApplicationRunner {

    private final JobRepository jobRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<Job> jobs = jobRepository.findJobsWithoutCategory();
        int updated = 0;
        for (Job job : jobs) {
            String inferred = JobCategories.infer(job.getTitle(), job.getSkills(), job.getDescription());
            job.setCategory(inferred);
            updated += 1;
        }

        // Nâng cấp các tin đang ở nhóm "Khác" nếu có thể suy đoán ngành nghề cụ thể hơn.
        List<Job> otherJobs = jobRepository.findByCategory(JobCategories.OTHER);
        for (Job job : otherJobs) {
            String inferred = JobCategories.infer(job.getTitle(), job.getSkills(), job.getDescription());
            if (!JobCategories.OTHER.equals(inferred)) {
                job.setCategory(inferred);
                jobs.add(job);
                updated += 1;
            }
        }

        if (updated == 0) {
            return;
        }
        jobRepository.saveAll(jobs);
        log.info("Đã gán ngành nghề cho {} tin tuyển dụng cũ", updated);
    }
}
