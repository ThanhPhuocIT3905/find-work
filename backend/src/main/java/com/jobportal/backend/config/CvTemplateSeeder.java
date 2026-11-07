package com.jobportal.backend.config;

import com.jobportal.backend.entity.CvTemplate;
import com.jobportal.backend.repository.CvTemplateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Tạo sẵn danh sách mẫu CV. Chạy lặp lại an toàn (idempotent) theo mã mẫu.
 */
@Component
@RequiredArgsConstructor
@Order(20)
@Slf4j
public class CvTemplateSeeder implements CommandLineRunner {

    private final CvTemplateRepository templateRepository;

    private record Seed(String code, String name, String description, String category, String accent, int order) {
    }

    private static final List<Seed> TEMPLATES = List.of(
            new Seed("modern", "Hiện đại", "Bố cục thoáng, điểm nhấn màu xanh, phù hợp đa số ngành nghề.", "Hiện đại", "#0069DB", 1),
            new Seed("minimal", "Tối giản", "Tối giản, tập trung vào nội dung, dễ đọc với mọi nhà tuyển dụng.", "Tối giản", "#111827", 2),
            new Seed("professional", "Chuyên nghiệp", "Trang trọng, rõ ràng, phù hợp vị trí quản lý và doanh nghiệp lớn.", "Chuyên nghiệp", "#0F766E", 3),
            new Seed("student", "Sinh viên mới ra trường", "Đưa học vấn và dự án lên trước, phù hợp ứng viên ít kinh nghiệm.", "Sinh viên", "#7C3AED", 4),
            new Seed("it", "Công nghệ thông tin", "Nhấn mạnh kỹ năng, dự án và công nghệ sử dụng cho ngành IT.", "IT", "#1D4ED8", 5),
            new Seed("business", "Kinh doanh & Marketing", "Tôn vinh thành tích, số liệu và kỹ năng mềm cho khối kinh doanh.", "Kinh doanh", "#B45309", 6)
    );

    @Override
    @Transactional
    public void run(String... args) {
        int created = 0;
        for (Seed seed : TEMPLATES) {
            if (templateRepository.findByCode(seed.code()).isPresent()) {
                continue;
            }
            templateRepository.save(CvTemplate.builder()
                    .code(seed.code())
                    .name(seed.name())
                    .description(seed.description())
                    .category(seed.category())
                    .accentColor(seed.accent())
                    .isActive(true)
                    .orderIndex(seed.order())
                    .build());
            created++;
        }
        if (created > 0) {
            log.info("Đã tạo {} mẫu CV mặc định", created);
        }
    }
}
