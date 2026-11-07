package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.request.JobAlertRequest;
import com.jobportal.backend.dto.response.JobAlertResponse;
import com.jobportal.backend.entity.JobAlert;
import com.jobportal.backend.repository.JobAlertRepository;
import com.jobportal.backend.service.JobAlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobAlertServiceImpl implements JobAlertService {

    private final JobAlertRepository jobAlertRepository;

    @Override
    @Transactional
    public JobAlertResponse subscribe(JobAlertRequest request) {
        String email = normalize(request.email());
        String keyword = normalize(request.keyword());
        String location = normalize(request.location());
        String category = normalize(request.category());

        List<JobAlert> duplicates = jobAlertRepository.findDuplicates(email, keyword, location, category);
        JobAlert alert = duplicates.isEmpty()
                ? jobAlertRepository.saveAndFlush(JobAlert.builder()
                        .email(email)
                        .keyword(keyword)
                        .location(location)
                        .category(category)
                        .build())
                : duplicates.get(0);

        return toResponse(alert);
    }

    @Override
    @Transactional(readOnly = true)
    public long countActive() {
        return jobAlertRepository.countByIsActiveTrue();
    }

    private static String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static JobAlertResponse toResponse(JobAlert alert) {
        return new JobAlertResponse(
                alert.getId(),
                alert.getEmail(),
                alert.getKeyword(),
                alert.getLocation(),
                alert.getCategory(),
                alert.getCreatedAt()
        );
    }
}
