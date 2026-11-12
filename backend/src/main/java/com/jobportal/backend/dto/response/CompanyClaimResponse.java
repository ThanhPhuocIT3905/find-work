package com.jobportal.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

/**
 * Một yêu cầu nhận quyền sở hữu công ty đang chờ admin duyệt.
 *
 * @param domainMatched email người gửi có trùng tên miền website công ty hay không
 */
public record CompanyClaimResponse(
        UUID companyId,
        String companyName,
        String companyLogoUrl,
        String companyWebsite,
        UUID requesterId,
        String requesterEmail,
        String requesterName,
        Instant requestedAt,
        boolean domainMatched
) {
}
