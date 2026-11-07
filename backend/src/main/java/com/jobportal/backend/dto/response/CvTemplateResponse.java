package com.jobportal.backend.dto.response;

import com.jobportal.backend.entity.CvTemplate;

public record CvTemplateResponse(
        String code,
        String name,
        String description,
        String category,
        String accentColor,
        Integer orderIndex
) {
    public static CvTemplateResponse fromEntity(CvTemplate template) {
        return new CvTemplateResponse(
                template.getCode(),
                template.getName(),
                template.getDescription(),
                template.getCategory(),
                template.getAccentColor(),
                template.getOrderIndex()
        );
    }
}
