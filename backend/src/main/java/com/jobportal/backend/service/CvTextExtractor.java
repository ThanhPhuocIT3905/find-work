package com.jobportal.backend.service;

import com.jobportal.backend.dto.response.CvExtractResponse;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.IBodyElement;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Trích xuất văn bản thuần từ file CV người dùng tải lên để đưa vào các tính năng AI.
 * Hỗ trợ PDF, DOCX và TXT/MD. Không lưu file gốc — chỉ dùng nội dung trong request.
 */
@Service
@Slf4j
public class CvTextExtractor {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final int MAX_TEXT_LENGTH = 60_000;

    public CvExtractResponse extract(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn file CV cần phân tích.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File CV vượt quá dung lượng cho phép (tối đa 10MB).");
        }

        String fileName = StringUtils.hasText(file.getOriginalFilename())
                ? file.getOriginalFilename().trim()
                : "cv";
        String format = extension(fileName);

        String raw = switch (format) {
            case "pdf" -> fromPdf(file);
            case "docx" -> fromDocx(file);
            case "txt", "text", "md" -> fromText(file);
            case "doc" -> throw new IllegalArgumentException(
                    "Định dạng .doc cũ chưa được hỗ trợ. Vui lòng lưu lại thành .docx hoặc PDF.");
            default -> throw new IllegalArgumentException(
                    "Chỉ hỗ trợ file PDF, DOCX hoặc TXT. Vui lòng kiểm tra lại định dạng file.");
        };

        String text = clean(raw);
        if (!StringUtils.hasText(text)) {
            throw new IllegalArgumentException(
                    "Không đọc được nội dung từ file. File có thể là ảnh scan hoặc đang được bảo vệ.");
        }
        if (text.length() > MAX_TEXT_LENGTH) {
            text = text.substring(0, MAX_TEXT_LENGTH);
        }
        return new CvExtractResponse(fileName, format, text.length(), text);
    }

    private String fromPdf(MultipartFile file) {
        try (InputStream input = file.getInputStream();
             PDDocument document = PDDocument.load(input)) {
            if (document.isEncrypted()) {
                throw new IllegalArgumentException(
                        "File PDF đang được bảo vệ bằng mật khẩu. Vui lòng bỏ mật khẩu trước khi tải lên.");
            }
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        } catch (IllegalArgumentException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Không đọc được PDF: {}", ex.getMessage());
            throw new IllegalArgumentException("Không đọc được file PDF. Vui lòng thử file khác.");
        }
    }

    private String fromDocx(MultipartFile file) {
        try (InputStream input = file.getInputStream();
             XWPFDocument document = new XWPFDocument(input)) {
            StringBuilder sb = new StringBuilder();
            for (IBodyElement element : document.getBodyElements()) {
                if (element instanceof XWPFParagraph paragraph) {
                    String line = paragraph.getText();
                    if (StringUtils.hasText(line)) {
                        sb.append(line.trim()).append('\n');
                    }
                } else if (element instanceof XWPFTable table) {
                    for (XWPFTableRow row : table.getRows()) {
                        StringBuilder rowText = new StringBuilder();
                        for (XWPFTableCell cell : row.getTableCells()) {
                            String cellText = cell.getText();
                            if (StringUtils.hasText(cellText)) {
                                if (!rowText.isEmpty()) {
                                    rowText.append(" | ");
                                }
                                rowText.append(cellText.trim().replaceAll("\\s+", " "));
                            }
                        }
                        if (!rowText.isEmpty()) {
                            sb.append(rowText).append('\n');
                        }
                    }
                }
            }
            return sb.toString();
        } catch (Exception ex) {
            log.warn("Không đọc được DOCX: {}", ex.getMessage());
            throw new IllegalArgumentException("Không đọc được file DOCX. Vui lòng thử file khác.");
        }
    }

    private String fromText(MultipartFile file) {
        try {
            String text = new String(file.getBytes(), StandardCharsets.UTF_8);
            if (!text.isEmpty() && text.charAt(0) == '\uFEFF') {
                text = text.substring(1);
            }
            return text;
        } catch (Exception ex) {
            log.warn("Không đọc được file text: {}", ex.getMessage());
            throw new IllegalArgumentException("Không đọc được file văn bản. Vui lòng thử file khác.");
        }
    }

    private String extension(String fileName) {
        int dot = fileName.lastIndexOf('.');
        if (dot < 0 || dot == fileName.length() - 1) {
            return "";
        }
        return fileName.substring(dot + 1).toLowerCase();
    }

    private String clean(String value) {
        if (value == null) {
            return "";
        }
        String normalized = value.replace("\r\n", "\n").replace('\r', '\n');
        StringBuilder sb = new StringBuilder(normalized.length());
        int blankLines = 0;
        for (String line : normalized.split("\n", -1)) {
            String trimmed = line.stripTrailing();
            if (trimmed.isBlank()) {
                blankLines++;
                if (blankLines > 1) {
                    continue;
                }
                sb.append('\n');
            } else {
                blankLines = 0;
                sb.append(trimmed).append('\n');
            }
        }
        return sb.toString().trim();
    }
}
