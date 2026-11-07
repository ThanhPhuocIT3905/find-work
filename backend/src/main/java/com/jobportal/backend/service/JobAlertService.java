package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.JobAlertRequest;
import com.jobportal.backend.dto.response.JobAlertResponse;

public interface JobAlertService {

    /**
     * Đăng ký nhận thông báo việc làm. Nếu tiêu chí đã tồn tại thì trả lại bản ghi cũ
     * thay vì tạo trùng.
     */
    JobAlertResponse subscribe(JobAlertRequest request);

    long countActive();
}
