package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/**
 * Yêu cầu tạo mới một cover letter.
 */
public record CoverLetterCreateRequest(
        UUID jobId,

        @NotBlank(message = "Tiêu đề thư không được để trống")
        @Size(max = 200, message = "Tiêu đề tối đa 200 ký tự")
        String title,

        @NotBlank(message = "Vị trí ứng tuyển không được để trống")
        @Size(max = 200, message = "Vị trí tối đa 200 ký tự")
        String position,

        @NotBlank(message = "Tên công ty không được để trống")
        @Size(max = 200, message = "Tên công ty tối đa 200 ký tự")
        String companyName,

        @NotBlank(message = "Nội dung thư không được để trống")
        String content,

        @Size(max = 10, message = "Ngôn ngữ tối đa 10 ký tự")
        String language,

        @Size(max = 30, message = "Văn phong tối đa 30 ký tự")
        String style,

        @Size(max = 20, message = "Độ dài tối đa 20 ký tự")
        String length,

        @Size(max = 20, message = "Trạng thái tối đa 20 ký tự")
        String status
) {
}
