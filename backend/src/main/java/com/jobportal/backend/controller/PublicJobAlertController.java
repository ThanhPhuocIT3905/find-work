package com.jobportal.backend.controller;

import com.jobportal.backend.dto.request.JobAlertRequest;
import com.jobportal.backend.dto.response.JobAlertResponse;
import com.jobportal.backend.service.JobAlertService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/job-alerts")
@RequiredArgsConstructor
public class PublicJobAlertController {

    private final JobAlertService jobAlertService;

    /**
     * Đăng ký nhận thông báo việc làm mới theo tiêu chí tìm kiếm.
     * Không yêu cầu đăng nhập — phù hợp với khách truy cập.
     */
    @PostMapping
    public ResponseEntity<JobAlertResponse> subscribe(@Valid @RequestBody JobAlertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobAlertService.subscribe(request));
    }
}
