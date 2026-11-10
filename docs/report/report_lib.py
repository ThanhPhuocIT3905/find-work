"""Thư viện dựng báo cáo Word (python-docx) cho đồ án DevOps FindWork."""

from __future__ import annotations

import os

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

FONT = "Times New Roman"
CODE_FONT = "Consolas"
BLUE = RGBColor(0x1F, 0x4E, 0x79)
DARK = RGBColor(0x1A, 0x1A, 0x1A)
GREY = RGBColor(0x59, 0x59, 0x59)

HERE = os.path.dirname(os.path.abspath(__file__))
FIG = os.path.join(HERE, "figures")


# --------------------------------------------------------------------------
# Low-level XML helpers
# --------------------------------------------------------------------------
def _set_cell_shading(cell, hex_color: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tc_pr.append(shd)


def _set_paragraph_shading(paragraph, hex_color: str):
    p_pr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    p_pr.append(shd)


def _set_cell_margins(cell, top=60, start=90, bottom=60, end=90):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    mar = OxmlElement("w:tcMar")
    for tag, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = OxmlElement(f"w:{tag}")
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")
        mar.append(node)
    tc_pr.append(mar)


def _add_field(paragraph, instr: str, placeholder: str = ""):
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = instr
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr_text)
    run._r.append(fld_sep)
    if placeholder:
        placeholder_run = paragraph.add_run(placeholder)
        placeholder_run.font.name = FONT
        placeholder_run.font.size = Pt(12)
    run._r.append(fld_end)


def _seq_field(paragraph, identifier: str):
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = f" SEQ {identifier} \\* ARABIC "
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "1"
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr_text)
    run._r.append(fld_sep)
    run._r.append(placeholder)
    run._r.append(fld_end)


