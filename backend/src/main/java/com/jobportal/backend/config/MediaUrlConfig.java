package com.jobportal.backend.config;

import com.jobportal.backend.util.MediaUrls;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Nạp địa chỉ công khai của backend để chuẩn hoá URL file media.
 *
 * <p>Đặt {@code APP_PUBLIC_BASE_URL=https://api.findworkvn.viuphuthien.id.vn}
 * trong file .env / docker-compose của môi trường deploy. Nếu để trống, URL
 * tương đối sẽ được giữ nguyên và localhost chỉ được thay khi có cấu hình.</p>
 */
@Component
public class MediaUrlConfig {

    public MediaUrlConfig(@Value("${app.public-base-url:}") String publicBaseUrl) {
        MediaUrls.configure(publicBaseUrl);
    }
}
