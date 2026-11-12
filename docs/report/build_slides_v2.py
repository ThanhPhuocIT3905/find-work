"""Script thiết kế lại toàn bộ Slide thuyết trình báo cáo DevOps cho dự án FindWork (Version 2 - Professional & Detailed).
Phong cách thiết kế hiện đại, phân tích kỹ thuật sâu sắc, bám sát từng mục của file mẫu giảng viên:
- File mẫu của thầy: D:\\Downloads\\ST22C_TranNgocTien101119_TrinhVuHoaiThuong_devops.pdf
- File tài liệu báo cáo: D:\\Downloads\\BaoCao_DevOps_FindWork.docx
"""

from __future__ import annotations

import os
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt
from PIL import Image

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FIG_DIR = os.path.join(BASE_DIR, "figures")
ASSET_DIR = os.path.join(BASE_DIR, "slide_assets")

OUT_PPTX_LOCAL = os.path.join(BASE_DIR, "Slide_DevOps_FindWork.pptx")
OUT_PPTX_DOWNLOADS = r"D:\Downloads\Slide_DevOps_FindWork.pptx"
OUT_PDF_DOWNLOADS = r"D:\Downloads\Slide_DevOps_FindWork.pdf"

# ==============================================================================
# BẢNG MÀU CHUYÊN NGHIỆP (MODERN TECH / SLATE BLUE PALETTE)
# ==============================================================================
COLOR_BG = RGBColor(10, 15, 29)          # #0A0F1D - Nền đen xanh sâu thẳm
COLOR_CARD_DARK = RGBColor(17, 24, 43)   # #11182B - Thẻ chính màu tối
COLOR_CARD_INNER = RGBColor(11, 16, 30)  # #0B101E - Thẻ con / code box
COLOR_CARD_BORDER = RGBColor(38, 52, 79) # #26344F - Viền thẻ tinh tế
COLOR_BLUE_PANEL = RGBColor(40, 80, 140) # #28508C - Khối panel màu xanh dương trái

COLOR_CYAN = RGBColor(56, 189, 248)      # #38BDF8 - Xanh Cyan công nghệ (Sky blue)
COLOR_GREEN = RGBColor(74, 222, 128)     # #4ADE80 - Xanh lá cây trạng thái Up / Pass
COLOR_GOLD = RGBColor(251, 191, 36)      # #FBBF24 - Vàng cam nhấn mạnh
COLOR_PURPLE = RGBColor(192, 132, 252)   # #C084FC - Tím nhấn công nghệ

COLOR_WHITE = RGBColor(255, 255, 255)
COLOR_TEXT_PRIMARY = RGBColor(241, 245, 249) # #F1F5F9 - Chữ trắng sáng
COLOR_TEXT_SECONDARY = RGBColor(160, 175, 200) # #A0AFC8 - Chữ phụ xám xanh
COLOR_TEXT_MUTED = RGBColor(100, 116, 139)  # #64748B - Chữ nhỏ mờ

FONT_TITLE = "Georgia"
FONT_BODY = "Arial"
FONT_CODE = "Consolas"


def set_bg(slide, color=COLOR_BG):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_shape_rect(slide, left, top, width, height, fill_color,
                   rounded=True, border_color=None, border_width_pt=1.0):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    s = slide.shapes.add_shape(shape_type, left, top, width, height)
    s.fill.solid()
    s.fill.fore_color.rgb = fill_color
    if rounded:
        try:
            s.adjustments[0] = 0.04
        except Exception:
            pass
    if border_color:
        s.line.color.rgb = border_color
        s.line.width = Pt(border_width_pt)
    else:
        s.line.fill.background()
    return s


def add_header(slide, title_text: str, subtitle_text: str = "", badge_text: str = ""):
    """Header chuẩn hóa cực đẹp cho mọi slide nội dung."""
    y = 0.4
    if badge_text:
        tb_badge = slide.shapes.add_textbox(Inches(0.8), Inches(y), Inches(11.7), Inches(0.35))
        tf_b = tb_badge.text_frame
        tf_b.margin_left = tf_b.margin_top = tf_b.margin_right = tf_b.margin_bottom = 0
        p_b = tf_b.paragraphs[0]
        r_b = p_b.add_run()
        r_b.text = badge_text.upper()
        r_b.font.name = FONT_BODY
        r_b.font.size = Pt(10.5)
        r_b.font.bold = True
        r_b.font.color.rgb = COLOR_CYAN
        y += 0.32

    tb_title = slide.shapes.add_textbox(Inches(0.8), Inches(y), Inches(11.7), Inches(0.75))
    tf_t = tb_title.text_frame
    tf_t.word_wrap = True
    tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
    p_t = tf_t.paragraphs[0]
    r_t = p_t.add_run()
    r_t.text = title_text
    r_t.font.name = FONT_TITLE
    r_t.font.size = Pt(34)
    r_t.font.bold = True
    r_t.font.color.rgb = COLOR_WHITE

    if subtitle_text:
        p_sub = tf_t.add_paragraph()
        p_sub.space_before = Pt(4)
        r_sub = p_sub.add_run()
        r_sub.text = subtitle_text
        r_sub.font.name = FONT_BODY
        r_sub.font.size = Pt(13.5)
        r_sub.font.color.rgb = COLOR_TEXT_SECONDARY


def add_bullet_list(slide, left, top, width, height, items: list[str],
                    font_size=12.5, space_after=6, text_color=COLOR_TEXT_PRIMARY,
                    bullet_symbol="• ", line_spacing=1.18):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.06)
    tf.margin_right = Inches(0.06)
    tf.margin_top = Inches(0.05)
    tf.margin_bottom = Inches(0.05)

    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.space_after = Pt(space_after)
        p.line_spacing = line_spacing

        if ":" in item and not item.startswith("➡"):
            head, tail = item.split(":", 1)
            r1 = p.add_run()
            r1.text = f"{bullet_symbol}{head}:"
            r1.font.name = FONT_BODY
            r1.font.size = Pt(font_size)
            r1.font.bold = True
            r1.font.color.rgb = COLOR_WHITE

            r2 = p.add_run()
            r2.text = tail
            r2.font.name = FONT_BODY
            r2.font.size = Pt(font_size)
            r2.font.color.rgb = text_color
        else:
            r = p.add_run()
            prefix = "" if item.startswith("➡") else bullet_symbol
            r.text = f"{prefix}{item}"
            r.font.name = FONT_BODY
            r.font.size = Pt(font_size)
            r.font.bold = item.startswith("➡")
            r.font.color.rgb = COLOR_CYAN if item.startswith("➡") else text_color
    return tf


def add_image_fitted(slide, img_path: str, left_in: float, top_in: float,
                      width_in: float, height_in: float):
    if not os.path.exists(img_path):
        return None
    with Image.open(img_path) as im:
        iw, ih = im.size
    ratio = iw / ih
    box_ratio = width_in / height_in
    if ratio > box_ratio:
        w = width_in
        h = width_in / ratio
        left = left_in
        top = top_in + (height_in - h) / 2
    else:
        h = height_in
        w = height_in * ratio
        top = top_in
        left = left_in + (width_in - w) / 2
    return slide.shapes.add_picture(img_path, Inches(left), Inches(top), Inches(w), Inches(h))


def add_footer_badge(slide, num: int, total: int = 15):
    tb = slide.shapes.add_textbox(Inches(11.5), Inches(7.05), Inches(1.3), Inches(0.3))
    tf = tb.text_frame
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.RIGHT
    r = p.add_run()
    r.text = f"{num:02d} / {total:02d}"
    r.font.name = FONT_BODY
    r.font.size = Pt(10)
    r.font.bold = True
    r.font.color.rgb = COLOR_TEXT_MUTED


