"""Ghép nội dung và xuất báo cáo Word cho đồ án DevOps FindWork.

Chạy:  python build_report.py
Kết quả: BaoCao_DevOps_FindWork.docx
"""

from __future__ import annotations

import io
import os
import sys

if sys.stdout and hasattr(sys.stdout, "buffer"):
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
    except Exception:
        pass

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor

import report_part1
import report_part2
import report_part3
from report_lib import BLUE, GREY, Report

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "BaoCao_DevOps_FindWork.docx")


def cover(r: Report):
    doc = r.doc

    def line(text, size=13, bold=False, color=None, space_before=0, space_after=0,
             italic=False, caps=False):
        par = doc.add_paragraph()
        par.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pf = par.paragraph_format
        pf.first_line_indent = Cm(0)
        pf.left_indent = Cm(0)
        pf.space_before = Pt(space_before)
        pf.space_after = Pt(space_after)
        pf.line_spacing = 1.2
        run = par.add_run(text.upper() if caps else text)
        run.font.name = "Times New Roman"
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.italic = italic
        if color is not None:
            run.font.color.rgb = color
        return par

    line("TRƯỜNG ĐẠI HỌC ĐÔNG Á", size=15, bold=True, space_before=6)
    line("KHOA CÔNG NGHỆ THÔNG TIN", size=14, bold=True, space_after=18)

    line("─────────  ❖  ─────────", size=13, color=GREY, space_after=30)

    line("BÁO CÁO KẾT THÚC MÔN", size=20, bold=True, space_after=6)
    line("DEVOPS", size=30, bold=True, color=BLUE, space_after=26)

    line("TÊN ĐỀ TÀI:", size=13, bold=True, space_after=8)
    line("Triển khai Hệ thống Web Fullstack FindWork", size=17, bold=True, space_after=2)
    line("trên AWS EC2 bằng Docker và CI/CD", size=17, bold=True, space_after=28)

    line("─────────  ❖  ─────────", size=13, color=GREY, space_after=24)

    # Bảng thông tin sinh viên / GVHD
    table = doc.add_table(rows=0, cols=2)
    table.alignment = 1  # center
    table.autofit = False
    rows = [
        ("GVHD:", "ThS. Nguyễn Hoàng Anh Vũ"),
        ("Họ và tên:", "[Họ và tên sinh viên]"),
        ("MSSV:", "[MSSV]"),
        ("Lớp:", "ST22C"),
    ]
    for label, value in rows:
        row = table.add_row()
        for idx, text in enumerate((label, value)):
            cell = row.cells[idx]
            cell.width = Cm(3.6) if idx == 0 else Cm(8.6)
            par = cell.paragraphs[0]
            par.paragraph_format.first_line_indent = Cm(0)
            par.paragraph_format.space_after = Pt(4)
            par.paragraph_format.line_spacing = 1.15
            par.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = par.add_run(text)
            run.font.name = "Times New Roman"
            run.font.size = Pt(13)
            run.font.bold = idx == 0

    line("", size=10, space_before=26)
    line("Đà Nẵng, tháng 11 năm 2026", size=13, italic=True, space_before=30)


def front_matter(r: Report):
    r.h1("MỤC LỤC")
    r.p(
        "Mục lục dưới đây được tạo bằng trường tự động của Word. Sau khi mở tệp, nhấn chuột phải vào "
        "mục lục và chọn Update Field → Update entire table để cập nhật số trang.",
        indent=False,
        italic=True,
        size=11.5,
        color=GREY,
    )
    r.toc()

    r.h1("DANH MỤC HÌNH ẢNH")
    r.p(
        "Danh mục hình được tạo từ các caption đánh số tự động. Cập nhật tương tự mục lục.",
        indent=False,
        italic=True,
        size=11.5,
        color=GREY,
    )
    r.list_of_figures()

    r.h1("DANH MỤC TỪ VIẾT TẮT")
    r.table(
        ["Từ viết tắt", "Tiếng Anh", "Tiếng Việt"],
        [
            ["API", "Application Programming Interface", "Giao diện lập trình ứng dụng"],
            ["ATS", "Applicant Tracking System", "Hệ thống quản lý ứng viên"],
            ["CD", "Continuous Delivery / Deployment", "Chuyển giao / triển khai liên tục"],
            ["CI", "Continuous Integration", "Tích hợp liên tục"],
            ["CORS", "Cross-Origin Resource Sharing", "Chia sẻ tài nguyên khác nguồn"],
            ["CRUD", "Create, Read, Update, Delete", "Tạo, đọc, sửa, xóa"],
            ["CV", "Curriculum Vitae", "Sơ yếu lý lịch"],
            ["DNS", "Domain Name System", "Hệ thống phân giải tên miền"],
            ["EC2", "Elastic Compute Cloud", "Dịch vụ máy chủ ảo của AWS"],
            ["GHCR", "GitHub Container Registry", "Kho image container của GitHub"],
            ["HTTPS", "Hypertext Transfer Protocol Secure", "Giao thức truyền siêu văn bản bảo mật"],
            ["JDBC", "Java Database Connectivity", "Kết nối cơ sở dữ liệu Java"],
            ["JPA", "Java Persistence API", "Giao diện ánh xạ quan hệ đối tượng"],
            ["JWT", "JSON Web Token", "Thẻ xác thực dạng JSON"],
            ["ORM", "Object-Relational Mapping", "Ánh xạ quan hệ đối tượng"],
            ["REST", "Representational State Transfer", "Kiến trúc dịch vụ web"],
            ["SPA", "Single Page Application", "Ứng dụng một trang"],
            ["SSE", "Server-Sent Events", "Sự kiện do máy chủ gửi"],
            ["SSH", "Secure Shell", "Giao thức truy cập từ xa bảo mật"],
            ["TLS", "Transport Layer Security", "Bảo mật tầng truyền tải"],
            ["VM", "Virtual Machine", "Máy ảo"],
        ],
        widths=[3.2, 6.6, 6.4],
        font_size=11,
    )


def main():
    r = Report()
    cover(r)
    front_matter(r)
    report_part1.build(r)
    report_part2.build(r)
    report_part3.build(r)
    r.save(OUT)
    print("Đã tạo:", OUT)
    print("Số đoạn:", len(r.doc.paragraphs), "| Số bảng:", len(r.doc.tables))


if __name__ == "__main__":
    main()
