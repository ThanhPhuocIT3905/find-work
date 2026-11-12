"""Script tạo bộ Slide thuyết trình báo cáo DevOps cho dự án FindWork.
Dựa trên nội dung chuẩn từ D:\\Downloads\\BaoCao_DevOps_FindWork.docx
và phong cách bố cục mẫu từ D:\\Downloads\\ST22C_TranNgocTien101119_TrinhVuHoaiThuong_devops.pdf
"""

from __future__ import annotations

import os
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FIG_DIR = os.path.join(BASE_DIR, "figures")
ASSET_DIR = os.path.join(BASE_DIR, "slide_assets")

OUT_PPTX_LOCAL = os.path.join(BASE_DIR, "Slide_DevOps_FindWork.pptx")
OUT_PPTX_DOWNLOADS = r"D:\Downloads\Slide_DevOps_FindWork.pptx"

# Bảng màu chuẩn theo mẫu slide của thầy
BG_DARK = RGBColor(21, 29, 46)        # #151D2E - Nền xanh đen chủ đạo
CARD_DARK = RGBColor(10, 17, 34)      # #0A1122 - Khung bo góc tối
BLUE_PANEL = RGBColor(72, 130, 180)   # #4882B4 - Khối màu xanh dương bên trái
CARD_LIGHT = RGBColor(232, 236, 241)  # #E8ECF1 - Thẻ sáng màu
CARD_BORDER = RGBColor(55, 75, 105)   # Viền nhẹ
ACCENT_CYAN = RGBColor(96, 185, 245)  # Xanh sáng nhấn mạnh
ACCENT_GOLD = RGBColor(246, 190, 79)  # Vàng cam nhấn mạnh
ACCENT_GREEN = RGBColor(72, 207, 138) # Xanh lá trạng thái pass
WHITE = RGBColor(255, 255, 255)
TEXT_LIGHT = RGBColor(218, 226, 238)
TEXT_MUTED = RGBColor(165, 178, 198)
TEXT_DARK = RGBColor(32, 42, 58)
TEXT_DARK_SUB = RGBColor(75, 88, 108)

FONT_HEADING = "Times New Roman"
FONT_BODY = "Arial"


def set_slide_bg(slide, color: RGBColor = BG_DARK):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, left, top, width, height, fill_color: RGBColor,
             rounded: bool = False, line_color: RGBColor | None = None,
             line_width_pt: float = 1.0):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if rounded:
        try:
            shape.adjustments[0] = 0.04
        except Exception:
            pass
    if line_color is not None:
        shape.line.color.rgb = line_color
        shape.line.width = Pt(line_width_pt)
    else:
        shape.line.fill.background()
    return shape


def add_text_box(slide, left, top, width, height, text="",
                 font_name=FONT_BODY, font_size=14, bold=False, italic=False,
                 color=WHITE, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP,
                 line_spacing=1.2):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(0.06)
    tf.margin_right = Inches(0.06)
    tf.margin_top = Inches(0.04)
    tf.margin_bottom = Inches(0.04)
    if text:
        p = tf.paragraphs[0]
        p.alignment = align
        p.line_spacing = line_spacing
        run = p.add_run()
        run.text = text
        run.font.name = font_name
        run.font.size = Pt(font_size)
        run.font.bold = bold
        run.font.italic = italic
        run.font.color.rgb = color
    return tf


def add_bullets_box(slide, left, top, width, height, items: list[str],
                    font_size=13.5, color=TEXT_LIGHT, bullet_char="• ",
                    space_after=7, line_spacing=1.18):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.04)
    tf.margin_bottom = Inches(0.04)

    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.space_after = Pt(space_after)
        p.line_spacing = line_spacing

        if ":" in item and not item.startswith("➡"):
            head, tail = item.split(":", 1)
            r1 = p.add_run()
            r1.text = f"{bullet_char}{head}:"
            r1.font.name = FONT_BODY
            r1.font.size = Pt(font_size)
            r1.font.bold = True
            r1.font.color.rgb = WHITE if color == TEXT_LIGHT else TEXT_DARK

            r2 = p.add_run()
            r2.text = tail
            r2.font.name = FONT_BODY
            r2.font.size = Pt(font_size)
            r2.font.bold = False
            r2.font.color.rgb = color
        else:
            r = p.add_run()
            prefix = "" if item.startswith("➡") else bullet_char
            r.text = f"{prefix}{item}"
            r.font.name = FONT_BODY
            r.font.size = Pt(font_size)
            r.font.bold = item.startswith("➡")
            r.font.color.rgb = ACCENT_CYAN if item.startswith("➡") else color
    return tf


def add_page_badge(slide, num: int, total: int = 15):
    add_text_box(
        slide, Inches(12.1), Inches(7.02), Inches(1.0), Inches(0.35),
        text=f"{num} / {total}", font_name=FONT_BODY, font_size=10.5,
        bold=True, color=TEXT_MUTED, align=PP_ALIGN.RIGHT
    )


def add_picture_fit(slide, img_path: str, box_left: float, box_top: float,
                    box_w: float, box_h: float):
    """Thêm ảnh vừa khít vào khung hình chữ nhật mà vẫn giữ nguyên tỷ lệ."""
    from PIL import Image
    if not os.path.exists(img_path):
        return None
    with Image.open(img_path) as im:
        iw, ih = im.size
    ratio = iw / ih
    box_ratio = box_w / box_h
    if ratio > box_ratio:
        w = box_w
        h = box_w / ratio
        left = box_left
        top = box_top + (box_h - h) / 2
    else:
        h = box_h
        w = box_h * ratio
        top = box_top
        left = box_left + (box_w - w) / 2
    return slide.shapes.add_picture(img_path, Inches(left), Inches(top), Inches(w), Inches(h))


