package com.jobportal.backend.service;

import com.jobportal.backend.dto.assistant.AssistantDtos;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface AssistantService {

    AssistantDtos.ChatResponse chat(AssistantDtos.ChatRequest request, Principal principal);

    List<AssistantDtos.ConversationSummary> conversations(Principal principal);

    AssistantDtos.ConversationDetail conversation(UUID id, Principal principal);

    void deleteConversation(UUID id, Principal principal);
}