def build_slides():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1: TRANG BÌA (Cover Slide - Khớp mẫu trang 1 của thầy)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1, RGBColor(28, 33, 62))

    # Nửa trái: Ảnh minh họa DevOps 3D sắc nét
    cover_left_path = os.path.join(ASSET_DIR, "cover_left.png")
    if os.path.exists(cover_left_path):
        s1.shapes.add_picture(cover_left_path, Inches(0), Inches(0), Inches(6.5), Inches(7.5))

    # Nửa phải: Khối thông tin đề tài & nhóm sinh viên
    tb_c_tag = s1.shapes.add_textbox(Inches(6.8), Inches(0.55), Inches(6.2), Inches(0.4))
    tf_ct = tb_c_tag.text_frame
    p_ct = tf_ct.paragraphs[0]
    r_ct = p_ct.add_run()
    r_ct.text = "TRƯỜNG ĐẠI HỌC ĐÔNG Á  •  KHOA CÔNG NGHỆ THÔNG TIN"
    r_ct.font.name = FONT_BODY
    r_ct.font.size = Pt(11)
    r_ct.font.bold = True
    r_ct.font.color.rgb = COLOR_CYAN

    tb_c_sub = s1.shapes.add_textbox(Inches(6.8), Inches(0.95), Inches(6.2), Inches(0.4))
    p_csub = tb_c_sub.text_frame.paragraphs[0]
    r_csub = p_csub.add_run()
    r_csub.text = "BÁO CÁO KẾT THÚC MÔN DEVOPS"
    r_csub.font.name = FONT_BODY
    r_csub.font.size = Pt(13)
    r_csub.font.bold = True
    r_csub.font.color.rgb = COLOR_GOLD

    # Tiêu đề chính lớn
    tb_main_title = s1.shapes.add_textbox(Inches(6.8), Inches(1.4), Inches(6.2), Inches(2.7))
    tf_mt = tb_main_title.text_frame
    tf_mt.word_wrap = True
    p_mt = tf_mt.paragraphs[0]
    p_mt.line_spacing = 1.06
    r_mt = p_mt.add_run()
    r_mt.text = "Triển khai Hệ\nthống Web\nFullstack trên\nAWS EC2"
    r_mt.font.name = FONT_BODY
    r_mt.font.size = Pt(44)
    r_mt.font.bold = True
    r_mt.font.color.rgb = COLOR_WHITE

    # Nhãn tên dự án
    tb_proj = s1.shapes.add_textbox(Inches(6.8), Inches(4.35), Inches(6.2), Inches(0.45))
    p_pj = tb_proj.text_frame.paragraphs[0]
    r_pj = p_pj.add_run()
    r_pj.text = "Dự án: Nền tảng tuyển dụng tích hợp AI – FindWork"
    r_pj.font.name = FONT_BODY
    r_pj.font.size = Pt(14.5)
    r_pj.font.bold = True
    r_pj.font.color.rgb = COLOR_CYAN

    # Khung thông tin GVHD & Nhóm sinh viên
    tb_info = s1.shapes.add_textbox(Inches(6.8), Inches(4.9), Inches(6.2), Inches(2.2))
    tf_inf = tb_info.text_frame
    lines_info = [
        ("GVHD: ", "ThS. Nguyễn Hoàng Anh Vũ", True),
        ("Họ và tên: ", "1. Phan Thanh Huy  –  MSSV: 105307", False),
        ("                 ", "2. Rmah Viu  –  MSSV: 106018", False),
        ("                 ", "3. Nguyễn Thanh Phước  –  MSSV: 106020", False),
        ("Lớp: ", "ST23D", True),
    ]
    for idx, (label, val, is_bold) in enumerate(lines_info):
        p = tf_inf.paragraphs[0] if idx == 0 else tf_inf.add_paragraph()
        p.line_spacing = 1.25
        r1 = p.add_run()
        r1.text = label
        r1.font.name = FONT_BODY
        r1.font.size = Pt(14)
        r1.font.bold = True
        r1.font.color.rgb = COLOR_TEXT_SECONDARY

        r2 = p.add_run()
        r2.text = val
        r2.font.name = FONT_BODY
        r2.font.size = Pt(14)
        r2.font.bold = is_bold
        r2.font.color.rgb = COLOR_WHITE

    # =========================================================================
    # SLIDE 2: XU HƯỚNG PHÁT TRIỂN PHẦN MỀM (Mẫu trang 2 của thầy)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2, COLOR_BG)
    add_shape_rect(s2, Inches(0.6), Inches(0.5), Inches(12.13), Inches(6.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

    add_header(s2, "Xu hướng phát triển phần mềm", "Động lực chuyển dịch từ kiến trúc truyền thống sang mô hình Cloud-Native & DevOps", "Bối cảnh & Động lực")

    cols_s2 = [
        (
            "1. Cloud-Native & Tự động hóa",
            COLOR_CYAN,
            [
                "Ứng dụng FindWork (Next.js 16 + Spring Boot 4 + PostgreSQL 16) được thiết kế tối ưu cho nền tảng đám mây.",
                "Đóng gói hoàn toàn bằng Docker, giúp cô lập môi trường và phụ thuộc.",
                "Hạ tầng dưới dạng mã (IaC): Toàn bộ cấu hình mạng, compose, kịch bản shell được quản lý tập trung trên Git.",
                "➡ Tăng tốc triển khai, đảm bảo tính sẵn sàng và ổn định.",
            ],
        ),
        (
            "2. CI/CD & Tự động hóa quy trình",
            COLOR_GOLD,
            [
                "Tự động hóa khép kín toàn bộ chu trình: Build mã nguồn ➔ Kiểm thử tĩnh ➔ Quét an ninh ➔ Triển khai máy chủ.",
                "Loại bỏ hoàn toàn các bước thao tác thủ công qua SSH dễ gây sai sót do con người.",
                "Lưu trữ các bản dựng bất biến trên GitHub Container Registry (GHCR) gắn nhãn theo commit SHA.",
                "➡ Đưa tính năng mới ra thị trường nhanh hơn và an toàn.",
            ],
        ),
        (
            "3. DevOps / DevSecOps trở thành chuẩn",
            COLOR_GREEN,
            [
                "Tích hợp Dev + Ops + Security thành một quy trình liên tục duy nhất.",
                "Shift-Left Security: Quét lỗ hổng tự động với Trivy Scanner trước khi deploy.",
                "Tích hợp Reverse Proxy Nginx, chứng chỉ SSL Let's Encrypt và cơ chế Auto-Rollback khi gặp sự cố.",
                "➡ Hệ thống vận hành nhanh – an toàn – tự phục hồi cao.",
            ],
        ),
    ]
    for i, (col_title, title_color, bullets) in enumerate(cols_s2):
        x = 0.95 + i * 3.82
        add_shape_rect(s2, Inches(x), Inches(2.1), Inches(3.62), Inches(4.55), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
        tb_t = s2.shapes.add_textbox(Inches(x + 0.15), Inches(2.25), Inches(3.32), Inches(0.55))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = col_title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16)
        r_t.font.bold = True
        r_t.font.color.rgb = title_color

        add_bullet_list(s2, Inches(x + 0.15), Inches(2.9), Inches(3.32), Inches(3.6),
                        items=bullets, font_size=12.2, space_after=7)
    add_footer_badge(s2, 2)

    # =========================================================================
    # SLIDE 3: DEVOPS LÀ GÌ ? (Mẫu trang 3 của thầy - 3 thẻ bo góc)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3, COLOR_BG)
    add_header(s3, "DEVOPS là gì ?", "Khái niệm cốt lõi, mục tiêu đo lường DORA và giá trị chuyển đổi thực tế cho FindWork", "Cơ sở lý thuyết")

    cards_s3 = [
        (
            "Khái niệm DevOps",
            os.path.join(FIG_DIR, "hinh-01-devops.png"),
            [
                "Sự kết hợp giữa Development (Phát triển) và Operations (Vận hành), xóa bỏ rào cản làm việc biệt lập (silos).",
                "Chu trình lặp 8 giai đoạn khép kín: Plan ➔ Code ➔ Build ➔ Test ➔ Release ➔ Deploy ➔ Operate ➔ Monitor.",
                "Toàn đội ngũ cùng chịu trách nhiệm về chất lượng, tốc độ và độ tin cậy của phần mềm.",
            ],
        ),
        (
            "Mục tiêu đo lường DORA",
            os.path.join(FIG_DIR, "hinh-04-cicd.png"),
            [
                "Lead Time: Rút ngắn thời gian từ lúc commit code đến khi chạy trên môi trường thực tế.",
                "Deployment Frequency: Phát hành phiên bản liên tục với các thay đổi nhỏ, giảm thiểu rủi ro.",
                "Change Failure Rate: Giảm tỷ lệ lỗi sản phẩm nhờ môi trường đồng nhất và kiểm thử tự động.",
                "MTTR: Phục hồi nhanh chóng (< 1 phút) nhờ healthcheck và cơ chế rollback tự động.",
            ],
        ),
        (
            "Trước vs. Sau DevOps",
            os.path.join(FIG_DIR, "hinh-02-docker.png"),
            [
                "Môi trường lệch (\"chạy được trên máy tôi\") ➔ Đóng gói Docker đồng nhất 100% mọi nơi.",
                "Cài đặt runtime rời rạc (Java, Node, Postgres) ➔ Điều phối tập trung qua Docker Compose.",
                "Deploy thủ công mất 30-45 phút ➔ GitHub Actions tự động hóa hoàn tất trong ~1 phút 38 giây.",
                "Sửa lỗi ngược bằng tay khi sự cố ➔ Quay lui tức thì về image commit SHA trước đó.",
            ],
        ),
    ]
    for i, (c_title, img_p, bullets) in enumerate(cards_s3):
        x = 0.8 + i * 4.02
        add_shape_rect(s3, Inches(x), Inches(1.9), Inches(3.78), Inches(4.95), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

        tb_ct = s3.shapes.add_textbox(Inches(x + 0.15), Inches(2.05), Inches(3.48), Inches(0.45))
        p_ct = tb_ct.text_frame.paragraphs[0]
        p_ct.alignment = PP_ALIGN.CENTER
        r_ct = p_ct.add_run()
        r_ct.text = c_title
        r_ct.font.name = FONT_BODY
        r_ct.font.size = Pt(17)
        r_ct.font.bold = True
        r_ct.font.color.rgb = COLOR_CYAN

        # Khung chứa ảnh
        add_shape_rect(s3, Inches(x + 0.2), Inches(2.55), Inches(3.38), Inches(2.05), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
        add_image_fitted(s3, img_p, x + 0.25, 2.6, 3.28, 1.95)

        add_bullet_list(s3, Inches(x + 0.15), Inches(4.7), Inches(3.48), Inches(2.05),
                        items=bullets, font_size=11.6, space_after=5, line_spacing=1.12)
    add_footer_badge(s3, 3)

    # =========================================================================
    # SLIDE 4: HỆ THỐNG LINUX & UBUNTU SERVER (Mẫu trang 4 của thầy)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4, COLOR_BG)

    # Panel màu xanh bên trái
    add_shape_rect(s4, Inches(0), Inches(0), Inches(5.6), Inches(7.5), COLOR_BLUE_PANEL, rounded=False)
    tb_s4_left = s4.shapes.add_textbox(Inches(0.6), Inches(0.8), Inches(4.5), Inches(1.8))
    p_l4 = tb_s4_left.text_frame.paragraphs[0]
    p_l4.line_spacing = 1.1
    r_l4 = p_l4.add_run()
    r_l4.text = "Hệ thống Linux &\nUbuntu Server"
    r_l4.font.name = FONT_TITLE
    r_l4.font.size = Pt(38)
    r_l4.font.bold = True
    r_l4.font.color.rgb = COLOR_WHITE

    ub_img = os.path.join(ASSET_DIR, "ubuntu_logo.png")
    if os.path.exists(ub_img):
        add_image_fitted(s4, ub_img, 1.1, 2.7, 3.4, 3.4)

    # Nửa phải: Nội dung kỹ thuật
    add_header(s4, "", "", "")
    tb_r4_title = s4.shapes.add_textbox(Inches(6.05), Inches(0.75), Inches(6.8), Inches(0.85))
    p_r4 = tb_r4_title.text_frame.paragraphs[0]
    r_r4 = p_r4.add_run()
    r_r4.text = "Vì sao chọn Ubuntu 24.04 LTS cho hạ tầng FindWork?"
    r_r4.font.name = FONT_BODY
    r_r4.font.size = Pt(21)
    r_r4.font.bold = True
    r_r4.font.color.rgb = COLOR_WHITE

    add_bullet_list(
        s4, Inches(6.05), Inches(1.65), Inches(6.8), Inches(3.3),
        items=[
            "Độ ổn định & Hiệu năng cao: Quản lý bộ nhớ và tiến trình tối ưu, vận hành liên tục 24/7 mà không cần khởi động lại máy chủ.",
            "Nền tảng gốc của Container: Docker dựa trực tiếp vào nhân Linux với cgroups (giới hạn CPU/RAM) và namespaces (cô lập tiến trình, mạng, file system).",
            "Bảo mật đa lớp: Mô hình phân quyền chặt chẽ (chmod, chown, sudo), tường lửa UFW và cơ chế xác thực khóa SSH RSA an toàn.",
            "Tương thích đám mây: Bản phân phối tiêu chuẩn trên AWS EC2 / Cloud VPS, hỗ trợ hoàn hảo Docker Engine v28 & Docker Compose v2.",
        ],
        font_size=13.5, space_after=8
    )

    # Khung các lệnh Linux thực tế
    add_shape_rect(s4, Inches(6.05), Inches(5.15), Inches(6.75), Inches(1.85), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    tb_cmd_t = s4.shapes.add_textbox(Inches(6.25), Inches(5.25), Inches(6.35), Inches(0.35))
    p_ct = tb_cmd_t.text_frame.paragraphs[0]
    r_ct = p_ct.add_run()
    r_ct.text = "Các nhóm lệnh Linux vận hành thực tế trong dự án FindWork:"
    r_ct.font.name = FONT_BODY
    r_ct.font.size = Pt(13)
    r_ct.font.bold = True
    r_ct.font.color.rgb = COLOR_GOLD

    add_bullet_list(
        s4, Inches(6.25), Inches(5.65), Inches(6.35), Inches(1.25),
        items=[
            "Quản lý tệp & Phân quyền khóa: ls -la, cp, chmod 400, chown, icacls (Windows)",
            "Tiến trình & Tài nguyên: ps aux, top, df -h (dung lượng đĩa), free -m (bộ nhớ RAM)",
            "Mạng, Dịch vụ & Docker: ss -tulpn, ufw status, curl /api/health, docker compose ps",
        ],
        font_size=11.8, space_after=3
    )
    add_footer_badge(s4, 4)

    # =========================================================================
    # SLIDE 5: DOCKER VÀ CONTAINERIZATION (Mẫu trang 5 của thầy)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_bg(s5, COLOR_BG)

    add_shape_rect(s5, Inches(0), Inches(0), Inches(4.8), Inches(7.5), COLOR_BLUE_PANEL, rounded=False)
    tb_s5_left = s5.shapes.add_textbox(Inches(0.5), Inches(1.0), Inches(3.9), Inches(1.8))
    p_l5 = tb_s5_left.text_frame.paragraphs[0]
    p_l5.line_spacing = 1.1
    r_l5 = p_l5.add_run()
    r_l5.text = "Docker và\nContainerization"
    r_l5.font.name = FONT_TITLE
    r_l5.font.size = Pt(38)
    r_l5.font.bold = True
    r_l5.font.color.rgb = COLOR_WHITE

    tb_s5_desc = s5.shapes.add_textbox(Inches(0.5), Inches(2.7), Inches(3.9), Inches(3.0))
    p_d5 = tb_s5_desc.text_frame.paragraphs[0]
    p_d5.line_spacing = 1.3
    r_d5 = p_d5.add_run()
    r_d5.text = (
        "Đóng gói đồng nhất môi trường cho toàn bộ hệ thống FindWork: từ Backend Spring Boot 4 "
        "(Java 21) đến Frontend Next.js 16 (Node 22), loại bỏ hoàn toàn rủi ro xung đột thư viện."
    )
    r_d5.font.name = FONT_BODY
    r_d5.font.size = Pt(14.5)
    r_d5.font.color.rgb = COLOR_WHITE

    # Nửa phải: Sơ đồ kiến trúc Docker ở trên
    add_shape_rect(s5, Inches(5.25), Inches(0.6), Inches(7.5), Inches(3.3), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s5, os.path.join(FIG_DIR, "hinh-02-docker.png"), 5.4, 0.7, 7.2, 3.1)

    # 2 thẻ kỹ thuật ở dưới: Multi-stage Build & Ưu điểm vs VM
    cards_s5_right = [
        (
            "Kỹ thuật Multi-stage Build",
            COLOR_CYAN,
            [
                "Backend: Maven 3.9 Temurin 21 (builder) ➔ Temurin 21 JRE Alpine (runtime tối giản).",
                "Frontend: Base ➔ Deps ➔ Builder ➔ Standalone Runner (Node 22 Alpine).",
                "Giảm dung lượng image (loại bỏ SDK build), chạy non-root appuser tăng bảo mật.",
            ],
        ),
        (
            "Ưu điểm so với Máy ảo (VM)",
            COLOR_GOLD,
            [
                "Tối ưu tài nguyên: Dùng chung nhân Linux Host OS, không tốn hàng GB cho Guest OS.",
                "Khởi động thần tốc: Container chạy trong vài giây thay vì vài phút như máy ảo.",
                "Mật độ cao: Chạy đồng thời 5 container mượt mà trên 1 VPS cấu hình khiêm tốn.",
            ],
        ),
    ]
    for i, (title, t_col, bullets) in enumerate(cards_s5_right):
        x = 5.25 + i * 3.82
        add_shape_rect(s5, Inches(x), Inches(4.1), Inches(3.68), Inches(2.9), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
        tb_t = s5.shapes.add_textbox(Inches(x + 0.15), Inches(4.2), Inches(3.38), Inches(0.45))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16)
        r_t.font.bold = True
        r_t.font.color.rgb = t_col

        add_bullet_list(s5, Inches(x + 0.15), Inches(4.7), Inches(3.38), Inches(2.2),
                        items=bullets, font_size=12, space_after=6)
    add_footer_badge(s5, 5)

    # =========================================================================
    # SLIDE 6: CÁC THÀNH PHẦN DOCKER & DOCKER COMPOSE (Mẫu trang 6 của thầy)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6, COLOR_BG)

    # Nửa trái: Khung Terminal Code docker-compose.prod.yml cực đẹp
    add_shape_rect(s6, Inches(0.6), Inches(0.55), Inches(5.1), Inches(6.4), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)

    # Header thanh terminal giả lập
    add_shape_rect(s6, Inches(0.6), Inches(0.55), Inches(5.1), Inches(0.45), RGBColor(22, 32, 54), rounded=True)
    tb_term = s6.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(4.7), Inches(0.35))
    p_term = tb_term.text_frame.paragraphs[0]
    r_dots = p_term.add_run()
    r_dots.text = "● ● ●  "
    r_dots.font.size = Pt(10)
    r_dots.font.color.rgb = COLOR_GOLD
    r_fname = p_term.add_run()
    r_fname.text = "docker-compose.prod.yml (Trích đoạn)"
    r_fname.font.name = FONT_CODE
    r_fname.font.size = Pt(11)
    r_fname.font.bold = True
    r_fname.font.color.rgb = COLOR_WHITE

    compose_txt = (
        "services:\n"
        "  backend:\n"
        "    image: ${BACKEND_IMAGE}\n"
        "    container_name: findwork_backend\n"
        "    restart: unless-stopped\n"
        "    env_file: [.env]\n"
        "    networks: [findwork-net]\n"
        "    healthcheck:\n"
        "      test: [\"CMD-SHELL\", \"wget -qO- \"\n"
        "             \"http://127.0.0.1:8080/api/health\"]\n"
        "      interval: 15s | start_period: 40s\n\n"
        "  frontend:\n"
        "    image: ${FRONTEND_IMAGE}\n"
        "    container_name: findwork_frontend\n"
        "    depends_on:\n"
        "      backend: {condition: service_healthy}\n"
        "    networks: [findwork-net]\n\n"
        "  nginx:\n"
        "    image: nginx:1.27-alpine\n"
        "    ports: [\"80:80\", \"443:443\"]\n"
        "    networks: [findwork-net]\n\n"
        "networks:\n"
        "  findwork-net: {external: true}"
    )
    tb_c_code = s6.shapes.add_textbox(Inches(0.75), Inches(1.1), Inches(4.8), Inches(5.7))
    tf_cc = tb_c_code.text_frame
    tf_cc.margin_left = tf_cc.margin_right = tf_cc.margin_top = tf_cc.margin_bottom = 0
    p_cc = tf_cc.paragraphs[0]
    p_cc.line_spacing = 1.15
    r_cc = p_cc.add_run()
    r_cc.text = compose_txt
    r_cc.font.name = FONT_CODE
    r_cc.font.size = Pt(10.2)
    r_cc.font.color.rgb = COLOR_CYAN

    # Nửa phải: Text Các thành phần chính của Docker & Docker Compose
    tb_s6_t1 = s6.shapes.add_textbox(Inches(6.0), Inches(0.65), Inches(6.7), Inches(0.6))
    p_61 = tb_s6_t1.text_frame.paragraphs[0]
    r_61 = p_61.add_run()
    r_61.text = "Các thành phần chính của Docker"
    r_61.font.name = FONT_BODY
    r_61.font.size = Pt(26)
    r_61.font.bold = True
    r_61.font.color.rgb = COLOR_WHITE

    add_bullet_list(
        s6, Inches(6.0), Inches(1.35), Inches(6.7), Inches(2.4),
        items=[
            "Docker Image: Bản mẫu chỉ đọc lưu trữ bảo mật trên GitHub Container Registry (ghcr.io/thanhphuocit3905/find-work-backend & frontend).",
            "Docker Container: Thể hiện thực thi cô lập của từng thành phần (Backend, Frontend, PostgreSQL 16, Nginx, Certbot).",
            "Docker Volume: Vùng nhớ bền vững (postgres_data) đảm bảo an toàn tuyệt đối cho cơ sở dữ liệu khi restart hoặc nâng cấp container.",
            "Docker Network: Mạng bridge nội bộ findwork-net cho phép các service giao tiếp nội bộ an toàn bằng hostname.",
        ],
        font_size=13, space_after=6
    )

    tb_s6_t2 = s6.shapes.add_textbox(Inches(6.0), Inches(4.05), Inches(6.7), Inches(0.6))
    p_62 = tb_s6_t2.text_frame.paragraphs[0]
    r_62 = p_62.add_run()
    r_62.text = "Điều phối với Docker Compose"
    r_62.font.name = FONT_BODY
    r_62.font.size = Pt(26)
    r_62.font.bold = True
    r_62.font.color.rgb = COLOR_WHITE

    add_bullet_list(
        s6, Inches(6.0), Inches(4.75), Inches(6.7), Inches(2.1),
        items=[
            "Định nghĩa toàn bộ kiến trúc đa dịch vụ trong tệp YAML duy nhất (docker-compose.prod.yml).",
            "Khởi chạy đồng loạt toàn hệ thống chỉ với một câu lệnh: docker compose -f docker-compose.prod.yml up -d.",
            "Kiểm soát thứ tự khởi động chuẩn xác: depends_on kết hợp healthcheck (chờ Backend sẵn sàng mới nạp Nginx và Frontend).",
        ],
        font_size=13, space_after=6
    )
    add_footer_badge(s6, 6)

    # =========================================================================
    # SLIDE 7: NGINX VÀ REVERSE PROXY (Mẫu trang 7 của thầy)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_bg(s7, COLOR_BG)
    add_header(s7, "Nginx và Reverse Proxy", "Cổng tiếp nhận duy nhất (Single Point of Entry), tối ưu hiệu năng và bảo mật SSL/TLS", "Hạ tầng Web & Định tuyến")

    # Đoạn dẫn
    tb_s7_desc = s7.shapes.add_textbox(Inches(0.8), Inches(1.85), Inches(11.7), Inches(0.9))
    p_7d = tb_s7_desc.text_frame.paragraphs[0]
    p_7d.line_spacing = 1.3
    r_7d = p_7d.add_run()
    r_7d.text = (
        "Nginx đóng vai trò trung tâm điều phối lưu lượng cho toàn bộ hệ thống FindWork: phục vụ bộ đệm tệp tĩnh Next.js, "
        "định tuyến thông minh tiền tố /api/ sang Spring Boot (cổng 8080 nội bộ), triệt tiêu lỗi CORS và tự động hóa chứng chỉ SSL."
    )
    r_7d.font.name = FONT_BODY
    r_7d.font.size = Pt(14)
    r_7d.font.color.rgb = COLOR_TEXT_PRIMARY

    cards_s7 = [
        (
            "1. Static File & Caching",
            COLOR_CYAN,
            [
                "Phục vụ trực tiếp các tài nguyên tĩnh (_next/static, css, hình ảnh, fonts) với hiệu năng cực cao.",
                "Tự động nén Gzip giúp giảm đến 70% dung lượng truyền tải qua mạng.",
                "Giữ thời gian tải trang đầu tiên (FCP) luôn dưới 2 giây.",
            ],
        ),
        (
            "2. Reverse Proxy & Routing /api",
            COLOR_GOLD,
            [
                "Định tuyến thông minh: Các request bắt đầu bằng /api/* được chuyển tiếp tới http://127.0.0.1:8080/api/.",
                "Gắn kèm đầy đủ header: X-Real-IP, X-Forwarded-For, X-Forwarded-Proto.",
                "Triệt tiêu hoàn toàn lỗi CORS vì Frontend và Backend cùng chung 1 domain.",
            ],
        ),
        (
            "3. SSL Let's Encrypt & Rate Limit",
            COLOR_GREEN,
            [
                "Tự động chuyển hướng HTTP (80) sang HTTPS (443) an toàn cho api.findworkvn.viuphuthien.id.vn.",
                "Container Certbot tự động kiểm tra và gia hạn chứng chỉ SSL mỗi 12 giờ.",
                "Giới hạn tần suất request (rate limiting) chống tấn công Brute-force & DDoS.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(cards_s7):
        x = 0.8 + i * 4.02
        add_shape_rect(s7, Inches(x), Inches(2.95), Inches(3.78), Inches(3.9), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

        tb_t = s7.shapes.add_textbox(Inches(x + 0.18), Inches(3.1), Inches(3.42), Inches(0.45))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16.5)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s7, Inches(x + 0.18), Inches(3.7), Inches(3.42), Inches(3.0),
                        items=bullets, font_size=12.5, space_after=8)
    add_footer_badge(s7, 7)

    # =========================================================================
    # SLIDE 8: HẠ TẦNG AWS EC2 / CLOUD VPS (Mẫu trang 8 của thầy)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_bg(s8, COLOR_BG)
    add_shape_rect(s8, Inches(0.6), Inches(0.5), Inches(12.13), Inches(6.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

    add_header(s8, "Hạ tầng AWS EC2 / Cloud VPS", "Máy chủ đám mây linh hoạt, mở rộng tốt, bảo mật đa tầng và tối ưu chi phí", "Hạ tầng Điện toán Đám mây")

    # Sơ đồ hạ tầng AWS EC2 góc phải trên
    add_shape_rect(s8, Inches(7.8), Inches(0.7), Inches(4.7), Inches(2.6), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s8, os.path.join(FIG_DIR, "hinh-03-aws-ec2.png"), 7.9, 0.78, 4.5, 2.44)

    cols_s8 = [
        (
            "Virtual Server (Ubuntu 24.04)",
            COLOR_CYAN,
            [
                "Triển khai trên Cloud VPS Ubuntu 24.04 LTS (cấu hình chuẩn tương đương AWS EC2 t3.small, IP: 138.2.109.17).",
                "Toàn quyền kiểm soát hệ điều hành, kernel cgroups/namespaces, Docker và ổ đĩa SSD.",
                "Cấu hình giới hạn RAM nghiêm ngặt: Backend tối đa 768MB, Frontend 512MB, tránh quá tải server.",
            ],
        ),
        (
            "Security Group & Firewall",
            COLOR_GOLD,
            [
                "Tường lửa ảo kiểm soát chặt chẽ lưu lượng Inbound/Outbound ở cấp độ instance.",
                "Chỉ mở các cổng công khai cần thiết: Port 80 (HTTP), 443 (HTTPS) và Port 22 (SSH quản trị).",
                "Đóng hoàn toàn cổng nội bộ: Port 8080 (Spring Boot) và Port 5432 (PostgreSQL) không lộ ra Internet.",
            ],
        ),
        (
            "Key Pair (Xác thực RSA)",
            COLOR_GREEN,
            [
                "Loại bỏ mật khẩu đăng nhập, sử dụng cặp khóa mã hóa RSA bất đối xứng (.key / .pem).",
                "Thiết lập quyền truy cập nghiêm ngặt bằng icacls trên Windows tránh cảnh báo bảo mật.",
                "Tích hợp an toàn vào GitHub Secrets (VPS_SSH_KEY) phục vụ quy trình CD tự động triển khai.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(cols_s8):
        x = 0.95 + i * 3.82
        tb_t = s8.shapes.add_textbox(Inches(x), Inches(3.5), Inches(3.55), Inches(0.45))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16.5)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s8, Inches(x), Inches(4.05), Inches(3.55), Inches(2.7),
                        items=bullets, font_size=12.2, space_after=7)
    add_footer_badge(s8, 8)

    # =========================================================================
    # SLIDE 9: CI/CD VỚI GITHUB ACTIONS (Mẫu trang 9 của thầy)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_bg(s9, COLOR_BG)
    add_header(s9, "CI/CD với GitHub Actions", "Tự động hóa toàn diện quy trình kiểm thử, quét bảo mật Trivy, đóng gói GHCR và SSH Deploy", "Tự động hóa Triển khai")

    # Sơ đồ Pipeline ở giữa
    add_shape_rect(s9, Inches(0.8), Inches(1.85), Inches(11.7), Inches(2.55), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s9, os.path.join(FIG_DIR, "hinh-04-cicd.png"), 0.95, 1.95, 11.4, 2.35)

    cards_s9 = [
        (
            "1. Tích hợp liên tục (CI - ci.yml)",
            COLOR_CYAN,
            [
                "Kích hoạt tự động khi Push hoặc tạo Pull Request.",
                "Backend: Biên dịch mã nguồn, kiểm tra package Maven với Java 21.",
                "Frontend: Chạy ESLint, kiểm tra kiểu tĩnh TypeScript (tsc --noEmit) và build thử Next.js.",
                "Security Scan: Quét tự động lỗ hổng bảo mật với Trivy Scanner.",
            ],
        ),
        (
            "2. Đóng gói & GHCR (deploy.yml)",
            COLOR_GOLD,
            [
                "Kích hoạt khi merge mã nguồn vào nhánh main.",
                "Sử dụng Docker Buildx với bộ đệm GitHub Actions Cache (type=gha) tăng tốc gấp 3 lần.",
                "Đóng gói và đẩy image lên GitHub Container Registry (ghcr.io) gắn nhãn commit SHA.",
            ],
        ),
        (
            "3. Triển khai SSH & Auto-Rollback",
            COLOR_GREEN,
            [
                "Kết nối VPS qua SSH bằng action appleboy/ssh-action cùng GitHub Secrets an toàn.",
                "Tự động kéo image mới, thực thi scripts/deploy.sh và kiểm tra endpoint /api/health.",
                "Tự động Rollback về image cũ nếu phát hiện container unhealthy trong 180 giây.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(cards_s9):
        x = 0.8 + i * 4.02
        add_shape_rect(s9, Inches(x), Inches(4.6), Inches(3.78), Inches(2.4), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

        tb_t = s9.shapes.add_textbox(Inches(x + 0.15), Inches(4.7), Inches(3.48), Inches(0.4))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(15)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s9, Inches(x + 0.15), Inches(5.15), Inches(3.48), Inches(1.75),
                        items=bullets, font_size=11.6, space_after=4, line_spacing=1.12)
    add_footer_badge(s9, 9)

    # =========================================================================
    # SLIDE 10: TRIỂN KHAI ỨNG DỤNG FULLSTACK FINDWORK (Mẫu trang 10 của thầy)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_bg(s10, COLOR_BG)
    add_shape_rect(s10, Inches(0.6), Inches(0.5), Inches(12.13), Inches(6.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

    add_header(s10, "Triển khai Ứng dụng Fullstack FindWork", "Giải quyết các thách thức kỹ thuật đặc thù của hệ thống tuyển dụng tích hợp AI", "Hiện thực hóa Hệ thống")

    cols_s10 = [
        (
            "Vấn đề Build-time Next.js",
            COLOR_CYAN,
            [
                "Biến môi trường công khai NEXT_PUBLIC_API_URL bắt buộc phải có giá trị lúc BUILD để nhúng vào bundle JS tải về trình duyệt.",
                "Giải pháp: Khai báo ARG trong Dockerfile và truyền giá trị thông qua build-args trong GitHub Actions.",
                "Tránh triệt để lỗi Frontend gọi sai địa chỉ API khi triển khai sang môi trường production.",
            ],
        ),
        (
            "3 Phân hệ & Trí tuệ Nhân tạo",
            COLOR_GOLD,
            [
                "Cổng Ứng viên: Tìm kiếm việc làm, tạo CV trực tuyến, công cụ AI tối ưu CV theo JD và luyện phỏng vấn.",
                "Cổng Nhà tuyển dụng (ATS): Đăng tin tuyển dụng, sàng lọc ứng viên Kanban, lịch phỏng vấn và xuất báo cáo.",
                "Cổng Quản trị (Admin): Quản lý tài khoản, doanh nghiệp, kiểm duyệt nội dung tin đăng.",
            ],
        ),
        (
            "Bảo mật & Tự phục hồi",
            COLOR_GREEN,
            [
                "Phân tách thông tin mật: JWT_SECRET, Database Password, Supabase Key, Gemini API Key nạp hoàn toàn qua file .env.",
                "Chính sách restart: unless-stopped giúp dịch vụ tự động khởi động lại sau sự cố.",
                "Thời gian hoàn tất cập nhật phiên bản mới chỉ dưới 2 phút, đảm bảo dịch vụ thông suốt.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(cols_s10):
        x = 0.95 + i * 3.82
        tb_t = s10.shapes.add_textbox(Inches(x), Inches(2.35), Inches(3.55), Inches(0.45))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(17)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s10, Inches(x), Inches(2.95), Inches(3.55), Inches(3.8),
                        items=bullets, font_size=12.5, space_after=8)
    add_footer_badge(s10, 10)

    # =========================================================================
    # SLIDE 11: KIẾN TRÚC BA TẦNG HỆ THỐNG FINDWORK (Mẫu trang 11 của thầy)
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_bg(s11, COLOR_BG)
    add_header(s11, "Kiến trúc ba tầng Hệ thống FindWork", "Mô hình kiến trúc 3 tầng chuẩn mực được container hóa hoàn toàn bằng Docker", "Thiết kế Kiến trúc")

    # Sơ đồ kiến trúc ở nửa trên
    add_shape_rect(s11, Inches(0.8), Inches(1.85), Inches(11.7), Inches(2.45), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s11, os.path.join(FIG_DIR, "hinh-05-kien-truc.png"), 0.95, 1.92, 11.4, 2.3)

    # 3 thẻ chi tiết ở nửa dưới
    tiers = [
        (
            "1. Tầng Trình bày (Frontend)",
            COLOR_CYAN,
            [
                "Next.js 16.4.2 (App Router), React 19, TypeScript, Tailwind CSS.",
                "Nginx Reverse Proxy: Tiếp nhận cổng 80/443, SSL Let's Encrypt và nén Gzip.",
                "Giao diện tối ưu trải nghiệm, hỗ trợ đa ngôn ngữ Anh – Việt.",
            ],
        ),
        (
            "2. Tầng Nghiệp vụ (Backend API)",
            COLOR_GOLD,
            [
                "Spring Boot 4.1.1 trên nền Java 21 OpenJDK, container findwork_backend.",
                "Bảo mật: Spring Security xác thực Stateless bằng JWT (JJWT) và BCrypt.",
                "Tích hợp trí tuệ nhân tạo: Google Gemini AI API hỗ trợ phân tích CV/JD.",
            ],
        ),
        (
            "3. Tầng CSDL & Lưu trữ",
            COLOR_GREEN,
            [
                "Cơ sở dữ liệu: PostgreSQL 16 Alpine tự host trong Docker (findwork-postgres).",
                "Lưu trữ bền vững: Docker Volume postgres_data gắn trực tiếp trên VPS.",
                "Lưu trữ tệp tin: Supabase Cloud Storage (bucket findwork-uploads).",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(tiers):
        x = 0.8 + i * 4.02
        add_shape_rect(s11, Inches(x), Inches(4.5), Inches(3.78), Inches(2.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

        tb_t = s11.shapes.add_textbox(Inches(x + 0.15), Inches(4.6), Inches(3.48), Inches(0.4))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(15.5)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s11, Inches(x + 0.15), Inches(5.05), Inches(3.48), Inches(1.85),
                        items=bullets, font_size=11.6, space_after=4, line_spacing=1.12)
    add_footer_badge(s11, 11)

    # =========================================================================
    # SLIDE 12: DEPLOYMENT STEPS – CÁC BƯỚC TRIỂN KHAI (Mẫu trang 12 của thầy)
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_bg(s12, COLOR_BG)
    add_shape_rect(s12, Inches(0.6), Inches(0.5), Inches(12.13), Inches(6.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

    add_header(s12, "Deployment Steps", "Quy trình triển khai chuẩn hóa trên máy chủ đám mây AWS EC2 / Cloud VPS", "Quy trình Vận hành")

    # Sơ đồ triển khai EC2 góc phải trên
    add_shape_rect(s12, Inches(7.8), Inches(0.7), Inches(4.7), Inches(2.6), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s12, os.path.join(FIG_DIR, "hinh-06-trien-khai.png"), 7.9, 0.78, 4.5, 2.44)

    steps_s12 = [
        (
            "1. Cấu hình VPS & Tên miền",
            COLOR_CYAN,
            [
                "Khởi tạo máy chủ Ubuntu 24.04 LTS, cấu hình Security Group mở cổng 22, 80, 443.",
                "Phân quyền khóa SSH trên Windows bằng icacls và kiểm tra kết nối dòng lệnh.",
                "Cấu hình bản ghi DNS tên miền api.findworkvn.viuphuthien.id.vn trỏ về IP máy chủ.",
            ],
        ),
        (
            "2. Cài đặt Docker & Môi trường",
            COLOR_GOLD,
            [
                "Cài đặt Docker Engine v28 và Docker Compose Plugin v2 từ kho chính thức.",
                "Tải mã nguồn về /home/ubuntu/find-work, thiết lập file biến môi trường .env.",
                "Khởi tạo mạng bridge findwork-net và volume lưu trữ postgres_data cho CSDL.",
            ],
        ),
        (
            "3. Khởi chạy & Kích hoạt CD",
            COLOR_GREEN,
            [
                "Khởi chạy hệ thống bằng lệnh: docker compose -f docker-compose.prod.yml up -d.",
                "Kiểm tra tính sẵn sàng của PostgreSQL: docker exec findwork-postgres psql -U findwork.",
                "Khai báo GitHub Secrets (VPS_HOST, VPS_SSH_KEY, DEPLOY_PATH) để tự động hóa CD.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(steps_s12):
        x = 0.95 + i * 3.82
        tb_t = s12.shapes.add_textbox(Inches(x), Inches(3.5), Inches(3.55), Inches(0.45))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16.5)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s12, Inches(x), Inches(4.05), Inches(3.55), Inches(2.7),
                        items=bullets, font_size=12.2, space_after=7)
    add_footer_badge(s12, 12)

    # =========================================================================
    # SLIDE 13: KẾT QUẢ THỰC NGHIỆM: GIAO DIỆN & CONTAINER (Chương 4 thực tế)
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    set_bg(s13, COLOR_BG)
    add_header(s13, "Kết quả Thực nghiệm: Giao diện & Container", "Minh chứng hoạt động thực tế trên máy chủ đám mây qua Nginx Reverse Proxy và SSL", "Kết quả Thực nghiệm")

    # 3 ảnh chụp giao diện thật ở hàng trên
    ui_cards = [
        ("Giao diện Trang chủ FindWork", os.path.join(FIG_DIR, "hinh-09-trang-chu.png")),
        ("Danh sách Việc làm (Dữ liệu từ API)", os.path.join(FIG_DIR, "hinh-10-viec-lam.png")),
        ("Trang Đăng nhập & Xác thực JWT", os.path.join(FIG_DIR, "hinh-11-dang-nhap.png")),
    ]
    for i, (cap, img_p) in enumerate(ui_cards):
        x = 0.8 + i * 4.02
        add_shape_rect(s13, Inches(x), Inches(1.85), Inches(3.78), Inches(2.55), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
        add_image_fitted(s13, img_p, x + 0.08, 1.92, 3.62, 2.05)
        tb_c = s13.shapes.add_textbox(Inches(x + 0.08), Inches(4.05), Inches(3.62), Inches(0.3))
        p_c = tb_c.text_frame.paragraphs[0]
        p_c.alignment = PP_ALIGN.CENTER
        r_c = p_c.add_run()
        r_c.text = cap
        r_c.font.name = FONT_BODY
        r_c.font.size = Pt(11)
        r_c.font.bold = True
        r_c.font.color.rgb = COLOR_CYAN

    # Hàng dưới: Bảng trạng thái 5 container + Kết quả kiểm tra API & Database
    add_shape_rect(s13, Inches(0.8), Inches(4.55), Inches(6.5), Inches(2.55), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    tb_tb_t = s13.shapes.add_textbox(Inches(1.0), Inches(4.65), Inches(6.1), Inches(0.35))
    p_tbt = tb_tb_t.text_frame.paragraphs[0]
    r_tbt = p_tbt.add_run()
    r_tbt.text = "Trạng thái các Container trên Máy chủ (docker compose ps)"
    r_tbt.font.name = FONT_BODY
    r_tbt.font.size = Pt(13.5)
    r_tbt.font.bold = True
    r_tbt.font.color.rgb = COLOR_GOLD

    rows_data = [
        ["Tên Container", "Dịch vụ", "Cổng kết nối", "Trạng thái"],
        ["findwork_nginx", "Reverse Proxy (Nginx)", "0.0.0.0:80, 443", "Up (healthy)"],
        ["findwork_backend", "Spring Boot 4 API", "8080/tcp (nội bộ)", "Up (healthy)"],
        ["findwork_frontend", "Next.js 16 App", "3000/tcp (nội bộ)", "Up (healthy)"],
        ["findwork-postgres", "PostgreSQL 16", "5432/tcp (nội bộ)", "Up (healthy)"],
        ["findwork_certbot", "SSL Certbot Renewal", "Chu kỳ 12h", "Up (running)"],
    ]
    tbl_shape = s13.shapes.add_table(len(rows_data), 4, Inches(1.0), Inches(5.05), Inches(6.1), Inches(1.9))
    tbl = tbl_shape.table
    col_w = [Inches(1.65), Inches(1.75), Inches(1.45), Inches(1.25)]
    for ci, w in enumerate(col_w):
        tbl.columns[ci].width = w
    for ri, row in enumerate(rows_data):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(28, 42, 68) if ri == 0 else RGBColor(14, 20, 36)
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT
            r = p.add_run()
            r.text = val
            r.font.name = FONT_BODY
            r.font.size = Pt(10)
            r.font.bold = ri == 0 or ci == 3
            r.font.color.rgb = COLOR_GREEN if (ri > 0 and ci == 3) else COLOR_WHITE

    # Khung phải dưới: Kiểm tra API & PostgreSQL
    add_shape_rect(s13, Inches(7.5), Inches(4.55), Inches(5.0), Inches(2.55), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)
    tb_api_t = s13.shapes.add_textbox(Inches(7.7), Inches(4.65), Inches(4.6), Inches(0.35))
    p_apit = tb_api_t.text_frame.paragraphs[0]
    r_apit = p_apit.add_run()
    r_apit.text = "Kiểm thử API & Cơ sở dữ liệu PostgreSQL"
    r_apit.font.name = FONT_BODY
    r_apit.font.size = Pt(13.5)
    r_apit.font.bold = True
    r_apit.font.color.rgb = COLOR_CYAN

    add_bullet_list(
        s13, Inches(7.7), Inches(5.05), Inches(4.6), Inches(1.95),
        items=[
            "GET /api/health: Phản hồi HTTP 200 OK với {\"status\":\"UP\",\"database\":\"UP\"}.",
            "GET /api/public/jobs: Phản hồi JSON danh sách việc làm thực tế, độ trễ 45ms – 180ms.",
            "Bảo mật JWT: Chặn chính xác các request thiếu xác thực vào /api/admin/* với mã HTTP 401.",
            "PostgreSQL 16: Khởi tạo đầy đủ schema, lưu bền vững trên Docker Volume postgres_data.",
        ],
        font_size=11.5, space_after=4, line_spacing=1.12
    )
    add_footer_badge(s13, 13)

    # =========================================================================
    # SLIDE 14: KẾT QUẢ CI/CD & ĐIỂM MẠNH CỦA DỰ ÁN (Mẫu trang 13 của thầy)
    # =========================================================================
    s14 = prs.slides.add_slide(blank_layout)
    set_bg(s14, COLOR_BG)
    add_shape_rect(s14, Inches(0.6), Inches(0.5), Inches(12.13), Inches(6.5), COLOR_CARD_DARK, rounded=True, border_color=COLOR_CARD_BORDER)

    add_header(s14, "Kết quả CI/CD & Điểm Mạnh của Dự Án", "Minh chứng tự động hóa thực tế trên GitHub Actions và đánh giá tổng kết dự án", "Đánh giá & Tổng kết")

    # Nửa trên: Ảnh thật GitHub Actions 6/6 checks pass + Thông số thời gian
    gh_img_p = os.path.join(FIG_DIR, "hinh-12-github-actions.png")
    add_shape_rect(s14, Inches(0.95), Inches(1.9), Inches(6.1), Inches(2.55), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
    add_image_fitted(s14, gh_img_p, 1.03, 1.95, 5.94, 2.45)

    add_shape_rect(s14, Inches(7.25), Inches(1.9), Inches(5.15), Inches(2.55), COLOR_CARD_INNER, rounded=True, border_color=COLOR_CARD_BORDER)
    tb_gh_t = s14.shapes.add_textbox(Inches(7.45), Inches(2.0), Inches(4.75), Inches(0.35))
    p_ght = tb_gh_t.text_frame.paragraphs[0]
    r_ght = p_ght.add_run()
    r_ght.text = "100% Pipeline Checks Passed (6/6 Jobs)"
    r_ght.font.name = FONT_BODY
    r_ght.font.size = Pt(15)
    r_ght.font.bold = True
    r_ght.font.color.rgb = COLOR_GREEN

    add_bullet_list(
        s14, Inches(7.45), Inches(2.4), Inches(4.75), Inches(1.95),
        items=[
            "CI / Backend (Maven build & compile): Hoàn thành trong 29 giây.",
            "CI / Frontend (ESLint, Typecheck, Build Next.js): 1 phút.",
            "CI / Docker Test & Quét an ninh Trivy: 24 giây & 22 giây.",
            "CD / Build & Push images lên GHCR: 38 giây.",
            "CD / SSH Deploy lên VPS qua SSH: 1 phút.",
            "➡ Tổng thời gian tự động triển khai: ~1 phút 38 giây.",
        ],
        font_size=11.6, space_after=3, line_spacing=1.12
    )

    # Nửa dưới: 3 cột Điểm Mạnh & Hướng phát triển (Chuẩn mẫu trang 13)
    strengths_v2 = [
        (
            "Tự động hóa 100%",
            COLOR_CYAN,
            [
                "Tự động khép kín từ kiểm tra mã nguồn, quét an ninh Trivy đến đóng gói GHCR và SSH deploy.",
                "Cơ chế tự phục hồi (Self-healing) và tự động Rollback về phiên bản ổn định khi có sự cố.",
            ],
        ),
        (
            "Môi trường đồng nhất",
            COLOR_GOLD,
            [
                "Loại bỏ triệt để xung đột môi trường giữa Development, Testing và Production nhờ Docker.",
                "Bảo mật đa tầng: Non-root container, mạng nội bộ findwork-net, SSL Let's Encrypt và GitHub Secrets.",
            ],
        ),
        (
            "Dễ bảo trì & Mở rộng",
            COLOR_GREEN,
            [
                "Cấu hình dưới dạng mã (IaC), dễ dàng tái lập toàn bộ hệ sinh thái trên máy chủ mới chỉ với vài lệnh.",
                "Định hướng mở rộng: Nâng cấp Kubernetes (K8s), bổ sung Logging tập trung (Loki) và Alert Telegram.",
            ],
        ),
    ]
    for i, (title, col, bullets) in enumerate(strengths_v2):
        x = 0.95 + i * 3.82
        tb_t = s14.shapes.add_textbox(Inches(x), Inches(4.6), Inches(3.6), Inches(0.4))
        p_t = tb_t.text_frame.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(16)
        r_t.font.bold = True
        r_t.font.color.rgb = col

        add_bullet_list(s14, Inches(x), Inches(5.05), Inches(3.6), Inches(1.8),
                        items=bullets, font_size=11.8, space_after=5)
    add_footer_badge(s14, 14)

    # =========================================================================
    # SLIDE 15: CẢM ƠN (Mẫu trang 14 của thầy)
    # =========================================================================
    s15 = prs.slides.add_slide(blank_layout)
    set_bg(s15, COLOR_BG)

    add_shape_rect(s15, Inches(0), Inches(0), Inches(5.6), Inches(7.5), COLOR_BLUE_PANEL, rounded=False)
    ty_img_p = os.path.join(ASSET_DIR, "thankyou_left.png")
    if os.path.exists(ty_img_p):
        add_image_fitted(s15, ty_img_p, 0.7, 0.5, 4.2, 6.5)

    tb_ty = s15.shapes.add_textbox(Inches(6.4), Inches(1.7), Inches(6.3), Inches(1.3))
    p_ty = tb_ty.text_frame.paragraphs[0]
    r_ty = p_ty.add_run()
    r_ty.text = "Cảm ơn"
    r_ty.font.name = FONT_TITLE
    r_ty.font.size = Pt(72)
    r_ty.font.bold = True
    r_ty.font.color.rgb = COLOR_WHITE

    tb_ty_sub = s15.shapes.add_textbox(Inches(6.45), Inches(3.2), Inches(6.2), Inches(0.8))
    p_tys = tb_ty_sub.text_frame.paragraphs[0]
    p_tys.line_spacing = 1.3
    r_tys = p_tys.add_run()
    r_tys.text = "Cảm ơn Thầy và các bạn đã chú ý lắng nghe!\nNhóm rất mong nhận được ý kiến đóng góp của Thầy."
    r_tys.font.name = FONT_BODY
    r_tys.font.size = Pt(16.5)
    r_tys.font.color.rgb = COLOR_CYAN

    add_bullet_list(
        s15, Inches(6.45), Inches(4.35), Inches(6.2), Inches(2.4),
        items=[
            "Đề tài: Triển khai Hệ thống Web Fullstack trên AWS EC2 bằng Docker và CI/CD",
            "Dự án: Nền tảng tuyển dụng tích hợp AI – FindWork",
            "GVHD: ThS. Nguyễn Hoàng Anh Vũ",
            "Nhóm thực hiện: Phan Thanh Huy (105307) – Rmah Viu (106018) – Nguyễn Thanh Phước (106020)",
            "Lớp: ST23D – Khoa Công nghệ Thông tin, Trường Đại học Đông Á",
        ],
        font_size=13.5, space_after=6
    )

    prs.save(OUT_PPTX_LOCAL)
    prs.save(OUT_PPTX_DOWNLOADS)
    print("Exported PPTX to:", OUT_PPTX_LOCAL)
    print("Exported PPTX to:", OUT_PPTX_DOWNLOADS)


if __name__ == "__main__":
    build_slides()
