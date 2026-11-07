package com.jobportal.backend.service;

import com.jobportal.backend.entity.Cv;

public interface CvPdfService {

    /**
     * Kết xuất CV thành PDF (A4) với font Noto Sans hỗ trợ tiếng Việt.
     */
    byte[] render(Cv cv);
}
