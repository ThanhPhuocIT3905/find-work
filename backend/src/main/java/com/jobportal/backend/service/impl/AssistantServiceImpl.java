package com.jobportal.backend.service.impl;

import com.jobportal.backend.dto.assistant.AssistantDtos;
import com.jobportal.backend.entity.AiConversation;
import com.jobportal.backend.entity.AiMessage;
import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.AiConversationRepository;
import com.jobportal.backend.repository.AiMessageRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.AiClient;
import com.jobportal.backend.service.AssistantService;
import com.jobportal.backend.service.AssistantToolService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Điều phối trợ lý AI: quản lý cuộc trò chuyện, gọi lớp tool nghiệp vụ,
 * dựng prompt và gọi Gemini/NVIDIA. Không tự truy vấn dữ liệu nghiệp vụ.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AssistantServiceImpl implements AssistantService {

    private static final int MAX_HISTORY_MESSAGES = 10;
    private static final int MAX_ANSWER_CHARS = 9000;
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final AiClient aiClient;
    private final AssistantToolService toolService;
    private final AiConversationRepository conversationRepository;
    private final AiMessageRepository messageRepository;
    private final UserRepository userRepository;

    @Override
    public AssistantDtos.ChatResponse chat(AssistantDtos.ChatRequest request, Principal principal) {
        User user = currentUser(principal);
        String question = request.message().trim();
        String normalized = normalize(question);

        AiConversation conversation = request.conversationId() == null
                ? null
                : conversationRepository.findByIdAndUserId(request.conversationId(), user.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cuộc trò chuyện"));

        boolean created = false;
        if (conversation == null) {
            conversation = conversationRepository.save(AiConversation.builder()
                    .user(user)
                    .title(shorten(question, 80))
                    .build());
            created = true;
        }

        messageRepository.save(AiMessage.builder()
                .conversation(conversation)
                .role(AiMessage.ROLE_USER)
                .content(question)
                .build());

        AssistantToolService.Capability capability = toolService.capability(user, normalized);
        String answer;
        String provider;
        List<AssistantDtos.JobCard> jobs;
        List<AssistantDtos.ActionLink> actions;
        List<String> suggestions;

        if (capability.matched()) {
            answer = capability.answer();
            provider = "findwork-tools";
            jobs = List.of();
            actions = capability.actions();
            suggestions = capability.suggestions();
        } else {
            AssistantToolService.ToolContext context =
                    toolService.collect(user, principal, question, normalized);
            jobs = context.jobs();
            actions = context.actions();
            suggestions = context.suggestions();
            provider = "findwork-local";
            try {
                AiClient.AiResult result = aiClient.complete(
                        systemPrompt(user, context),
                        userPrompt(conversation.getId(), question),
                        false);
                answer = cleanAnswer(result.content());
                provider = result.provider();
            } catch (Exception ex) {
                log.warn("AI Assistant không gọi được nhà cung cấp AI: {}", ex.getMessage());
                answer = fallbackAnswer(user, context);
            }
        }

        if (!StringUtils.hasText(answer)) {
            answer = fallbackAnswer(user, new AssistantToolService.ToolContext(
                    "", jobs, actions, suggestions));
        }
        // Không lặp lại chính câu hỏi vừa gửi trong các gợi ý tiếp theo.
        suggestions = suggestions.stream()
                .filter(item -> !normalize(item).equals(normalized))
                .toList();

        AiMessage assistantMessage = messageRepository.save(AiMessage.builder()
                .conversation(conversation)
                .role(AiMessage.ROLE_ASSISTANT)
                .content(answer)
                .build());

        if (created) {
            conversation.setTitle(shorten(question, 80));
        }
        conversation.setUpdatedAt(Instant.now());
        conversationRepository.save(conversation);

        return new AssistantDtos.ChatResponse(
                conversation.getId(),
                conversation.getTitle(),
                toDto(assistantMessage),
                jobs,
                actions,
                suggestions,
                provider
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AssistantDtos.ConversationSummary> conversations(Principal principal) {
        User user = currentUser(principal);
        return conversationRepository.findByUserIdOrderByUpdatedAtDesc(user.getId()).stream()
                .limit(30)
                .map(item -> new AssistantDtos.ConversationSummary(
                        item.getId(),
                        item.getTitle(),
                        item.getUpdatedAt(),
                        messageRepository.countByConversationId(item.getId())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AssistantDtos.ConversationDetail conversation(UUID id, Principal principal) {
        User user = currentUser(principal);
        AiConversation conversation = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cuộc trò chuyện"));
        List<AssistantDtos.MessageDto> messages = messageRepository
                .findByConversationIdOrderByCreatedAtAsc(conversation.getId()).stream()
                .map(this::toDto)
                .toList();
        return new AssistantDtos.ConversationDetail(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getUpdatedAt(),
                messages
        );
    }

    @Override
    @Transactional
    public void deleteConversation(UUID id, Principal principal) {
        User user = currentUser(principal);
        AiConversation conversation = conversationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cuộc trò chuyện"));
        messageRepository.deleteByConversationId(conversation.getId());
        conversationRepository.delete(conversation);
    }

    // =====================================================================
    // Prompt
    // =====================================================================

    private String systemPrompt(User user, AssistantToolService.ToolContext context) {
        return """
                Bạn là "FindWork AI Assistant" — trợ lý tuyển dụng và phát triển sự nghiệp của FindWork.
                Bạn đang hỗ trợ: %s (%s). Hôm nay: %s.

                QUY TẮC BẮT BUỘC:
                1. Trả lời tiếng Việt, tự nhiên, ngắn gọn (thường dưới 200 từ), đi thẳng vào câu hỏi.
                2. Chỉ dùng dữ liệu trong phần DỮ LIỆU HỆ THỐNG bên dưới cho thông tin về việc làm,
                   hồ sơ, CV, đơn ứng tuyển, ứng viên và thống kê. Không bịa tin, mức lương, tên công ty,
                   trạng thái hay con số. Nếu thiếu dữ liệu, nói rõ là chưa có và gợi ý bước tiếp theo.
                3. Không tiết lộ dữ liệu của người dùng khác. Chỉ tư vấn trong phạm vi tài khoản hiện tại.
                4. Không tự thực hiện hành động ghi (đăng tin, ứng tuyển, sửa CV, gửi lời mời, khóa tài khoản).
                   Hướng dẫn người dùng mở đúng công cụ và xác nhận trước khi thao tác.
                5. Khi nhắc tới trang nội bộ, dùng liên kết markdown [nhãn](/duong-dan), ví dụ
                   [xem việc làm](/jobs), [CV của tôi](/cv), [đơn ứng tuyển](/candidate/applications).
                   Không dùng localhost hay URL tuyệt đối.
                6. Trình bày: câu trả lời trực tiếp trước, sau đó 2-5 gạch đầu dòng nếu cần.
                   Dùng **in đậm** cho ý chính; không dùng bảng trừ khi được yêu cầu so sánh.
                7. Chỉ nhắc tới các tin việc làm có trong dữ liệu, kèm lý do phù hợp ngắn gọn.
                8. Nếu câu hỏi ngoài phạm vi tuyển dụng/nghề nghiệp, lịch sự hướng về tính năng FindWork.
                9. Kết thúc bằng một bước tiếp theo cụ thể và phù hợp với vai trò người dùng.
                10. Nếu hồ sơ/CV đang trống, không suy đoán nghề nghiệp, kỹ năng hay kinh nghiệm của
                    người dùng; chỉ đề xuất các bước bổ sung thông tin còn thiếu.

                DỮ LIỆU HỆ THỐNG:
                %s
                """.formatted(user.getFullName(), roleLabel(user.getRole()),
                DATE_FORMAT.format(Instant.now()), context.facts());
    }

    private String userPrompt(UUID conversationId, String question) {
        StringBuilder prompt = new StringBuilder();
        List<AiMessage> history = messageRepository
                .findByConversationIdOrderByCreatedAtAsc(conversationId);
        if (history.size() > 1) {
            int from = Math.max(0, history.size() - 1 - MAX_HISTORY_MESSAGES);
            prompt.append("LỊCH SỬ TRÒ CHUYỆN GẦN ĐÂY:\n");
            history.subList(from, history.size() - 1).forEach(item -> prompt
                    .append(item.getRole().equals(AiMessage.ROLE_USER) ? "Người dùng: " : "Trợ lý: ")
                    .append(truncate(item.getContent(), 700))
                    .append("\n"));
            prompt.append("\n");
        }
        prompt.append("CÂU HỎI HIỆN TẠI: ").append(question);
        return prompt.toString();
    }

    private String fallbackAnswer(User user, AssistantToolService.ToolContext context) {
        StringBuilder answer = new StringBuilder();
        if (!context.jobs().isEmpty()) {
            answer.append("Mình tìm được **").append(context.jobs().size())
                    .append(" việc làm đang tuyển** phù hợp:\n\n");
            context.jobs().forEach(job -> answer.append("- **").append(job.title())
                    .append("** — ").append(job.company()).append(" · ")
                    .append(job.location()).append(" · ").append(job.salary()).append("\n"));
            answer.append("\nBạn có thể mở từng tin để xem mô tả và ứng tuyển.");
            return answer.toString();
        }
        if (user.getRole() == Role.ROLE_CANDIDATE) {
            answer.append("Mình có thể giúp bạn tìm việc, cải thiện CV, theo dõi đơn ứng tuyển và luyện phỏng vấn.");
            answer.append("\n\n- Thử hỏi: *Tìm việc Frontend tại Đà Nẵng lương từ 12 triệu*");
            answer.append("\n- Hoặc mở [CV của tôi](/cv) để tối ưu hồ sơ trước khi ứng tuyển.");
        } else if (user.getRole() == Role.ROLE_RECRUITER) {
            answer.append("Mình có thể giúp bạn soạn JD, xem hiệu quả tin tuyển dụng và thống kê ứng viên.");
            answer.append("\n\n- Thử hỏi: *Tin nào của tôi có nhiều ứng viên nhất?*");
        } else {
            answer.append("Mình có thể tổng hợp số liệu tuyển dụng, người dùng và ngành nghề trên hệ thống.");
            answer.append("\n\n- Thử hỏi: *Thống kê tuyển dụng hiện nay*");
        }
        answer.append("\n\n*Dịch vụ AI đang bận nên mình trả lời ở chế độ rút gọn. Vui lòng thử lại sau ít phút.*");
        return answer.toString();
    }

    // =====================================================================
    // Tiện ích
    // =====================================================================

    private User currentUser(Principal principal) {
        if (principal == null || !StringUtils.hasText(principal.getName())) {
            throw new ResourceNotFoundException("Không xác định được người dùng");
        }
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
    }

    private AssistantDtos.MessageDto toDto(AiMessage message) {
        return new AssistantDtos.MessageDto(
                message.getId(),
                message.getRole().equals(AiMessage.ROLE_USER) ? "user" : "assistant",
                message.getContent(),
                message.getCreatedAt()
        );
    }

    private String cleanAnswer(String content) {
        if (!StringUtils.hasText(content)) {
            return "";
        }
        String answer = content.trim();
        if (answer.length() > MAX_ANSWER_CHARS) {
            answer = answer.substring(0, MAX_ANSWER_CHARS) + "\n\n…";
        }
        return answer;
    }

    private String shorten(String value, int max) {
        if (!StringUtils.hasText(value)) {
            return "Cuộc trò chuyện mới";
        }
        String singleLine = value.replaceAll("\\s+", " ").trim();
        return singleLine.length() <= max ? singleLine : singleLine.substring(0, max - 1) + "…";
    }

    private String truncate(String value, int max) {
        if (value == null) {
            return "";
        }
        return value.length() <= max ? value : value.substring(0, max) + "…";
    }

    private String roleLabel(Role role) {
        return switch (role) {
            case ROLE_CANDIDATE -> "Ứng viên";
            case ROLE_RECRUITER -> "Nhà tuyển dụng";
            case ROLE_ADMIN -> "Quản trị viên";
        };
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        String noMarks = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace('đ', 'd').replace('Đ', 'D');
        return noMarks.toLowerCase(Locale.ROOT);
    }
}
