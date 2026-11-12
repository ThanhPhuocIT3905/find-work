"""Nội dung báo cáo - Phần 3: Chương 4, Chương 5 và Tài liệu tham khảo.
Chuẩn hóa theo cấu trúc mẫu báo cáo của giảng viên.
"""

from __future__ import annotations

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt


def build(r):
    # ==================================================================
    # CHƯƠNG 4
    # ==================================================================
    r.h1("CHƯƠNG 4. KẾT QUẢ THỰC NGHIỆM VÀ ĐÁNH GIÁ")

    r.p(
        "Chương này trình bày toàn bộ kết quả thực nghiệm đạt được sau khi triển khai hệ thống FindWork "
        "trên hạ tầng máy chủ đám mây Cloud VPS Linux (Ubuntu 24.04 LTS, cấu hình tương đương AWS EC2). "
        "Các kết quả bao gồm: kiểm chứng giao diện người dùng qua Reverse Proxy, kiểm thử hoạt động của "
        "Backend API, xác thực cơ sở dữ liệu PostgreSQL, trạng thái các Docker container và kết quả "
        "thực thi tự động của đường ống CI/CD GitHub Actions."
    )

    # 4.1
    r.h2("4.1. Giao diện Frontend sau khi triển khai")
    r.p(
        "Khi người dùng truy cập vào hệ thống thông qua tên miền và giao thức bảo mật HTTPS, Nginx Reverse "
        "Proxy phục vụ các tệp giao diện Next.js nhanh chóng, đầy đủ thành phần và hoạt động ổn định. "
        "Dưới đây là hình ảnh chụp trực tiếp từ hệ thống đang vận hành thực tế:"
    )
    r.figure("hinh-09-trang-chu.png", "Giao diện trang chủ FindWork sau khi triển khai", width_cm=14.5)
    r.p(
        "Trang chủ hiển thị chính xác toàn bộ thành phần: thanh điều hướng, công cụ tìm kiếm việc làm, "
        "danh mục nghề nghiệp nổi bật và các tài nguyên tĩnh (CSS, hình ảnh, icon) được nạp trơn tru."
    )
    r.figure("hinh-10-viec-lam.png", "Giao diện trang danh sách việc làm với dữ liệu thực tế từ API", width_cm=14.5)
    r.p(
        "Trang danh sách việc làm gọi dữ liệu từ endpoint Backend thông qua Reverse Proxy /api/public/jobs "
        "và hiển thị danh sách các công việc thực tế, chứng minh tính liên kết thông suốt giữa Frontend, Nginx và Backend."
    )
    r.figure("hinh-11-dang-nhap.png", "Giao diện trang đăng nhập và xác thực người dùng", width_cm=14.5)

    # 4.2
    r.h2("4.2. Kiểm tra API Backend")
    r.p(
        "Các endpoint của dịch vụ Backend Spring Boot được kiểm tra trực tiếp qua Nginx Reverse Proxy bằng "
        "công cụ cURL và trình duyệt:"
    )
    r.bullets(
        [
            "Endpoint kiểm tra sức khỏe hệ thống (GET /api/health): Phản hồi mã HTTP 200 OK với nội dung JSON: {\"status\":\"UP\",\"database\":\"UP\"}. Kết quả này xác nhận tiến trình Java đang hoạt động ổn định và kết nối thông suốt tới cơ sở dữ liệu PostgreSQL.",
            "Endpoint lấy danh sách việc làm công khai (GET /api/public/jobs?page=0&size=5): Phản hồi mã HTTP 200 OK cùng dữ liệu phân trang JSON hoàn chỉnh.",
            "Thời gian phản hồi trung bình: Đo lường qua mạng dao động từ 45ms đến 180ms, đáp ứng tốt yêu cầu về hiệu năng.",
            "Bảo mật và phân quyền: Các API yêu cầu xác thực (/api/admin/*, /api/employer/*) chặn chính xác các yêu cầu thiếu JWT Token với mã HTTP 401 Unauthorized.",
        ]
    )

    # 4.3
    r.h2("4.3. Kiểm tra Database PostgreSQL")
    r.p(
        "Cơ sở dữ liệu PostgreSQL 16 được kiểm tra trực tiếp trong Docker container (findwork-postgres):"
    )
    r.bullets(
        [
            "Container findwork-postgres hoạt động liên tục ở trạng thái Up (healthy).",
            "Toàn bộ cấu trúc bảng (schema) bao gồm các bảng người dùng (users), tin tuyển dụng (jobs), hồ sơ ứng viên (resumes), công ty (companies) được khởi tạo đầy đủ và toàn vẹn dữ liệu.",
            "Dữ liệu được lưu trữ bền vững trên Docker Volume postgres_data gắn trực tiếp trên máy chủ, đảm bảo không bị thất thoát khi container khởi động lại hoặc nâng cấp.",
            "Quyền truy cập CSDL được giới hạn nội bộ trong mạng Docker findwork-net, không mở cổng 5432 ra Internet bên ngoài nhằm đảm bảo an toàn tuyệt đối.",
        ]
    )

    # 4.4
    r.h2("4.4. Trạng thái container sau khi build và chạy")
    r.p(
        "Sau khi thực thi lệnh khởi chạy docker compose -f docker-compose.prod.yml up -d, toàn bộ các "
        "container dịch vụ đều đạt trạng thái hoạt động ổn định (Up / healthy):"
    )
    r.table(
        ["Tên Container", "Dịch vụ", "Cổng kết nối", "Trạng thái"],
        [
            ["findwork_nginx", "Reverse Proxy (Nginx)", "0.0.0.0:80, 443", "Up (healthy)"],
            ["findwork_backend", "Spring Boot API", "8080/tcp (nội bộ)", "Up (healthy)"],
            ["findwork_frontend", "Next.js App", "3000/tcp (nội bộ)", "Up (healthy)"],
            ["findwork-postgres", "PostgreSQL 16", "5432/tcp (nội bộ)", "Up (healthy)"],
            ["findwork_certbot", "SSL Certbot Renewal", "—", "Up (running)"],
        ],
        widths=[4.5, 4.5, 4.0, 3.2],
        caption="Bảng tổng hợp trạng thái các container trong hệ thống",
    )
    r.p(
        "Các quan sát thực nghiệm cho thấy:"
    )
    r.bullets(
        [
            "Tất cả container hoạt động ổn định, không có hiện tượng crash vòng lặp (restart loop).",
            "Mạng bridge nội bộ findwork-net phân giải chính xác tên miền nội bộ của từng service.",
            "Dung lượng bộ nhớ RAM được kiểm soát chặt chẽ theo cấu hình giới hạn (backend giới hạn 768MB, frontend giới hạn 512MB), giúp máy chủ hoạt động mượt mà.",
        ]
    )

    # 4.5
    r.h2("4.5. Kết quả chạy CI/CD bằng GitHub Actions")
    r.p(
        "Quy trình tự động hóa CI/CD trên kho mã nguồn GitHub Actions (ThanhPhuocIT3905/find-work) đã được "
        "kích hoạt và chạy thành công 100% cho toàn bộ các công đoạn (All checks have passed):"
    )
    r.figure("hinh-12-github-actions.png", "Kết quả thực thi thành công toàn bộ các job CI/CD trên GitHub Actions", width_cm=14.5)

    r.h3("4.5.1. CI: Build – Validate – Security Scan")
    r.p("Khi có commit hoặc Pull Request được tạo:")
    r.bullets(
        [
            "CI / Backend: Biên dịch và đóng gói mã nguồn Java/Spring Boot bằng Maven (hoàn thành trong 29 giây).",
            "CI / Frontend: Thực hiện kiểm tra định dạng mã (ESLint), kiểm tra kiểu dữ liệu tĩnh (TypeScript typecheck) và build Next.js (hoàn thành trong 1 phút).",
            "CI / Docker: Kiểm tra tính hợp lệ của cú pháp Dockerfile và build thử nghiệm các image (hoàn thành trong 24 giây).",
            "CI / Security: Sử dụng công cụ Trivy quét tự động lỗ hổng bảo mật tệp hệ thống và phụ thuộc (hoàn thành trong 22 giây).",
        ]
    )

    r.h3("4.5.2. CD: Build & Push GHCR – Deploy lên VPS/EC2")
    r.p("Khi mã nguồn được merge vào nhánh chính (main):")
    r.bullets(
        [
            "CD / Build & Push images to GHCR: Tự động đóng gói Docker Image thành phẩm và đẩy lên GitHub Container Registry (ghcr.io) với nhãn định danh là commit SHA (hoàn thành trong 38 giây).",
            "CD / Deploy lên VPS/EC2: Tự động SSH vào máy chủ đám mây, cập nhật cấu hình mới nhất, pull image mới từ GHCR, khởi động lại container và kiểm tra sức khỏe ứng dụng (hoàn thành trong 1 phút).",
        ]
    )

    r.h3("4.5.3. Thời gian triển khai")
    r.bullets(
        [
            "Tổng thời gian toàn bộ chu trình CI (kiểm tra & quét bảo mật): ~1 phút 15 giây.",
            "Tổng thời gian chu trình CD (build image GHCR & SSH deploy lên máy chủ): ~1 phút 38 giây.",
            "Tự động hóa hoàn toàn 100%, không cần bất kỳ thao tác thủ công nào từ lập trình viên.",
        ]
    )

    # 4.6
    r.h2("4.6. Đánh giá tổng kết")

    r.h3("4.6.1. Ưu điểm")
    r.bullets(
        [
            "Đồng nhất môi trường tuyệt đối: Loại bỏ hoàn toàn lỗi phát sinh do khác biệt môi trường giữa máy lập trình viên và máy chủ nhờ công nghệ Docker.",
            "Quy trình tự động hóa khép kín: Tự động từ khâu kiểm thử mã nguồn, quét bảo mật đến đóng gói và triển khai lên máy chủ.",
            "Bảo mật cao: Ẩn toàn bộ cổng nội bộ, mã hóa HTTPS Let's Encrypt tự động, bảo vệ thông tin mật bằng biến môi trường và GitHub Secrets.",
            "Khả năng tự phục hồi (Self-healing): Dịch vụ tự khởi động lại khi gặp sự cố, hỗ trợ kịch bản rollback tự động về phiên bản trước nếu phát hiện lỗi.",
        ]
    )

    r.h3("4.6.2. Hạn chế")
    r.bullets(
        [
            "Hệ thống hiện tại triển khai trên một máy chủ đơn lẻ (single-node), chưa có cơ chế cân bằng tải nhiều vùng (Multi-region Load Balancer).",
            "Chưa tích hợp hệ thống gửi cảnh báo tự động qua kênh liên lạc tức thời (như Telegram hoặc Slack bot) khi xảy ra sự cố.",
        ]
    )

    r.h3("4.6.3. Khả năng mở rộng")
    r.bullets(
        [
            "Dễ dàng nâng cấp lên cụm điều phối container (Docker Swarm hoặc Kubernetes) khi lưu lượng người dùng tăng cao.",
            "Có thể tách cơ sở dữ liệu PostgreSQL sang cụm dịch vụ được quản lý (Managed Database) có khả năng sao lưu phân tán và đọc song song (Read Replica).",
        ]
    )

    # ==================================================================
    # CHƯƠNG 5
    # ==================================================================
    r.h1("CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN")

    # 5.1
    r.h2("5.1. Kết luận")
    r.p(
        "Sau quá trình nghiên cứu và thực nghiệm, đồ án \"Triển khai Hệ thống Web Fullstack FindWork "
        "trên AWS EC2 bằng Docker và CI/CD\" đã hoàn thành đầy đủ toàn bộ các mục tiêu đặt ra:"
    )
    r.bullets(
        [
            "Đóng gói hoàn chỉnh ứng dụng fullstack gồm Frontend Next.js 16 và Backend Spring Boot 4 bằng Docker với kỹ thuật Multi-stage build tối ưu kích thước.",
            "Thiết lập thành công máy chủ web và Reverse Proxy Nginx, cấu hình chuyển hướng thông minh, nén tệp và kích hoạt chứng chỉ bảo mật SSL Let's Encrypt tự động.",
            "Điều phối toàn diện hệ thống với Docker Compose, vận hành cơ sở dữ liệu PostgreSQL 16 trong container với volume lưu trữ bền vững.",
            "Xây dựng thành công đường ống CI/CD tự động hóa 100% với GitHub Actions: kiểm tra chất lượng mã nguồn, quét an ninh Trivy, lưu trữ image trên GHCR và SSH deploy trực tiếp lên máy chủ đám mây.",
            "Hệ thống đã được kiểm chứng hoạt động thực tế trên máy chủ đám mây với tên miền chính thức, đem lại trải nghiệm mượt mà, an toàn và sẵn sàng phục vụ người dùng.",
        ]
    )

    # 5.2
    r.h2("5.2. Hạn chế")
    r.bullets(
        [
            "Hệ thống chưa áp dụng kiến trúc cân bằng tải dự phòng (Failover Load Balancing) nên phụ thuộc vào tính sẵn sàng của máy chủ duy nhất.",
            "Việc giám sát hệ thống hiện dựa vào kiểm tra endpoint và docker logs, chưa có hệ thống lưu vết nhật ký tập trung (Centralized Logging).",
        ]
    )

    # 5.3
    r.h2("5.3. Hướng phát triển trong tương lai")
    r.bullets(
        [
            "Mở rộng kiến trúc sang mô hình điều phối Kubernetes (K8s) hoặc Docker Swarm để tự động co giãn tài nguyên (Auto-scaling) theo tải người dùng.",
            "Tích hợp hệ thống quản lý log và truy vết phân tán (ELK Stack hoặc Grafana Loki / Tempo).",
            "Thiết lập kênh cảnh báo thời gian thực tự động qua Telegram / Slack Bot kết hợp công cụ Alertmanager.",
            "Áp dụng chiến lược triển khai không gián đoạn (Zero-Downtime Deployment) như Blue-Green hoặc Rolling Update.",
        ]
    )

    # ==================================================================
    # TÀI LIỆU THAM KHẢO
    # ==================================================================
    r.h1("TÀI LIỆU THAM KHẢO")

    r.p(
        "Danh mục các tài liệu và tài nguyên tham khảo chính trong quá trình thực hiện đồ án:",
        indent=False,
    )
    refs = [
        "Docker Documentation (2025). Get Started with Docker, Multi-stage Builds and Docker Compose. Truy cập tại: https://docs.docker.com/",
        "Nginx Documentation (2025). NGINX Reverse Proxy and HTTP Load Balancing Guide. Truy cập tại: https://nginx.org/en/docs/",
        "Amazon Web Services (2025). Amazon Elastic Compute Cloud (EC2) User Guide for Linux Instances. Truy cập tại: https://docs.aws.amazon.com/ec2/",
        "GitHub Actions Documentation (2025). Automate your workflow from idea to production. Truy cập tại: https://docs.github.com/actions",
        "Spring Boot Reference Documentation (2025). Spring Boot 4.x Production-ready Features. Truy cập tại: https://docs.spring.io/spring-boot/",
        "Next.js Documentation (2025). Next.js App Router and Standalone Deployment. Truy cập tại: https://nextjs.org/docs",
        "PostgreSQL Global Development Group (2025). PostgreSQL 16 Documentation. Truy cập tại: https://www.postgresql.org/docs/16/",
        "Let's Encrypt (2025). Certbot Instructions for Nginx on Ubuntu. Truy cập tại: https://certbot.eff.org/",
        "Aqua Security (2025). Trivy Vulnerability Scanner Documentation. Truy cập tại: https://aquasecurity.github.io/trivy/",
    ]
    for i, ref in enumerate(refs, start=1):
        par = r.doc.add_paragraph()
        par.paragraph_format.left_indent = Cm(0.8)
        par.paragraph_format.first_line_indent = Cm(-0.8)
        par.paragraph_format.space_after = Pt(4)
        par.paragraph_format.line_spacing = 1.25
        par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        run = par.add_run(f"[{i}] ")
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)
        run2 = par.add_run(ref)
        run2.font.name = "Times New Roman"
        run2.font.size = Pt(12)
