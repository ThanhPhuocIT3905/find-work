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
 * Tạo sẵn 20 mẫu CV (đồng bộ mã với frontend/src/lib/cv-templates.ts).
 * Chạy lặp lại an toàn: cập nhật nếu đã có, thêm mới nếu chưa có.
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
            new Seed("basic_1_v2", "CV Basic 1",
                    "Cột trái xám đậm chứa ảnh, thông tin cá nhân và kỹ năng; cột phải là dải tên xám và nội dung chính.",
                    "Đơn giản", "#6b7280", 1),
            new Seed("basic_3_v2", "CV Basic 3",
                    "Các khối màu xanh bạc hà bo tròn, tiêu đề cam nổi bật, bố cục hai cột mềm mại và dễ đọc.",
                    "Đơn giản", "#e07b39", 2),
            new Seed("clarity", "CV Clarity",
                    "Cột trái xám nhạt với ảnh chân dung, cột phải dùng thanh tiêu đề đen đậm — rõ ràng và hiện đại.",
                    "Đơn giản", "#2e2e2e", 3),
            new Seed("minimalism_v2", "CV Tối giản 2",
                    "Nền trắng, cột trái navy đậm, tên lớn với thanh kẻ dọc. Tối giản nhưng vẫn có điểm nhấn mạnh.",
                    "Đơn giản", "#263a4d", 4),
            new Seed("elegant", "CV Thanh lịch",
                    "Sắc đỏ rượu vang thanh lịch, cột trái xám nhạt, kinh nghiệm dạng dòng thời gian tinh tế.",
                    "Chuyên nghiệp", "#b82a38", 5),
            new Seed("formal", "CV Trang trọng",
                    "Thanh liên hệ màu san hô, khối tên nền kem và ảnh chân dung bên phải; kinh nghiệm chia cột ngày tháng.",
                    "Chuyên nghiệp", "#e0695a", 6),
            new Seed("pro_1_v2", "CV Chuyên nghiệp 1",
                    "Cột trái nâu nhạt liền mạch với ảnh và thông tin, cột phải là nội dung chuyên nghiệp, trang trọng.",
                    "Chuyên nghiệp", "#6b4e37", 7),
            new Seed("premium_v2", "CV Cao cấp",
                    "Dải đen sang trọng với ảnh tròn, tiêu đề mục đánh số thứ tự — chuẩn mực cho vị trí cấp cao.",
                    "Chuyên nghiệp", "#111111", 8),
            new Seed("modern_1_v2", "CV Hiện đại 1",
                    "Ảnh tròn góc trái, tên đỏ có thanh nhấn dọc, liên hệ chia hai cột với biểu tượng gọn gàng.",
                    "Hiện đại", "#a94a4b", 9),
            new Seed("modern_2_v2", "CV Hiện đại 2",
                    "Hai cột trắng hồng, ảnh tròn và tên hồng nổi bật bên trái; kỹ năng hiển thị dạng thanh trình độ.",
                    "Hiện đại", "#ef476f", 10),
            new Seed("modern_4_v2", "CV Hiện đại 4",
                    "Khối header vàng hổ phách nổi bật, ảnh bên trái, thông tin liên hệ dạng hàng ngang, thân hai cột.",
                    "Hiện đại", "#d99a2b", 11),
            new Seed("modern_6_v2", "CV Hiện đại 6",
                    "Cột trái xám nhạt 40% với ảnh, tên và kỹ năng; cột phải rộng rãi cho mục tiêu và kinh nghiệm.",
                    "Hiện đại", "#7a415a", 12),
            new Seed("impressive_6_v2", "CV Ấn tượng 6",
                    "Cột trái nâu mận đậm với ảnh tròn, tiêu đề mục dạng viên thuốc viền mảnh đầy cá tính.",
                    "Ấn tượng", "#574040", 13),
            new Seed("onepage_impressive_2_v2", "CV Ấn tượng 2",
                    "Cột trái xanh rêu đậm chiếm 38%, ảnh lớn, kỹ năng dạng thanh; cột phải tối giản cho học vấn và kinh nghiệm.",
                    "Ấn tượng", "#505c50", 14),
            new Seed("ambitious", "CV Tham vọng",
                    "Cột trái xanh rêu than chì, tiêu đề vàng hổ phách, ảnh chân dung lớn — mạnh mẽ và đầy tham vọng.",
                    "Ấn tượng", "#ec8f00", 15),
            new Seed("creative", "CV Sáng tạo",
                    "Header chuyển sắc xám xanh với ảnh tròn lớn, tên serif thanh thoát, thân bài hai cột sáng tạo.",
                    "Ấn tượng", "#7c8798", 16),
            new Seed("senior_v2", "CV Senior",
                    "Chuẩn Harvard một cột: tên căn giữa, chữ có chân, đường kẻ mảnh và hoàn toàn không màu mè.",
                    "Harvard", "#111111", 17),
            new Seed("experts", "CV Chuyên gia",
                    "Tên lớn bên trái, liên hệ hai cột bên phải, kinh nghiệm có đường dòng thời gian và gạch đầu dòng.",
                    "Harvard", "#111111", 18),
            new Seed("default_v2", "CV Tiêu chuẩn",
                    "Mẫu ATS tiêu chuẩn: một cột, ảnh nhỏ góc trái, tiêu đề gạch chân đen, tối ưu cho hệ thống lọc hồ sơ.",
                    "ATS", "#111111", 19),
            new Seed("default_junior", "CV Tiêu chuẩn (ít kinh nghiệm)",
                    "Bản ATS dành cho ứng viên mới: ảnh tròn, tiêu đề căn giữa, học vấn và hoạt động được ưu tiên.",
                    "ATS", "#111111", 20)
    );

    @Override
    @Transactional
    public void run(String... args) {
        int created = 0;
        int updated = 0;
        int deactivated = 0;
        List<String> activeCodes = TEMPLATES.stream().map(Seed::code).toList();
        for (Seed seed : TEMPLATES) {
            CvTemplate template = templateRepository.findByCode(seed.code()).orElse(null);
            if (template == null) {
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
                continue;
            }
            template.setName(seed.name());
            template.setDescription(seed.description());
            template.setCategory(seed.category());
            template.setAccentColor(seed.accent());
            template.setIsActive(true);
            template.setOrderIndex(seed.order());
            templateRepository.save(template);
            updated++;
        }
        for (CvTemplate template : templateRepository.findAll()) {
            if (Boolean.TRUE.equals(template.getIsActive())
                    && !activeCodes.contains(template.getCode())) {
                template.setIsActive(false);
                templateRepository.save(template);
                deactivated++;
            }
        }
        if (created > 0 || updated > 0 || deactivated > 0) {
            log.info("Đồng bộ mẫu CV: {} mới, {} cập nhật, {} tạm ẩn", created, updated, deactivated);
        }
    }
}
