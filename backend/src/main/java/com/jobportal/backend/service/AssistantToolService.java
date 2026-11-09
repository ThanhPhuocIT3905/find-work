package com.jobportal.backend.service;

import com.jobportal.backend.dto.assistant.AssistantDtos;
import com.jobportal.backend.entity.User;

import java.security.Principal;
import java.util.List;

/**
 * Lớp "tool calling" của trợ lý AI: phân tích ý định rồi gọi các service nghiệp vụ
 * hiện có (JobService, ApplicationService, CvService, AdminService...) để lấy dữ liệu thật.
 * Không tự tạo dữ liệu và không thực hiện hành động ghi.
 */
public interface AssistantToolService {

    record ToolContext(
            String facts,
            List<AssistantDtos.JobCard> jobs,
            List<AssistantDtos.ActionLink> actions,
            List<String> suggestions
    ) {
    }

    record Capability(
            boolean matched,
            String answer,
            List<AssistantDtos.ActionLink> actions,
            List<String> suggestions
    ) {
    }

    /** Trả lời "bạn có thể làm gì" theo đúng vai trò, không cần gọi AI. */
    Capability capability(User user, String normalizedMessage);

    /** Thu thập dữ kiện thật từ các service nghiệp vụ theo câu hỏi và vai trò. */
    ToolContext collect(User user, Principal principal, String message, String normalizedMessage);
}