def build_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1: TRANG BÌA (Giống mẫu trang 1 của thầy)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s1, RGBColor(38, 38, 69))

    cover_img = os.path.join(ASSET_DIR, "cover_left.png")
    if os.path.exists(cover_img):
        s1.shapes.add_picture(cover_img, Inches(0), Inches(0), Inches(6.45), Inches(7.5))

    add_text_box(
        s1, Inches(6.75), Inches(0.55), Inches(6.2), Inches(0.45),
        text="BÁO CÁO KẾT THÚC MÔN DEVOPS",
        font_name=FONT_BODY, font_size=13, bold=True, color=ACCENT_CYAN
    )
    add_text_box(
        s1, Inches(6.75), Inches(1.05), Inches(6.2), Inches(3.2),
        text="Triển khai Hệ\nthống Web\nFullstack trên\nAWS EC2",
        font_name=FONT_BODY, font_size=44, bold=True, color=WHITE, line_spacing=1.08
    )
    add_text_box(
        s1, Inches(6.75), Inches(4.25), Inches(6.2), Inches(0.45),
        text="Đề tài: Hệ thống tuyển dụng tích hợp AI – FindWork",
        font_name=FONT_BODY, font_size=15, bold=True, color=ACCENT_GOLD
    )

    info_tf = add_text_box(
        s1, Inches(6.75), Inches(4.85), Inches(6.2), Inches(2.2),
        text="GVHD: ThS. Nguyễn Hoàng Anh Vũ",
        font_name=FONT_BODY, font_size=17, bold=False, color=TEXT_LIGHT, line_spacing=1.35
    )
    for line in [
        "Họ và tên: 1. Phan Thanh Huy – 105307",
        "                  2. Rmah Viu – 106018",
        "                  3. Nguyễn Thanh Phước – 106020",
        "Lớp: ST23D",
    ]:
        p = info_tf.add_paragraph()
        p.line_spacing = 1.35
        r = p.add_run()
        r.text = line
        r.font.name = FONT_BODY
        r.font.size = Pt(17)
        r.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 2: XU HƯỚNG PHÁT TRIỂN PHẦN MỀM & ĐẶT VẤN ĐỀ (Mẫu trang 2)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s2, BG_DARK)
    add_rect(s2, Inches(0.55), Inches(0.5), Inches(12.23), Inches(6.5), CARD_DARK, rounded=True, line_color=CARD_BORDER)

    add_text_box(
        s2, Inches(1.2), Inches(1.0), Inches(11.0), Inches(1.1),
        text="Xu hướng phát triển phần mềm",
        font_name=FONT_HEADING, font_size=44, bold=True, color=WHITE
    )

    cols_s2 = [
        (
            "1. Cloud-Native & Tự động hóa hạ tầng",
            [
                "Ứng dụng FindWork (Next.js 16 + Spring Boot 4 + PostgreSQL 16) được thiết kế tối ưu cho môi trường đám mây.",
                "Đóng gói hoàn toàn bằng Docker & điều phối qua Docker Compose.",
                "Cấu hình hạ tầng dưới dạng mã (IaC) lưu trữ tập trung trên Git.",
                "➡ Tăng tốc triển khai và đảm bảo tính ổn định.",
            ],
        ),
        (
            "2. CI/CD & Tự động hóa quy trình",
            [
                "Tự động hóa khép kín build – test – scan – deploy với GitHub Actions.",
                "Lưu trữ image bất biến theo commit SHA trên GitHub Container Registry (GHCR).",
                "Loại bỏ thao tác copy và cấu hình thủ công qua SSH.",
                "➡ Đưa sản phẩm ra thị trường nhanh hơn.",
            ],
        ),
        (
            "3. DevOps / DevSecOps trở thành chuẩn",
            [
                "Kết hợp chặt chẽ Development + Operations + Security trong một đường ống.",
                "Tích hợp quét lỗ hổng Trivy, chứng chỉ SSL Let's Encrypt và Reverse Proxy Nginx.",
                "Tự động kiểm tra sức khỏe (/api/health) và Rollback khi gặp sự cố.",
                "➡ Hệ thống nhanh – an toàn – dễ mở rộng.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(cols_s2):
        x = 1.2 + i * 3.75
        add_text_box(
            s2, Inches(x), Inches(2.4), Inches(3.45), Inches(0.85),
            text=title, font_name=FONT_BODY, font_size=16, bold=True, color=ACCENT_CYAN
        )
        add_bullets_box(
            s2, Inches(x), Inches(3.3), Inches(3.45), Inches(3.3),
            items=bullets, font_size=13, color=TEXT_LIGHT, space_after=8
        )
    add_page_badge(s2, 2)

    # =========================================================================
    # SLIDE 3: DEVOPS LÀ GÌ ? (Mẫu trang 3 - 3 thẻ sáng)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s3, BG_DARK)
    add_text_box(
        s3, Inches(0.8), Inches(0.45), Inches(11.7), Inches(0.95),
        text="DEVOPS là gì ?", font_name=FONT_BODY, font_size=42, bold=True,
        color=WHITE, align=PP_ALIGN.CENTER
    )

    cards_s3 = [
        (
            "Khái niệm DevOps",
            os.path.join(FIG_DIR, "hinh-01-devops.png"),
            [
                "Sự kết hợp giữa Development (Phát triển) và Operations (Vận hành), xóa bỏ rào cản làm việc biệt lập (silos).",
                "Tự động hóa xuyên suốt: Plan – Code – Build – Test – Release – Deploy – Operate – Monitor.",
                "Đội ngũ cùng chịu trách nhiệm về chất lượng và độ ổn định sản phẩm.",
            ],
        ),
        (
            "Mục tiêu của DevOps",
            os.path.join(FIG_DIR, "hinh-04-cicd.png"),
            [
                "Time to Market: Rút ngắn thời gian đưa tính năng mới đến người dùng.",
                "Deployment Frequency: Phát hành nhỏ, liên tục và an toàn.",
                "Change Failure Rate: Giảm tỷ lệ lỗi nhờ kiểm thử tự động và môi trường đồng nhất.",
                "MTTR: Rút ngắn thời gian phục hồi nhờ healthcheck và auto-rollback.",
            ],
        ),
        (
            "Trước vs. Sau DevOps",
            os.path.join(FIG_DIR, "hinh-02-docker.png"),
            [
                "Môi trường lệch (\"chạy được trên máy tôi\") → Docker hóa đồng nhất 100%.",
                "Triển khai thủ công dễ sai sót → Pipeline CI/CD GitHub Actions tự động.",
                "Cài đặt JDK, Node, DB rời rạc → Điều phối tập trung qua Docker Compose.",
                "Khó quay lui khi lỗi → Gắn tag image theo commit SHA, rollback tức thì.",
            ],
        ),
    ]
    for i, (title, img_p, bullets) in enumerate(cards_s3):
        x = 0.55 + i * 4.18
        add_rect(s3, Inches(x), Inches(1.55), Inches(3.88), Inches(5.45), CARD_LIGHT, rounded=True)
        add_text_box(
            s3, Inches(x + 0.15), Inches(1.72), Inches(3.58), Inches(0.55),
            text=title, font_name=FONT_BODY, font_size=20, bold=True,
            color=TEXT_DARK_SUB, align=PP_ALIGN.CENTER
        )
        add_rect(s3, Inches(x + 0.22), Inches(2.35), Inches(3.44), Inches(2.25), WHITE, rounded=True)
        add_picture_fit(s3, img_p, x + 0.28, 2.40, 3.32, 2.15)
        add_bullets_box(
            s3, Inches(x + 0.18), Inches(4.72), Inches(3.52), Inches(2.18),
            items=bullets, font_size=11.5, color=TEXT_DARK, space_after=5, line_spacing=1.12
        )
    add_page_badge(s3, 3)

    # =========================================================================
    # SLIDE 4: HỆ THỐNG LINUX & UBUNTU SERVER (Mẫu trang 4)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s4, BG_DARK)
    add_rect(s4, Inches(0), Inches(0), Inches(5.7), Inches(7.5), BLUE_PANEL)

    add_text_box(
        s4, Inches(0.5), Inches(0.75), Inches(4.7), Inches(1.8),
        text="Hệ thống Linux &\nUbuntu Server",
        font_name=FONT_HEADING, font_size=40, bold=True, color=WHITE, line_spacing=1.1
    )
    ubuntu_img = os.path.join(ASSET_DIR, "ubuntu_logo.png")
    if os.path.exists(ubuntu_img):
        add_picture_fit(s4, ubuntu_img, 1.15, 2.75, 3.4, 3.4)

    add_text_box(
        s4, Inches(6.15), Inches(1.0), Inches(6.7), Inches(0.9),
        text="Vì sao chọn Linux (Ubuntu Server 24.04 LTS) cho DevOps?",
        font_name=FONT_BODY, font_size=21, bold=True, color=WHITE
    )
    add_bullets_box(
        s4, Inches(6.15), Inches(2.0), Inches(6.7), Inches(3.1),
        items=[
            "Độ ổn định và hiệu năng cao: Quản lý bộ nhớ và tiến trình tối ưu, hoạt động liên tục 24/7 không cần khởi động lại.",
            "Nền tảng gốc của Container: Docker dựa trực tiếp vào nhân Linux với cơ chế cgroups (kiểm soát CPU/RAM) và namespaces (cô lập tiến trình).",
            "Bảo mật mạnh mẽ: Phân quyền chặt chẽ (chmod, chown, sudo), tường lửa UFW và xác thực khóa SSH RSA.",
            "Tương thích hoàn hảo: Hệ điều hành chuẩn trên AWS EC2 / Cloud VPS, hỗ trợ chính thức Docker Engine v28 & Compose v2.",
        ],
        font_size=14, color=TEXT_LIGHT, space_after=9
    )

    add_rect(s4, Inches(6.15), Inches(5.25), Inches(6.6), Inches(1.65), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s4, Inches(6.35), Inches(5.35), Inches(6.2), Inches(0.4),
        text="Các nhóm lệnh Linux vận hành thực tế trong dự án FindWork:",
        font_name=FONT_BODY, font_size=13.5, bold=True, color=ACCENT_CYAN
    )
    add_bullets_box(
        s4, Inches(6.35), Inches(5.75), Inches(6.2), Inches(1.05),
        items=[
            "Quản lý tệp & phân quyền: ls, cd, cp, nano, chmod, chown, sudo",
            "Giám sát tài nguyên & tiến trình: ps aux, top, df -h (ổ đĩa), free -m (RAM)",
            "Mạng, dịch vụ & tường lửa: curl, ss -tulpn, systemctl, ufw, docker compose",
        ],
        font_size=12, color=TEXT_LIGHT, space_after=3
    )
    add_page_badge(s4, 4)

    # =========================================================================
    # SLIDE 5: DOCKER VÀ CONTAINERIZATION (Mẫu trang 5)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s5, BG_DARK)
    add_rect(s5, Inches(0), Inches(0), Inches(4.85), Inches(7.5), BLUE_PANEL)

    add_text_box(
        s5, Inches(0.4), Inches(1.0), Inches(4.1), Inches(1.5),
        text="Docker và\nContainerization",
        font_name=FONT_HEADING, font_size=38, bold=True, color=WHITE, line_spacing=1.12
    )
    add_text_box(
        s5, Inches(0.4), Inches(2.65), Inches(4.1), Inches(2.5),
        text="Giải pháp đóng gói đồng nhất môi trường cho Backend Spring Boot 4 (Java 21) và Frontend Next.js 16 (Node 22).",
        font_name=FONT_BODY, font_size=15, color=WHITE, line_spacing=1.35
    )

    # Hình kiến trúc Docker ở trên bên phải
    add_rect(s5, Inches(5.35), Inches(0.55), Inches(7.45), Inches(3.25), WHITE, rounded=True)
    add_picture_fit(s5, os.path.join(FIG_DIR, "hinh-02-docker.png"), 5.5, 0.65, 7.15, 3.05)

    # 2 cột dưới bên phải: Docker Multi-stage vs Container vs VM
    add_rect(s5, Inches(5.35), Inches(4.05), Inches(3.6), Inches(2.9), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s5, Inches(5.55), Inches(4.2), Inches(3.2), Inches(0.45),
        text="Docker & Multi-stage Build", font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_CYAN
    )
    add_bullets_box(
        s5, Inches(5.55), Inches(4.7), Inches(3.25), Inches(2.1),
        items=[
            "Tách biệt giai đoạn biên dịch (Maven / Node builder) và giai đoạn chạy (JRE 21 Alpine / Standalone).",
            "Giảm tối đa kích thước image thành phẩm.",
            "Chạy bằng user non-root (appuser) tăng cường bảo mật.",
        ],
        font_size=12.5, color=TEXT_LIGHT, space_after=6
    )

    add_rect(s5, Inches(9.2), Inches(4.05), Inches(3.6), Inches(2.9), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s5, Inches(9.4), Inches(4.2), Inches(3.2), Inches(0.45),
        text="Ưu điểm so với Máy ảo (VM)", font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_GOLD
    )
    add_bullets_box(
        s5, Inches(9.4), Inches(4.7), Inches(3.25), Inches(2.1),
        items=[
            "Tối ưu tài nguyên: Dùng chung nhân Linux của Host OS, không tốn hàng GB cho Guest OS.",
            "Khởi động tức thì: Chỉ mất vài giây thay vì vài phút như VM.",
            "Mật độ cao: Chạy đồng thời 5 container mượt mà trên 1 VPS.",
        ],
        font_size=12.5, color=TEXT_LIGHT, space_after=6
    )
    add_page_badge(s5, 5)

    # =========================================================================
    # SLIDE 6: CÁC THÀNH PHẦN CỦA DOCKER & DOCKER COMPOSE (Mẫu trang 6)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s6, BG_DARK)
    add_rect(s6, Inches(0), Inches(0), Inches(5.5), Inches(7.5), CARD_LIGHT)

    # Bên trái: Code snippet docker-compose.prod.yml
    add_rect(s6, Inches(0.4), Inches(0.65), Inches(4.7), Inches(6.2), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s6, Inches(0.6), Inches(0.8), Inches(4.3), Inches(0.4),
        text="docker-compose.prod.yml (Trích đoạn)",
        font_name=FONT_BODY, font_size=14, bold=True, color=ACCENT_GOLD
    )
    compose_code = (
        "services:\n"
        "  backend:\n"
        "    image: ${BACKEND_IMAGE}\n"
        "    container_name: findwork_backend\n"
        "    restart: unless-stopped\n"
        "    env_file: [.env]\n"
        "    networks: [findwork-net]\n"
        "    healthcheck:\n"
        "      test: [\"CMD-SHELL\", \"wget -qO- http://127.0.0.1:8080/api/health\"]\n\n"
        "  frontend:\n"
        "    image: ${FRONTEND_IMAGE}\n"
        "    container_name: findwork_frontend\n"
        "    depends_on:\n"
        "      backend:\n"
        "        condition: service_healthy\n"
        "    networks: [findwork-net]\n\n"
        "  nginx:\n"
        "    image: nginx:1.27-alpine\n"
        "    ports: [\"80:80\", \"443:443\"]\n"
        "    networks: [findwork-net]\n\n"
        "networks:\n"
        "  findwork-net:\n"
        "    external: true"
    )
    add_text_box(
        s6, Inches(0.6), Inches(1.28), Inches(4.35), Inches(5.35),
        text=compose_code, font_name="Consolas", font_size=10.5, color=ACCENT_CYAN, line_spacing=1.15
    )

    # Bên phải: Nội dung lý thuyết & áp dụng
    add_text_box(
        s6, Inches(6.0), Inches(0.65), Inches(6.8), Inches(0.65),
        text="Các thành phần chính của Docker",
        font_name=FONT_BODY, font_size=28, bold=True, color=WHITE
    )
    add_bullets_box(
        s6, Inches(6.0), Inches(1.4), Inches(6.8), Inches(2.4),
        items=[
            "Docker Image: Bản mẫu chỉ đọc lưu trữ trên GitHub Container Registry (ghcr.io/thanhphuocit3905/find-work-backend & frontend).",
            "Docker Container: Thể hiện thực thi cô lập của từng dịch vụ (Backend, Frontend, PostgreSQL 16, Nginx, Certbot).",
            "Docker Volume: Lưu trữ dữ liệu bền vững (postgres_data) bảo toàn CSDL khi xóa hoặc cập nhật container.",
            "Docker Network: Mạng bridge nội bộ findwork-net giúp các container giao tiếp an toàn qua tên định danh.",
        ],
        font_size=13.5, color=TEXT_LIGHT, space_after=7
    )

    add_text_box(
        s6, Inches(6.0), Inches(4.15), Inches(6.8), Inches(0.65),
        text="Điều phối với Docker Compose",
        font_name=FONT_BODY, font_size=28, bold=True, color=WHITE
    )
    add_bullets_box(
        s6, Inches(6.0), Inches(4.9), Inches(6.8), Inches(2.1),
        items=[
            "Định nghĩa toàn bộ kiến trúc đa container trong tệp YAML duy nhất (docker-compose.prod.yml).",
            "Khởi chạy đồng loạt toàn hệ thống chỉ với 1 lệnh: docker compose -f docker-compose.prod.yml up -d.",
            "Đảm bảo thứ tự khởi động chuẩn xác nhờ depends_on kết hợp kiểm tra sức khỏe (service_healthy).",
        ],
        font_size=13.5, color=TEXT_LIGHT, space_after=7
    )
    add_page_badge(s6, 6)

    # =========================================================================
    # SLIDE 7: NGINX VÀ REVERSE PROXY (Mẫu trang 7)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s7, BG_DARK)

    add_text_box(
        s7, Inches(0.65), Inches(0.55), Inches(12.0), Inches(0.9),
        text="Nginx và Reverse Proxy",
        font_name=FONT_HEADING, font_size=44, bold=True, color=WHITE
    )
    add_text_box(
        s7, Inches(0.65), Inches(1.5), Inches(12.0), Inches(0.45),
        text="Tăng cường hiệu năng, định tuyến thông minh và bảo mật SSL/TLS cho FindWork",
        font_name=FONT_BODY, font_size=18, bold=True, color=ACCENT_CYAN
    )
    add_text_box(
        s7, Inches(0.65), Inches(2.0), Inches(12.0), Inches(0.95),
        text=(
            "Nginx đóng vai trò điểm tiếp nhận duy nhất (Single Point of Entry) của hệ thống: vừa phục vụ bộ đệm "
            "tệp tĩnh cho Frontend Next.js, vừa làm Reverse Proxy chuyển tiếp các yêu cầu /api tới Backend Spring Boot "
            "(cổng 8080), loại bỏ hoàn toàn lỗi CORS và tập trung quản lý chứng chỉ SSL Let's Encrypt."
        ),
        font_name=FONT_BODY, font_size=14.5, color=TEXT_LIGHT, line_spacing=1.3
    )

    cards_s7 = [
        (
            "1. Static File & Gzip Caching",
            ACCENT_CYAN,
            [
                "Phục vụ trực tiếp các tài nguyên tĩnh (_next/static, hình ảnh, font chữ) tốc độ cao.",
                "Nén dữ liệu tự động bằng Gzip giúp giảm dung lượng truyền tải.",
                "Đảm bảo thời gian tải trang đầu tiên dưới 2 giây.",
            ],
        ),
        (
            "2. Reverse Proxy & Routing /api",
            ACCENT_GOLD,
            [
                "Phân luồng thông minh theo URI: tiền tố /api/* chuyển tiếp tới http://127.0.0.1:8080/api/.",
                "Truyền đầy đủ header X-Real-IP, X-Forwarded-For, X-Forwarded-Proto.",
                "Che giấu hoàn toàn cổng nội bộ 8080 của Backend khỏi Internet.",
            ],
        ),
        (
            "3. SSL Let's Encrypt & Rate Limit",
            ACCENT_GREEN,
            [
                "Tự động chuyển hướng HTTP (80) sang HTTPS (443) cho domain api.findworkvn.viuphuthien.id.vn.",
                "Container Certbot tự động kiểm tra và gia hạn chứng chỉ SSL mỗi 12 giờ.",
                "Giới hạn tần suất request (rate limiting) chống tấn công DDoS / brute-force.",
            ],
        ),
    ]
    for i, (title, t_color, bullets) in enumerate(cards_s7):
        x = 0.65 + i * 4.1
        add_rect(s7, Inches(x), Inches(3.2), Inches(3.85), Inches(3.75), CARD_DARK, rounded=True, line_color=CARD_BORDER)
        add_text_box(
            s7, Inches(x + 0.2), Inches(3.4), Inches(3.45), Inches(0.55),
            text=title, font_name=FONT_BODY, font_size=17, bold=True, color=t_color
        )
        add_bullets_box(
            s7, Inches(x + 0.2), Inches(4.05), Inches(3.45), Inches(2.7),
            items=bullets, font_size=13, color=TEXT_LIGHT, space_after=8
        )
    add_page_badge(s7, 7)

    # =========================================================================
    # SLIDE 8: HẠ TẦNG AWS EC2 / CLOUD VPS (Mẫu trang 8)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s8, BG_DARK)
    add_rect(s8, Inches(0.55), Inches(0.5), Inches(12.23), Inches(6.5), CARD_DARK, rounded=True, line_color=CARD_BORDER)

    add_text_box(
        s8, Inches(1.0), Inches(0.8), Inches(6.8), Inches(0.9),
        text="Hạ tầng AWS EC2 / Cloud VPS",
        font_name=FONT_HEADING, font_size=40, bold=True, color=WHITE
    )
    add_text_box(
        s8, Inches(1.0), Inches(1.65), Inches(6.8), Inches(0.45),
        text="Máy chủ đám mây linh hoạt, bảo mật đa lớp và tối ưu chi phí",
        font_name=FONT_BODY, font_size=16.5, bold=True, color=ACCENT_CYAN
    )

    # Hình sơ đồ AWS EC2 góc phải trên
    add_rect(s8, Inches(7.9), Inches(0.75), Inches(4.55), Inches(2.55), WHITE, rounded=True)
    add_picture_fit(s8, os.path.join(FIG_DIR, "hinh-03-aws-ec2.png"), 8.0, 0.8, 4.35, 2.45)

    cols_s8 = [
        (
            "Virtual Server (Ubuntu LTS)",
            [
                "Triển khai trên máy chủ Cloud VPS Ubuntu 24.04 LTS (cấu hình chuẩn tương đương AWS EC2, IP: 138.2.109.17).",
                "Toàn quyền kiểm soát nhân hệ điều hành, cấu hình mạng, Docker Engine và dung lượng lưu trữ EBS/SSD.",
                "Kiểm soát giới hạn RAM cho từng container (Backend 768MB, Frontend 512MB).",
            ],
        ),
        (
            "Security Group & Firewall",
            [
                "Hoạt động như tường lửa ảo kiểm soát chặt chẽ lưu lượng Inbound / Outbound.",
                "Chỉ mở cổng 80 (HTTP), 443 (HTTPS) cho người dùng và cổng 22 (SSH) cho quản trị viên.",
                "Đóng hoàn toàn cổng 8080 (Spring Boot) và 5432 (PostgreSQL) với Internet bên ngoài.",
            ],
        ),
        (
            "Key Pair (Cặp khóa SSH)",
            [
                "Loại bỏ xác thực mật khẩu truyền thống, sử dụng cặp khóa mã hóa RSA (.key / .pem).",
                "Trên Windows, phân quyền truy cập nghiêm ngặt chỉ cho chủ sở hữu bằng lệnh icacls.",
                "Tích hợp khóa riêng tư vào GitHub Secrets (VPS_SSH_KEY) để phục vụ CD tự động.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(cols_s8):
        x = 1.0 + i * 3.85
        add_text_box(
            s8, Inches(x), Inches(3.5), Inches(3.55), Inches(0.5),
            text=title, font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_GOLD
        )
        add_bullets_box(
            s8, Inches(x), Inches(4.05), Inches(3.55), Inches(2.7),
            items=bullets, font_size=12.8, color=TEXT_LIGHT, space_after=7
        )
    add_page_badge(s8, 8)

    # =========================================================================
    # SLIDE 9: CI/CD VỚI GITHUB ACTIONS (Mẫu trang 9)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s9, BG_DARK)

    add_text_box(
        s9, Inches(0.65), Inches(0.55), Inches(12.0), Inches(0.85),
        text="CI/CD với GitHub Actions",
        font_name=FONT_HEADING, font_size=42, bold=True, color=WHITE
    )
    add_text_box(
        s9, Inches(0.65), Inches(1.4), Inches(12.0), Inches(0.45),
        text="Tự động hóa 100% quy trình kiểm thử, quét bảo mật Trivy, đóng gói GHCR và triển khai SSH",
        font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_CYAN
    )

    # Hình quy trình CI/CD ở giữa
    add_rect(s9, Inches(0.65), Inches(2.0), Inches(12.0), Inches(2.6), WHITE, rounded=True)
    add_picture_fit(s9, os.path.join(FIG_DIR, "hinh-04-cicd.png"), 0.85, 2.08, 11.6, 2.44)

    cards_s9 = [
        (
            "1. Continuous Integration (ci.yml)",
            [
                "Tự động chạy khi Push hoặc tạo Pull Request.",
                "Backend: Biên dịch & đóng gói Maven (Java 21).",
                "Frontend: Kiểm tra ESLint, TypeScript (tsc --noEmit) & build Next.js.",
                "Security: Quét lỗ hổng mã nguồn bằng Trivy Scanner.",
            ],
        ),
        (
            "2. Build & Push GHCR (deploy.yml)",
            [
                "Kích hoạt tự động khi merge code vào nhánh main.",
                "Sử dụng Docker Buildx với cơ chế bộ đệm GitHub Actions Cache (type=gha).",
                "Đẩy image lên GitHub Container Registry (ghcr.io) gắn nhãn commit SHA.",
            ],
        ),
        (
            "3. SSH Deploy & Auto-Rollback",
            [
                "Kết nối máy chủ qua appleboy/ssh-action với GitHub Secrets.",
                "Tự động đồng bộ cấu hình, pull image mới và khởi chạy container.",
                "Kiểm tra /api/health; tự động rollback về image cũ nếu healthcheck thất bại.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(cards_s9):
        x = 0.65 + i * 4.1
        add_rect(s9, Inches(x), Inches(4.8), Inches(3.85), Inches(2.25), CARD_DARK, rounded=True, line_color=CARD_BORDER)
        add_text_box(
            s9, Inches(x + 0.18), Inches(4.92), Inches(3.5), Inches(0.42),
            text=title, font_name=FONT_BODY, font_size=15.5, bold=True, color=ACCENT_GOLD
        )
        add_bullets_box(
            s9, Inches(x + 0.18), Inches(5.35), Inches(3.5), Inches(1.6),
            items=bullets, font_size=11.8, color=TEXT_LIGHT, space_after=4, line_spacing=1.12
        )
    add_page_badge(s9, 9)

    # =========================================================================
    # SLIDE 10: TRIỂN KHAI ỨNG DỤNG FULLSTACK FINDWORK (Mẫu trang 10)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s10, BG_DARK)
    add_rect(s10, Inches(0.55), Inches(0.5), Inches(12.23), Inches(6.5), CARD_DARK, rounded=True, line_color=CARD_BORDER)

    add_text_box(
        s10, Inches(1.1), Inches(0.9), Inches(11.0), Inches(0.95),
        text="Triển khai Ứng dụng Fullstack FindWork",
        font_name=FONT_HEADING, font_size=40, bold=True, color=WHITE
    )
    add_text_box(
        s10, Inches(1.1), Inches(1.8), Inches(11.0), Inches(0.5),
        text="Giải quyết các bài toán cốt lõi của nền tảng tuyển dụng tích hợp AI bằng Docker & CI/CD",
        font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_CYAN
    )

    cols_s10 = [
        (
            "Bài toán Đa Runtime & Build-time",
            [
                "Hệ thống kết hợp Java 21 (Spring Boot 4) và Node.js 22 (Next.js 16) cùng CSDL PostgreSQL 16.",
                "Giải quyết triệt để vấn đề biến môi trường build-time NEXT_PUBLIC_API_URL của Next.js thông qua ARG trong Dockerfile.",
                "Đảm bảo tính nhất quán khởi động giữa Database → Backend → Frontend → Nginx.",
            ],
        ),
        (
            "3 Phân hệ Nghiệp vụ & AI",
            [
                "Cổng Ứng viên: Tìm kiếm việc làm, tạo CV trực tuyến, công cụ AI tối ưu CV & luyện phỏng vấn.",
                "Cổng Nhà tuyển dụng (ATS): Đăng tin, sàng lọc hồ sơ ứng viên, lập lịch phỏng vấn, xuất báo cáo.",
                "Cổng Quản trị (Admin): Quản lý người dùng, doanh nghiệp, kiểm duyệt nội dung và phân quyền JWT.",
            ],
        ),
        (
            "Bảo mật & Tự phục hồi (Self-healing)",
            [
                "Phân tách hoàn toàn thông tin mật (Secret Separation): JWT_SECRET, DB Password, Gemini API Key nạp qua .env.",
                "Tự động khởi động lại container khi có sự cố với chính sách restart: unless-stopped.",
                "Rút ngắn thời gian phát hành phiên bản mới xuống dưới 2 phút hoàn toàn tự động.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(cols_s10):
        x = 1.1 + i * 3.8
        add_text_box(
            s10, Inches(x), Inches(2.55), Inches(3.5), Inches(0.55),
            text=title, font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_GOLD
        )
        add_bullets_box(
            s10, Inches(x), Inches(3.2), Inches(3.5), Inches(3.4),
            items=bullets, font_size=13, color=TEXT_LIGHT, space_after=8
        )
    add_page_badge(s10, 10)

    # =========================================================================
    # SLIDE 11: KIẾN TRÚC BA TẦNG HỆ THỐNG FINDWORK (Mẫu trang 11 - 3 thẻ sáng)
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s11, BG_DARK)

    add_text_box(
        s11, Inches(0.6), Inches(0.4), Inches(12.1), Inches(0.85),
        text="Kiến trúc ba tầng Hệ thống FindWork",
        font_name=FONT_BODY, font_size=38, bold=True, color=WHITE, align=PP_ALIGN.CENTER
    )

    # Sơ đồ kiến trúc tổng quan ở nửa trên
    add_rect(s11, Inches(0.55), Inches(1.3), Inches(12.23), Inches(2.75), WHITE, rounded=True)
    add_picture_fit(s11, os.path.join(FIG_DIR, "hinh-05-kien-truc.png"), 0.75, 1.35, 11.83, 2.65)

    # 3 thẻ sáng ở nửa dưới (Frontend - Backend - Database & Storage)
    tiers = [
        (
            "1. Tầng Trình bày (Frontend)",
            [
                "Công nghệ: Next.js 16.4.2 (App Router), React 19, TypeScript, Tailwind CSS.",
                "Reverse Proxy: Nginx 1.27 Alpine tiếp nhận cổng 80/443, giải mã SSL Let's Encrypt và nén Gzip.",
                "Giao diện hiện đại, hỗ trợ đa ngôn ngữ (Việt/Anh) và tối ưu tốc độ tải trang.",
            ],
        ),
        (
            "2. Tầng Nghiệp vụ (Backend API)",
            [
                "Công nghệ: Spring Boot 4.1.1 trên nền Java 21 OpenJDK, chạy trong container findwork_backend.",
                "Bảo mật: Spring Security xác thực stateless bằng JWT (JJWT) và mã hóa mật khẩu BCrypt.",
                "Tích hợp: Kết nối Gemini AI API hỗ trợ phân tích CV/JD và luyện phỏng vấn thông minh.",
            ],
        ),
        (
            "3. Tầng CSDL & Lưu trữ",
            [
                "Cơ sở dữ liệu: PostgreSQL 16 Alpine tự host trong container findwork-postgres (cổng 5432 nội bộ).",
                "Lưu trữ bền vững: Docker Volume postgres_data gắn trực tiếp trên máy chủ VPS.",
                "Lưu trữ tệp: Supabase Cloud Storage (bucket findwork-uploads) lưu trữ CV và ảnh đại diện.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(tiers):
        x = 0.55 + i * 4.18
        add_rect(s11, Inches(x), Inches(4.25), Inches(3.88), Inches(2.75), CARD_LIGHT, rounded=True)
        add_text_box(
            s11, Inches(x + 0.15), Inches(4.38), Inches(3.58), Inches(0.45),
            text=title, font_name=FONT_BODY, font_size=15.0, bold=True,
            color=TEXT_DARK, align=PP_ALIGN.CENTER
        )
        add_bullets_box(
            s11, Inches(x + 0.18), Inches(4.98), Inches(3.52), Inches(1.95),
            items=bullets, font_size=11.6, color=TEXT_DARK, space_after=5, line_spacing=1.12
        )
    add_page_badge(s11, 11)

    # =========================================================================
    # SLIDE 12: CÁC BƯỚC TRIỂN KHAI - DEPLOYMENT STEPS (Mẫu trang 12)
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s12, BG_DARK)
    add_rect(s12, Inches(0.55), Inches(0.5), Inches(12.23), Inches(6.5), CARD_DARK, rounded=True, line_color=CARD_BORDER)

    add_text_box(
        s12, Inches(0.95), Inches(0.75), Inches(6.5), Inches(0.85),
        text="Deployment Steps",
        font_name=FONT_HEADING, font_size=42, bold=True, color=WHITE
    )
    add_text_box(
        s12, Inches(0.95), Inches(1.55), Inches(6.5), Inches(0.45),
        text="Quy trình triển khai chuẩn hóa trên máy chủ đám mây AWS EC2 / VPS",
        font_name=FONT_BODY, font_size=16, bold=True, color=ACCENT_CYAN
    )

    # Hình sơ đồ triển khai EC2 góc phải trên
    add_rect(s12, Inches(7.65), Inches(0.7), Inches(4.85), Inches(2.65), WHITE, rounded=True)
    add_picture_fit(s12, os.path.join(FIG_DIR, "hinh-06-trien-khai.png"), 7.75, 0.75, 4.65, 2.55)

    steps_s12 = [
        (
            "1. Cấu hình VPS/EC2 & SSH",
            [
                "Khởi tạo máy chủ Ubuntu 24.04 LTS, cấu hình Security Group mở cổng 22, 80, 443.",
                "Phân quyền khóa SSH trên Windows bằng icacls và kết nối: ssh -i ssh-key.key ubuntu@138.2.109.17.",
                "Trỏ tên miền DNS api.findworkvn.viuphuthien.id.vn về địa chỉ IP công khai của máy chủ.",
            ],
        ),
        (
            "2. Cài đặt Docker & Cấu hình",
            [
                "Cài đặt Docker Engine v28 và Docker Compose Plugin v2 từ kho chính thức của Docker.",
                "Clone mã nguồn về /home/ubuntu/find-work, thiết lập tệp biến môi trường .env từ .env.production.example.",
                "Khởi tạo mạng bridge findwork-net, volume postgres_data và chứng chỉ SSL Let's Encrypt.",
            ],
        ),
        (
            "3. Khởi chạy & Tự động hóa CD",
            [
                "Khởi chạy toàn bộ dịch vụ bằng lệnh: docker compose -f docker-compose.prod.yml up -d.",
                "Kiểm tra bảng dữ liệu PostgreSQL: docker exec -it findwork-postgres psql -U findwork -d findworkdb.",
                "Khai báo GitHub Secrets (VPS_HOST, VPS_USER, VPS_SSH_KEY, DEPLOY_PATH) để kích hoạt CD tự động.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(steps_s12):
        x = 0.95 + i * 3.88
        add_text_box(
            s12, Inches(x), Inches(3.55), Inches(3.6), Inches(0.5),
            text=title, font_name=FONT_BODY, font_size=17, bold=True, color=ACCENT_GOLD
        )
        add_bullets_box(
            s12, Inches(x), Inches(4.1), Inches(3.6), Inches(2.7),
            items=bullets, font_size=12.5, color=TEXT_LIGHT, space_after=7
        )
    add_page_badge(s12, 12)

    # =========================================================================
    # SLIDE 13: KẾT QUẢ THỰC NGHIỆM – GIAO DIỆN & CONTAINER (Chương 4)
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s13, BG_DARK)

    add_text_box(
        s13, Inches(0.6), Inches(0.4), Inches(12.1), Inches(0.75),
        text="Kết quả Thực nghiệm: Giao diện & Container",
        font_name=FONT_HEADING, font_size=36, bold=True, color=WHITE
    )

    # 3 ảnh chụp giao diện thực tế ở hàng trên
    ui_imgs = [
        ("Giao diện Trang chủ FindWork", os.path.join(FIG_DIR, "hinh-09-trang-chu.png")),
        ("Danh sách Việc làm (Dữ liệu từ API)", os.path.join(FIG_DIR, "hinh-10-viec-lam.png")),
        ("Trang Đăng nhập & Xác thực JWT", os.path.join(FIG_DIR, "hinh-11-dang-nhap.png")),
    ]
    for i, (cap, img_p) in enumerate(ui_imgs):
        x = 0.6 + i * 4.12
        add_rect(s13, Inches(x), Inches(1.25), Inches(3.88), Inches(2.65), CARD_DARK, rounded=True, line_color=CARD_BORDER)
        add_picture_fit(s13, img_p, x + 0.08, 1.32, 3.72, 2.15)
        add_text_box(
            s13, Inches(x + 0.08), Inches(3.5), Inches(3.72), Inches(0.35),
            text=cap, font_name=FONT_BODY, font_size=11.5, bold=True,
            color=ACCENT_CYAN, align=PP_ALIGN.CENTER
        )

    # Nửa dưới: Bảng trạng thái 5 Container + Kết quả kiểm tra API & Database
    add_rect(s13, Inches(0.6), Inches(4.1), Inches(6.6), Inches(2.9), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s13, Inches(0.8), Inches(4.2), Inches(6.2), Inches(0.4),
        text="Trạng thái các Container trên Máy chủ (docker compose ps)",
        font_name=FONT_BODY, font_size=15, bold=True, color=ACCENT_GOLD
    )

    rows_data = [
        ["Tên Container", "Dịch vụ", "Cổng kết nối", "Trạng thái"],
        ["findwork_nginx", "Reverse Proxy (Nginx)", "0.0.0.0:80, 443", "Up (healthy)"],
        ["findwork_backend", "Spring Boot 4 API", "8080/tcp (nội bộ)", "Up (healthy)"],
        ["findwork_frontend", "Next.js 16 App", "3000/tcp (nội bộ)", "Up (healthy)"],
        ["findwork-postgres", "PostgreSQL 16", "5432/tcp (nội bộ)", "Up (healthy)"],
        ["findwork_certbot", "SSL Certbot Renewal", "Chu kỳ 12h", "Up (running)"],
    ]
    tbl_shape = s13.shapes.add_table(len(rows_data), 4, Inches(0.8), Inches(4.65), Inches(6.2), Inches(2.15))
    tbl = tbl_shape.table
    col_widths = [Inches(1.65), Inches(1.75), Inches(1.5), Inches(1.3)]
    for ci, w in enumerate(col_widths):
        tbl.columns[ci].width = w
    for ri, row in enumerate(rows_data):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(32, 48, 76) if ri == 0 else RGBColor(16, 25, 44)
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            r = p.add_run()
            r.text = val
            r.font.name = FONT_BODY
            r.font.size = Pt(10.5)
            r.font.bold = ri == 0 or ci == 3
            r.font.color.rgb = ACCENT_GREEN if (ri > 0 and ci == 3) else WHITE

    # Khung phải dưới: Kiểm tra API & PostgreSQL
    add_rect(s13, Inches(7.4), Inches(4.1), Inches(5.32), Inches(2.9), CARD_DARK, rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s13, Inches(7.6), Inches(4.2), Inches(4.9), Inches(0.4),
        text="Kết quả Kiểm thử API & Database PostgreSQL",
        font_name=FONT_BODY, font_size=15, bold=True, color=ACCENT_CYAN
    )
    add_bullets_box(
        s13, Inches(7.6), Inches(4.68), Inches(4.95), Inches(2.2),
        items=[
            "GET /api/health: Phản hồi HTTP 200 OK với {\"status\":\"UP\",\"database\":\"UP\"}.",
            "GET /api/public/jobs: Trả dữ liệu phân trang JSON việc làm thực tế, độ trễ 45ms – 180ms.",
            "Bảo mật JWT: Chặn chính xác các request không hợp lệ vào /api/admin/* với mã 401.",
            "PostgreSQL 16: Khởi tạo đầy đủ bảng (users, jobs, resumes, companies), lưu bền vững trên volume postgres_data.",
        ],
        font_size=12, color=TEXT_LIGHT, space_after=5, line_spacing=1.14
    )
    add_page_badge(s13, 13)

    # =========================================================================
    # SLIDE 14: KẾT QUẢ CI/CD & ĐIỂM MẠNH CỦA DỰ ÁN (Mẫu trang 13 + Chương 4,5)
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s14, BG_DARK)
    add_rect(s14, Inches(0.55), Inches(0.45), Inches(12.23), Inches(6.6), CARD_DARK, rounded=True, line_color=CARD_BORDER)

    add_text_box(
        s14, Inches(0.95), Inches(0.65), Inches(11.4), Inches(0.75),
        text="Kết quả CI/CD & Điểm Mạnh của Dự Án",
        font_name=FONT_HEADING, font_size=38, bold=True, color=WHITE
    )

    # Nửa trên: Ảnh chụp GitHub Actions 6/6 checks pass + Thông số thời gian
    gh_img = os.path.join(FIG_DIR, "hinh-12-github-actions.png")
    add_rect(s14, Inches(0.95), Inches(1.5), Inches(6.2), Inches(2.85), RGBColor(15, 22, 36), rounded=True, line_color=CARD_BORDER)
    add_picture_fit(s14, gh_img, 1.03, 1.56, 6.04, 2.73)

    add_rect(s14, Inches(7.35), Inches(1.5), Inches(5.05), Inches(2.85), RGBColor(16, 26, 46), rounded=True, line_color=CARD_BORDER)
    add_text_box(
        s14, Inches(7.55), Inches(1.62), Inches(4.65), Inches(0.42),
        text="100% Pipeline Checks Passed (6/6 Jobs)",
        font_name=FONT_BODY, font_size=16, bold=True, color=ACCENT_GREEN
    )
    add_bullets_box(
        s14, Inches(7.55), Inches(2.1), Inches(4.65), Inches(2.15),
        items=[
            "CI / Backend (Maven build & compile): 29 giây.",
            "CI / Frontend (Lint, Typecheck, Next.js build): 1 phút.",
            "CI / Docker (Build test) & Trivy Security Scan: 24s & 22s.",
            "CD / Build & Push images to GHCR: 38 giây.",
            "CD / Deploy lên VPS/EC2 qua SSH: 1 phút.",
            "➡ Tổng thời gian tự động triển khai: ~1 phút 38 giây.",
        ],
        font_size=12, color=TEXT_LIGHT, space_after=4, line_spacing=1.12
    )

    # Nửa dưới: 3 cột Điểm Mạnh & Hướng phát triển (Giống mẫu trang 13 của thầy)
    strengths = [
        (
            "Tự động hóa 100%",
            [
                "Tự động khép kín từ kiểm thử mã nguồn, quét bảo mật Trivy đến đóng gói GHCR và SSH deploy.",
                "Cơ chế tự phục hồi (Self-healing) và tự động Rollback về phiên bản ổn định khi phát hiện lỗi.",
            ],
        ),
        (
            "Môi trường đồng nhất",
            [
                "Loại bỏ triệt để xung đột môi trường giữa Development, Testing và Production nhờ Docker.",
                "Bảo mật đa lớp: Non-root container, mạng nội bộ findwork-net, SSL Let's Encrypt và GitHub Secrets.",
            ],
        ),
        (
            "Dễ bảo trì & Mở rộng",
            [
                "Toàn bộ cấu hình được quản lý bằng mã (IaC), dễ dàng tái lập hệ thống chỉ với vài lệnh.",
                "Định hướng: Mở rộng lên Kubernetes (K8s), bổ sung ELK/Loki Logging và cảnh báo Telegram/Slack Bot.",
            ],
        ),
    ]
    for i, (title, bullets) in enumerate(strengths):
        x = 0.95 + i * 3.92
        add_text_box(
            s14, Inches(x), Inches(4.55), Inches(3.62), Inches(0.45),
            text=title, font_name=FONT_BODY, font_size=16.5, bold=True, color=ACCENT_GOLD
        )
        add_bullets_box(
            s14, Inches(x), Inches(5.12), Inches(3.62), Inches(1.8),
            items=bullets, font_size=12.2, color=TEXT_LIGHT, space_after=5
        )
    add_page_badge(s14, 14)

    # =========================================================================
    # SLIDE 15: CẢM ƠN (Mẫu trang 14 của thầy)
    # =========================================================================
    s15 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s15, BG_DARK)
    add_rect(s15, Inches(0), Inches(0), Inches(5.6), Inches(7.5), BLUE_PANEL)

    ty_img = os.path.join(ASSET_DIR, "thankyou_left.png")
    if os.path.exists(ty_img):
        add_picture_fit(s15, ty_img, 0.7, 0.5, 4.2, 6.5)

    add_text_box(
        s15, Inches(6.5), Inches(1.8), Inches(6.2), Inches(1.4),
        text="Cảm ơn",
        font_name=FONT_HEADING, font_size=76, bold=True, color=WHITE
    )
    add_text_box(
        s15, Inches(6.55), Inches(3.35), Inches(6.0), Inches(0.8),
        text="Cảm ơn Thầy và các bạn đã chú ý lắng nghe!\nNhóm rất mong nhận được ý kiến đóng góp của Thầy.",
        font_name=FONT_BODY, font_size=17, color=ACCENT_CYAN, line_spacing=1.35
    )
    add_bullets_box(
        s15, Inches(6.55), Inches(4.5), Inches(6.0), Inches(2.2),
        items=[
            "Đề tài: Triển khai Hệ thống Web Fullstack FindWork trên AWS EC2 bằng Docker và CI/CD",
            "GVHD: ThS. Nguyễn Hoàng Anh Vũ",
            "Nhóm thực hiện: Phan Thanh Huy (105307) – Rmah Viu (106018) – Nguyễn Thanh Phước (106020)",
            "Lớp: ST23D – Khoa Công nghệ Thông tin, Trường Đại học Đông Á",
        ],
        font_size=13.5, color=TEXT_LIGHT, space_after=6
    )

    prs.save(OUT_PPTX_LOCAL)
    prs.save(OUT_PPTX_DOWNLOADS)
    print("Đã xuất PPTX tại:", OUT_PPTX_LOCAL)
    print("Đã xuất PPTX tại:", OUT_PPTX_DOWNLOADS)


if __name__ == "__main__":
    build_presentation()
