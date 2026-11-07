package com.jobportal.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record CvPersonalInfoDto(
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự")
        String fullName,

        @Email(message = "Email không hợp lệ")
        @Size(max = 150, message = "Email tối đa 150 ký tự")
        String email,

        @Size(max = 30, message = "Số điện thoại tối đa 30 ký tự")
        String phone,

        @Size(max = 500, message = "Địa chỉ tối đa 500 ký tự")
        String address,

        @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
        String avatarUrl,

        @Size(max = 255, message = "LinkedIn tối đa 255 ký tự")
        String linkedin,

        @Size(max = 255, message = "Website tối đa 255 ký tự")
        String website,

        @Size(max = 150, message = "Vị trí mong muốn tối đa 150 ký tự")
        String desiredPosition,

        @Size(max = 3000, message = "Giới thiệu bản thân tối đa 3000 ký tự")
        String summary
) {
}