# --------------------------------------------------------------------------
# Document builder
# --------------------------------------------------------------------------
class Report:
    def __init__(self):
        self.doc = Document()
        self._setup_page()
        self._setup_styles()
        self._setup_header_footer()

    # ---------- setup ----------
    def _setup_page(self):
        section = self.doc.sections[0]
        section.page_width = Cm(21)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.2)
        section.left_margin = Cm(3.0)
        section.right_margin = Cm(2.0)
        section.different_first_page_header_footer = True

    def _setup_styles(self):
        styles = self.doc.styles

        normal = styles["Normal"]
        normal.font.name = FONT
        normal.font.size = Pt(13)
        normal.font.color.rgb = DARK
        normal._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
        pf = normal.paragraph_format
        pf.line_spacing = 1.5
        pf.space_after = Pt(6)
        pf.space_before = Pt(0)
        pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pf.first_line_indent = Cm(1.0)

        for name, size, color, before, after, italic in (
            ("Heading 1", 16, BLUE, 18, 12, False),
            ("Heading 2", 14, BLUE, 14, 8, False),
            ("Heading 3", 13, DARK, 10, 6, False),
        ):
            style = styles[name]
            style.font.name = FONT
            style.font.size = Pt(size)
            style.font.bold = True
            style.font.italic = italic
            style.font.color.rgb = color
            style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
            style.paragraph_format.space_before = Pt(before)
            style.paragraph_format.space_after = Pt(after)
            style.paragraph_format.line_spacing = 1.3
            style.paragraph_format.keep_with_next = True
            style.paragraph_format.first_line_indent = Cm(0)
            style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT

        caption = styles["Caption"]
        caption.font.name = FONT
        caption.font.size = Pt(12)
        caption.font.italic = True
        caption.font.color.rgb = GREY
        caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption.paragraph_format.space_before = Pt(4)
        caption.paragraph_format.space_after = Pt(10)
        caption.paragraph_format.line_spacing = 1.15
        caption.paragraph_format.first_line_indent = Cm(0)

    def _setup_header_footer(self):
        section = self.doc.sections[0]
        header = section.header
        p = header.paragraphs[0]
        p.text = "Báo cáo DevOps – Hệ thống FindWork"
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for run in p.runs:
            run.font.name = FONT
            run.font.size = Pt(9)
            run.font.color.rgb = GREY
            run.font.italic = True

        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = fp.add_run("Trang ")
        run.font.name = FONT
        run.font.size = Pt(10)
        _add_field(fp, " PAGE ", "1")

    # ---------- text ----------
    def h1(self, text: str, page_break: bool = True):
        if page_break:
            self.doc.add_page_break()
        return self.doc.add_heading(text, level=1)

    def h2(self, text: str):
        return self.doc.add_heading(text, level=2)

    def h3(self, text: str):
        return self.doc.add_heading(text, level=3)

    def p(self, text: str, bold: bool = False, italic: bool = False, align=None,
          indent: bool = True, size: float = 13, space_after: float = 6,
          color: RGBColor | None = None):
        par = self.doc.add_paragraph()
        run = par.add_run(text)
        run.font.name = FONT
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.italic = italic
        if color is not None:
            run.font.color.rgb = color
        par.paragraph_format.first_line_indent = Cm(1.0) if indent else Cm(0)
        par.paragraph_format.space_after = Pt(space_after)
        if align is not None:
            par.alignment = align
        return par

    def lead(self, label: str, text: str):
        par = self.doc.add_paragraph()
        run = par.add_run(label)
        run.font.name = FONT
        run.font.size = Pt(13)
        run.font.bold = True
        run2 = par.add_run(text)
        run2.font.name = FONT
        run2.font.size = Pt(13)
        return par

    def bullets(self, items, numbered: bool = False, indent_cm: float = 1.0):
        style = "List Number" if numbered else "List Bullet"
        for item in items:
            par = self.doc.add_paragraph(style=style)
            run = par.add_run(item)
            run.font.name = FONT
            run.font.size = Pt(13)
            par.paragraph_format.line_spacing = 1.4
            par.paragraph_format.space_after = Pt(2)
            par.paragraph_format.left_indent = Cm(indent_cm)
            par.paragraph_format.first_line_indent = Cm(-0.5)
            par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    def code(self, text: str, caption: str | None = None):
        par = self.doc.add_paragraph()
        par.paragraph_format.left_indent = Cm(0.6)
        par.paragraph_format.right_indent = Cm(0.2)
        par.paragraph_format.space_before = Pt(4)
        par.paragraph_format.space_after = Pt(8)
        par.paragraph_format.line_spacing = 1.0
        par.paragraph_format.first_line_indent = Cm(0)
        par.alignment = WD_ALIGN_PARAGRAPH.LEFT
        _set_paragraph_shading(par, "F2F2F2")
        lines = text.rstrip("\n").split("\n")
        for i, line in enumerate(lines):
            run = par.add_run(line)
            run.font.name = CODE_FONT
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(0x1A, 0x1A, 0x1A)
            run._element.rPr.rFonts.set(qn("w:eastAsia"), CODE_FONT)
            if i < len(lines) - 1:
                run.add_break(WD_BREAK.LINE)
        if caption:
            self.caption(caption, kind="Code", seq=False)
        return par

    # ---------- figures & tables ----------
    def figure(self, filename: str, caption: str, width_cm: float = 15.5):
        path = os.path.join(FIG, filename)
        par = self.doc.add_paragraph()
        par.alignment = WD_ALIGN_PARAGRAPH.CENTER
        par.paragraph_format.space_before = Pt(6)
        par.paragraph_format.space_after = Pt(2)
        par.paragraph_format.first_line_indent = Cm(0)
        par.paragraph_format.keep_with_next = True
        run = par.add_run()
        run.add_picture(path, width=Cm(width_cm))
        self.caption(caption, kind="Hình")

    def caption(self, text: str, kind: str = "Hình", seq: bool = True):
        par = self.doc.add_paragraph(style="Caption")
        if seq:
            label = par.add_run(f"{kind} ")
            label.font.name = FONT
            label.font.size = Pt(12)
            label.font.italic = True
            _seq_field(par, kind)
            dot = par.add_run(". ")
            dot.font.name = FONT
            dot.font.size = Pt(12)
            dot.font.italic = True
        run = par.add_run(text)
        run.font.name = FONT
        run.font.size = Pt(12)
        run.font.italic = True
        return par

    def table(self, headers, rows, widths=None, caption: str | None = None,
              font_size: float = 11.5, header_fill: str = "1F4E79"):
        table = self.doc.add_table(rows=1, cols=len(headers))
        table.style = "Table Grid"
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        if widths is None:
            widths = [16.0 / len(headers)] * len(headers)

        hdr = table.rows[0]
        for idx, text in enumerate(headers):
            cell = hdr.cells[idx]
            cell.width = Cm(widths[idx])
            cell.text = ""
            par = cell.paragraphs[0]
            par.alignment = WD_ALIGN_PARAGRAPH.CENTER
            par.paragraph_format.space_after = Pt(0)
            par.paragraph_format.first_line_indent = Cm(0)
            run = par.add_run(str(text))
            run.font.name = FONT
            run.font.size = Pt(font_size)
            run.font.bold = True
            run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            _set_cell_shading(cell, header_fill)
            _set_cell_margins(cell)
        # repeat header row
        tr_pr = hdr._tr.get_or_add_trPr()
        tbl_header = OxmlElement("w:tblHeader")
        tbl_header.set(qn("w:val"), "true")
        tr_pr.append(tbl_header)

        for row_data in rows:
            row = table.add_row()
            for idx, value in enumerate(row_data):
                cell = row.cells[idx]
                cell.width = Cm(widths[idx])
                cell.text = ""
                par = cell.paragraphs[0]
                par.paragraph_format.space_after = Pt(0)
                par.paragraph_format.line_spacing = 1.15
                par.paragraph_format.first_line_indent = Cm(0)
                par.alignment = WD_ALIGN_PARAGRAPH.LEFT if idx > 0 else WD_ALIGN_PARAGRAPH.CENTER
                run = par.add_run(str(value))
                run.font.name = FONT
                run.font.size = Pt(font_size)
                _set_cell_margins(cell)
        if caption:
            self.caption(caption, kind="Bảng")
        return table

    def toc(self):
        par = self.doc.add_paragraph()
        par.paragraph_format.first_line_indent = Cm(0)
        _add_field(par, ' TOC \\o "1-3" \\h \\z \\u ', "")
        note = self.doc.add_paragraph()
        note.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = note.add_run("(Trong Word: chuột phải vào mục lục → Update Field → Update entire table)")
        run.font.name = FONT
        run.font.size = Pt(10)
        run.font.italic = True
        run.font.color.rgb = GREY

    def list_of_figures(self):
        par = self.doc.add_paragraph()
        par.paragraph_format.first_line_indent = Cm(0)
        _add_field(par, ' TOC \\h \\z \\c "Hình" ', "")
        note = self.doc.add_paragraph()
        note.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = note.add_run("(Cập nhật tương tự mục lục để hiển thị danh mục hình)")
        run.font.name = FONT
        run.font.size = Pt(10)
        run.font.italic = True
        run.font.color.rgb = GREY

    def page_break(self):
        self.doc.add_page_break()

    def save(self, path: str):
        self.doc.save(path)
