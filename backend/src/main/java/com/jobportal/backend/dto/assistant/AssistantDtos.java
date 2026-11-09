package com.jobportal.backend.dto.assistant;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Dữ liệu trao đổi giữa FindWork AI Assistant và giao diện chat. */
public final class AssistantDtos {

    private AssistantDtos() {
    }

    public record ChatRequest(
            UUID conversationId,
            @NotBlank(message = "Vui lòng nhập câu hỏi")
            @Size(max = 2000, message = "Câu hỏi tối đa 2000 ký tự")
            String message
    ) {
    }

    public record MessageDto(
            UUID id,
            String role,
            String content,
            Instant createdAt
    ) {
    }

    public record JobCard(
            UUID id,
            String title,
            String company,
            String location,
            String salary,
            String jobType,
            String url
    ) {
    }

    public record ActionLink(
            String label,
            String href,
            String kind
    ) {
    }

    public record ChatResponse(
            UUID conversationId,
            String title,
            MessageDto message,
            List<JobCard> jobs,
            List<ActionLink> actions,
            List<String> suggestions,
            String provider
    ) {
    }

    public record ConversationSummary(
            UUID id,
            String title,
            Instant updatedAt,
            long messageCount
    ) {
    }

    public record ConversationDetail(
            UUID id,
            String title,
            Instant updatedAt,
            List<MessageDto> messages
    ) {
    }
}
