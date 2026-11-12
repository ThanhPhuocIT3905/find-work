package com.jobportal.backend.service;

import com.jobportal.backend.dto.request.CompanyOwnershipRequests.ClaimCompanyRequest;
import com.jobportal.backend.dto.request.CompanyRequest;
import com.jobportal.backend.dto.response.ClaimableCompanyResponse;
import com.jobportal.backend.dto.response.CompanyClaimResponse;
import com.jobportal.backend.dto.response.CompanyClaimResult;
import com.jobportal.backend.dto.response.CompanyPublicResponse;
import com.jobportal.backend.dto.response.CompanyResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface CompanyService {
    CompanyResponse createOrUpdateProfile(CompanyRequest request, Principal principal);

    /**
     * Admin tạo hồ sơ công ty chưa có chủ sở hữu (dùng khi nhập tin từ URL
     * mà công ty chưa tồn tại trong hệ thống).
     */
    CompanyResponse createByAdmin(CompanyRequest request);

    /** Admin cập nhật thông tin hồ sơ công ty bất kỳ. */
    CompanyResponse updateByAdmin(UUID companyId, CompanyRequest request);

    /** Admin bật/tắt trạng thái xác minh doanh nghiệp. */
    CompanyResponse updateVerifiedStatus(UUID companyId, boolean verified);

    CompanyResponse getMyCompany(Principal principal);
    CompanyResponse getCompanyById(UUID id);
    Page<CompanyPublicResponse> getPublicCompanies(String keyword, Pageable pageable);

    // ===== Admin quản lý chủ sở hữu / duyệt yêu cầu nhận công ty =====

    /** Gán công ty cho một tài khoản nhà tuyển dụng theo email (admin). */
    CompanyResponse assignOwner(UUID companyId, String email);

    /** Danh sách yêu cầu nhận công ty đang chờ admin duyệt. */
    List<CompanyClaimResponse> getPendingClaims();

    /** Admin duyệt yêu cầu nhận công ty đang chờ. */
    CompanyResponse approveClaim(UUID companyId);

    /** Admin từ chối yêu cầu nhận công ty đang chờ. */
    void rejectClaim(UUID companyId);

    // ===== Nhà tuyển dụng nhận công ty chưa có chủ =====

    /** Tìm công ty chưa có chủ sở hữu để nhà tuyển dụng gửi yêu cầu nhận. */
    List<ClaimableCompanyResponse> searchClaimable(String keyword, int limit);

    /**
     * Nhà tuyển dụng gửi yêu cầu nhận công ty. Nếu email doanh nghiệp khớp
     * tên miền website thì duyệt ngay, ngược lại lưu yêu cầu chờ admin duyệt.
     */
    CompanyClaimResult claimCompany(ClaimCompanyRequest request, Principal principal);

    /** Yêu cầu nhận công ty đang chờ duyệt của nhà tuyển dụng hiện tại (nếu có). */
    CompanyClaimResponse getMyClaim(Principal principal);
}
