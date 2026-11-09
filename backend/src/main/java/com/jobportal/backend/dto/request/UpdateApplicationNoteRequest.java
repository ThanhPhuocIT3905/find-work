package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Size;

public record UpdateApplicationNoteRequest(
        @Size(max = 5000, message = "Ghi chú tối đa 5000 ký tự")
        String note,

        Boolean favorite
) {}
