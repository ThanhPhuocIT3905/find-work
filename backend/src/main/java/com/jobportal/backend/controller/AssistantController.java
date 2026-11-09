package com.jobportal.backend.controller;

import com.jobportal.backend.dto.assistant.AssistantDtos;
import com.jobportal.backend.service.AssistantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import tools.jackson.databind.ObjectMapper;

import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * FindWork AI Assistant — trợ lý tuyển dụng và phát triển sự nghiệp.
 * Mọi API đều yêu cầu đăng nhập và chỉ trả dữ liệu thuộc về người dùng hiện tại.
 */
@RestController
@RequestMapping("/api/assistant")
@RequiredArgsConstructor
@Slf4j
public class AssistantController {

    private static final long STREAM_TIMEOUT_MS = 180_000L;
    private static final int STREAM_CHUNK_SIZE = 26;

    private final AssistantService assistantService;
    private final ObjectMapper objectMapper;

    @PostMapping("/chat")
    public ResponseEntity<AssistantDtos.ChatResponse> chat(
            @Valid @RequestBody AssistantDtos.ChatRequest request,
            Principal principal) {
        return ResponseEntity.ok(assistantService.chat(request, principal));
    }

    /**
     * Trả lời dạng SSE: gửi trạng thái, metadata (việc làm, hành động, gợi ý)
     * rồi từng phần nội dung để giao diện hiển thị dần.
     */
    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(
            @Valid @RequestBody AssistantDtos.ChatRequest request,
            Principal principal) {
        SseEmitter emitter = new SseEmitter(STREAM_TIMEOUT_MS);
        CompletableFuture.runAsync(() -> {
            try {
                send(emitter, "status", Map.of("message", "Đang tra cứu dữ liệu của bạn…"));
                AssistantDtos.ChatResponse response = assistantService.chat(request, principal);

                Map<String, Object> meta = new LinkedHashMap<>();
                meta.put("conversationId", response.conversationId());
                meta.put("title", response.title());
                meta.put("messageId", response.message().id());
                meta.put("jobs", response.jobs());
                meta.put("actions", response.actions());
                meta.put("suggestions", response.suggestions());
                meta.put("provider", response.provider());
                send(emitter, "meta", meta);

                String content = response.message().content();
                for (int index = 0; index < content.length(); index += STREAM_CHUNK_SIZE) {
                    int end = Math.min(content.length(), index + STREAM_CHUNK_SIZE);
                    send(emitter, "delta", Map.of("text", content.substring(index, end)));
                    try {
                        Thread.sleep(16L);
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
                send(emitter, "done", Map.of("message", response.message()));
                emitter.complete();
            } catch (Exception ex) {
                log.warn("Assistant stream lỗi: {}", ex.getMessage());
                try {
                    send(emitter, "error",
                            Map.of("message", "Trợ lý đang bận. Vui lòng thử lại sau ít phút."));
                } catch (Exception ignored) {
                    // emitter có thể đã đóng
                }
                emitter.complete();
            }
        });
        return emitter;
    }

    @GetMapping("/conversations")
    public ResponseEntity<List<AssistantDtos.ConversationSummary>> conversations(Principal principal) {
        return ResponseEntity.ok(assistantService.conversations(principal));
    }

    @GetMapping("/conversations/{id}")
    public ResponseEntity<AssistantDtos.ConversationDetail> conversation(
            @PathVariable UUID id,
            Principal principal) {
        return ResponseEntity.ok(assistantService.conversation(id, principal));
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<Void> deleteConversation(
            @PathVariable UUID id,
            Principal principal) {
        assistantService.deleteConversation(id, principal);
        return ResponseEntity.noContent().build();
    }

    private void send(SseEmitter emitter, String event, Object payload) throws Exception {
        emitter.send(SseEmitter.event()
                .name(event)
                .data(objectMapper.writeValueAsString(payload), MediaType.APPLICATION_JSON));
    }
}
