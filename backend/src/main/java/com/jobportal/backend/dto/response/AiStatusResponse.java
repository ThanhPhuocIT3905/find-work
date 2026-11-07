package com.jobportal.backend.dto.response;

public record AiStatusResponse(
        boolean configured,
        String primaryModel,
        String lightModel
) {
}
