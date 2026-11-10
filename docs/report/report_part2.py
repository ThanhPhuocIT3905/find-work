"""Nội dung báo cáo - phần 2: Chương 2 và Chương 3."""

from __future__ import annotations


def build(r):
    # ------------------------------------------------------------------
    # CHƯƠNG 2
    # ------------------------------------------------------------------
    r.h1("CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG")

    r.p(
        "Chương này giới thiệu hệ thống FindWork, phân tích yêu cầu chức năng và phi chức năng, sau "
        "đó trình bày các quyết định thiết kế kiến trúc và mô hình triển khai. Trọng tâm của chương "
        "là trả lời câu hỏi: với một hệ thống đã có sẵn ba giao diện người dùng và nhiều dịch vụ phụ "
        "thuộc, cần tổ chức triển khai như thế nào để vừa chạy được trên một máy chủ nhỏ, vừa đủ "
        "chuyên nghiệp để tự động hóa và giám sát."
    )

    # 2.1
    r.h2("2.1. Giới thiệu hệ thống FindWork")
    r.p(
        "FindWork là nền tảng tuyển dụng tích hợp trí tuệ nhân tạo, phục vụ ba nhóm người dùng. Ứng "
        "viên tìm kiếm việc làm, tạo nhiều CV từ hơn 45 mẫu, ứng tuyển, lưu việc làm và sử dụng các "
        "công cụ AI như tối ưu CV theo mô tả công việc, viết thư xin việc, kiểm tra ATS, luyện phỏng "
        "vấn, tính lương và xây dựng lộ trình học tập. Nhà tuyển dụng có một cổng quản lý tuyển dụng "
        "(ATS) với dashboard, quản lý tin, quản lý ứng viên dạng bảng và kanban, lịch phỏng vấn, báo "
        "cáo và bộ công cụ AI soạn mô tả công việc, sàng lọc ứng viên. Quản trị viên có công cụ quản "
        "lý người dùng, công ty, tin tuyển dụng và kiểm duyệt nội dung."
    )
    r.p(
        "Về mặt kỹ thuật, hệ thống gồm ba phần chính: giao diện Next.js 16 dùng App Router, API "
        "Spring Boot 4 chạy trên Java 21, và cơ sở dữ liệu PostgreSQL. Ngoài ra hệ thống dùng "
        "Supabase Storage để lưu tệp và Gemini API (kèm nhà cung cấp dự phòng tương thích OpenAI) "
        "cho các tính năng AI. Bảng dưới đây tổng hợp công nghệ và phiên bản đang dùng."
    )
    r.table(
        ["Thành phần", "Công nghệ", "Phiên bản / ghi chú"],
        [
            ["Frontend", "Next.js (App Router), React, TypeScript, Tailwind CSS", "Next 16.4.2, React 19.3 (Deploy Vercel)"],
            ["Thư viện dữ liệu", "TanStack Query, Axios, React Hook Form, Zod", "—"],
            ["Backend", "Spring Boot, Spring Security, Spring Data JPA", "Spring Boot 4.1.1, Java 21"],
            ["Cơ sở dữ liệu", "PostgreSQL 16 (Tự host Docker container)", "findwork-postgres: 16 Alpine, Volume postgres_data"],
            ["Xác thực", "JWT (JJWT), BCrypt", "—"],
            ["Lưu trữ tệp", "Supabase Storage", "Bucket findwork-uploads (chỉ lưu tệp, không dùng DB)"],
            ["AI", "Gemini API + nhà cung cấp dự phòng", "Timeout 60 giây"],
            ["Đóng gói", "Docker, Docker Compose", "Docker 28, Compose v2"],
            ["Reverse proxy", "Nginx", "1.27 Alpine / Host Nginx (Ubuntu 24.04), SSL Let's Encrypt"],
            ["CI/CD", "GitHub Actions, GHCR", "Tự động build, push GHCR và SSH deploy VPS"],
            ["Giám sát", "Prometheus, Grafana, Node Exporter, cAdvisor, Blackbox", "—"],
        ],
        widths=[3.6, 7.4, 5.0],
        caption="Công nghệ và phiên bản sử dụng trong hệ thống FindWork",
    )

    # 2.2
    r.h2("2.2. Mục tiêu của đồ án")

    r.h3("2.2.1. Mục tiêu tổng quát")
    r.p(
        "Đưa hệ thống FindWork từ trạng thái chạy được trên máy cá nhân thành một hệ thống có thể "
        "triển khai, vận hành và bảo trì theo quy trình DevOps: môi trường đồng nhất, triển khai tự "
        "động, có kiểm tra sức khỏe, có khả năng quay lui, có sao lưu dữ liệu và có giám sát."
    )

    r.h3("2.2.2. Mục tiêu cụ thể")
    r.bullets(
        [
            "Docker hóa backend và frontend bằng multi-stage build, chạy bằng user không phải root, "
            "có health check riêng cho từng dịch vụ.",
            "Xây dựng một tệp Docker Compose mô tả toàn bộ hệ thống, chỉ publish cổng 80/443 ra ngoài.",
            "Cấu hình Nginx làm reverse proxy, phục vụ frontend, chuyển tiếp /api/ sang backend, nén "
            "gzip, cache tệp tĩnh, thêm security header và giới hạn tần suất.",
            "Thiết lập pipeline CI kiểm tra mã nguồn ở mỗi pull request và pipeline CD build – push "
            "image – deploy khi có thay đổi trên nhánh main.",
            "Bổ sung cơ chế rollback tự động khi health check thất bại và rollback thủ công theo tag.",
            "Bổ sung script sao lưu và phục hồi PostgreSQL, script kiểm tra nhanh sau triển khai.",
            "Bổ sung stack giám sát Prometheus – Grafana với dashboard dựng sẵn.",
            "Viết tài liệu vận hành đủ để người khác dựng lại hệ thống từ đầu.",
        ],
        numbered=True,
    )

    r.h3("2.2.3. Mục tiêu về trải nghiệm người dùng")
    r.p(
        "Các mục tiêu kỹ thuật ở trên chỉ có ý nghĩa nếu người dùng cuối cảm nhận được. Vì vậy đồ án "
        "đặt thêm ba yêu cầu về trải nghiệm: (1) người dùng chỉ cần một tên miền, không gặp lỗi CORS "
        "hay lỗi chứng chỉ; (2) thời gian tải trang đầu không bị chậm đi do lớp proxy, nhờ nén và "
        "cache hợp lý; (3) khi hệ thống gặp sự cố, người dùng nhận được phản hồi nhanh chóng thay vì "
        "chờ timeout, nhờ cấu hình thời gian chờ rõ ràng ở Nginx và backend."
    )

    # 2.3
    r.h2("2.3. Bài toán cần giải quyết")

    r.h3("2.3.1. Ứng dụng fullstack truyền thống khó triển khai và bảo trì")
    r.p(
        "Cách triển khai truyền thống là cài trực tiếp runtime lên máy chủ: cài JDK, cài Node, cài "
        "PostgreSQL, sau đó copy mã nguồn và chạy bằng trình quản lý tiến trình. Cách này bộc lộ "
        "nhiều vấn đề: phiên bản giữa các máy khác nhau, xung đột thư viện hệ thống, khó nâng cấp "
        "từng thành phần, và khi hỏng thì rất khó dựng lại đúng trạng thái cũ."
    )
    r.p(
        "Với FindWork, vấn đề còn rõ hơn vì có hai runtime khác nhau (JVM và Node) cùng tồn tại trên "
        "một máy chủ nhỏ. Nếu cài trực tiếp, chỉ riêng việc nâng cấp Java hoặc Node đã có thể làm "
        "hỏng môi trường của thành phần còn lại. Container giải quyết triệt để bằng cách cô lập "
        "từng runtime trong image riêng."
    )

    r.h3("2.3.2. Vấn đề biến môi trường build-time của Next.js")
    r.p(
        "Next.js phân biệt hai loại biến môi trường: biến chỉ dùng ở server (đọc lúc chạy) và biến có "
        "tiền tố NEXT_PUBLIC_ (được nhúng thẳng vào bundle JavaScript gửi xuống trình duyệt). Biến "
        "loại thứ hai phải có giá trị ngay tại thời điểm build, không phải lúc container khởi động. "
        "Đây là điểm rất dễ gây lỗi: nếu chỉ truyền biến qua env_file của Docker Compose, frontend "
        "sẽ gọi sai địa chỉ API vì bundle đã được đóng gói với giá trị cũ."
    )
    r.p(
        "Đồ án giải quyết bằng cách truyền NEXT_PUBLIC_API_URL thành build arg trong Dockerfile và "
        "trong docker compose build args. Khi chạy sau Nginx cùng tên miền, giá trị chỉ cần là /api; "
        "khi frontend tách sang Vercel và backend ở tên miền riêng, giá trị là URL đầy đủ. Việc ghi "
        "rõ cơ chế này trong tài liệu giúp tránh lặp lại lỗi khi đổi môi trường."
    )

    r.h3("2.3.3. Đảm bảo tính nhất quán giữa các dịch vụ")
    r.p(
        "Ba dịch vụ frontend, backend và cơ sở dữ liệu phải thống nhất với nhau về địa chỉ, cổng, "
        "tên miền, khóa bí mật và thời điểm sẵn sàng. Nếu backend khởi động trước khi cơ sở dữ liệu "
        "sẵn sàng, ứng dụng sẽ báo lỗi kết nối; nếu Nginx khởi động trước khi frontend lắng nghe, "
        "người dùng nhận lỗi 502 trong vài chục giây đầu."
    )
    r.p(
        "Đồ án giải quyết bằng ba biện pháp: dùng depends_on với condition service_healthy để đảm bảo "
        "thứ tự khởi động; đặt health check riêng cho từng service; và đặt start_period đủ dài cho "
        "backend Java (60–90 giây) để lần khởi động đầu không bị đánh giá là lỗi."
    )

    r.h3("2.3.4. Tự động hóa hoàn toàn quy trình triển khai")
    r.p(
        "Mục tiêu là sau khi merge vào nhánh main, hệ thống tự động được kiểm tra, đóng gói, đẩy lên "
        "registry và triển khai lên máy chủ mà không cần thao tác tay. Đồng thời, nếu bản mới không "
        "vượt qua health check, hệ thống phải tự quay về bản cũ thay vì để người dùng gặp lỗi kéo dài."
    )
    r.p(
        "Để làm được điều đó, mỗi lần build phải tạo ra một artifact bất biến (image gắn tag theo "
        "commit), và trạng thái triển khai phải được lưu lại (image nào đang chạy) để có thể khôi "
        "phục. Đây chính là thiết kế của scripts/deploy.sh và ba workflow ci.yml, deploy.yml, "
        "rollback.yml trong đồ án."
    )

    # 2.4
    r.h2("2.4. Phân tích yêu cầu hệ thống")

    r.h3("2.4.1. Yêu cầu chức năng")
    r.p(
        "Ở góc độ DevOps, yêu cầu chức năng của hệ thống được nhìn qua lăng kính vận hành: hệ thống "
        "phải cung cấp đủ endpoint và giao diện để ba nhóm người dùng làm việc, đồng thời mỗi nhóm "
        "phải có cách kiểm tra riêng."
    )
    r.table(
        ["Nhóm chức năng", "Mô tả", "Yêu cầu triển khai"],
        [
            [
                "Công khai",
                "Trang chủ, danh sách việc làm, chi tiết việc làm, công ty, cẩm nang nghề nghiệp.",
                "Phục vụ qua Nginx, cache tệp tĩnh, không yêu cầu đăng nhập.",
            ],
            [
                "Xác thực",
                "Đăng ký, đăng nhập, quên mật khẩu, phân quyền theo vai trò.",
                "JWT stateless, giới hạn tần suất ở /api/auth/*, BCrypt.",
            ],
            [
                "Ứng viên",
                "Hồ sơ, CV nhiều mẫu, ứng tuyển, lưu việc, công cụ AI.",
                "Upload tối đa 10 MB, lưu Supabase Storage, timeout AI 60 giây.",
            ],
            [
                "Nhà tuyển dụng",
                "Dashboard, tin tuyển dụng, ứng viên, lịch phỏng vấn, báo cáo CSV.",
                "API riêng theo vai trò, xuất tệp qua backend.",
            ],
            [
                "Quản trị",
                "Người dùng, công ty, tin, kiểm duyệt, thống kê.",
                "Phân quyền ROLE_ADMIN, ghi log thao tác.",
            ],
            [
                "Vận hành",
                "Health check, giám sát, sao lưu, rollback.",
                "Endpoint /health và /api/health công khai, dashboard, script.",
            ],
        ],
        widths=[3.4, 7.6, 5.0],
        caption="Các nhóm yêu cầu chức năng và yêu cầu triển khai tương ứng",
    )

    r.h3("2.4.2. Yêu cầu phi chức năng")
    r.table(
        ["Yêu cầu", "Chỉ tiêu", "Cách đáp ứng"],
        [
            ["Hiệu năng", "Trang đầu tải dưới 3 giây với mạng 4G; API thông thường dưới 500 ms.", "Nén gzip, cache tĩnh, image standalone, index cơ sở dữ liệu."],
            ["Khả dụng", "Dịch vụ tự khởi động lại khi gặp sự cố.", "restart: unless-stopped, health check, depends_on."],
            ["Bảo mật", "Không lộ secret trong mã nguồn; chỉ mở cổng cần thiết.", "Biến môi trường, .gitignore, Security Group, security header."],
            ["Khả năng bảo trì", "Người mới đọc tài liệu có thể dựng lại hệ thống.", "README, docs/, script có chú thích, checklist."],
            ["Khả năng quan sát", "Biết được dịch vụ sống/chết và tài nguyên đang dùng.", "Prometheus, Grafana, Blackbox, log giới hạn dung lượng."],
            ["Khả năng phục hồi", "Sao lưu định kỳ, phục hồi được dữ liệu.", "pg_dump theo lịch, script restore, lưu 7 ngày."],
            ["Tính lặp lại", "Cùng một commit tạo ra cùng một image.", "Build trong CI, tag theo SHA, không build trên server."],
        ],
        widths=[3.2, 7.2, 5.6],
        caption="Yêu cầu phi chức năng và biện pháp đáp ứng",
    )

    r.h3("2.4.3. Giới hạn của hệ thống hiện tại")
    r.p("Để báo cáo trung thực, cần nêu rõ những giới hạn của phạm vi đồ án:")
    r.bullets(
        [
            "Hệ thống chạy trên một máy chủ đơn lẻ, chưa có cân bằng tải và chưa có nhiều bản sao "
            "backend. Khi máy chủ gặp sự cố, dịch vụ gián đoạn cho đến khi khắc phục.",
            "Cơ sở dữ liệu production là PostgreSQL 16 tự host trong Docker container (findwork-postgres) "
            "với volume postgres_data gắn trực tiếp trên VPS. Supabase chỉ được sử dụng cho việc lưu trữ tệp tin.",
            "Pipeline CI bỏ qua kiểm thử runtime của backend vì test yêu cầu PostgreSQL thật; hiện "
            "chỉ biên dịch mã kiểm thử và đóng gói JAR.",
            "Chưa có cảnh báo tự động gửi ra ngoài (email, Slack); dashboard hiển thị nhưng người "
            "vận hành phải chủ động xem.",
            "Chưa có centralized logging; log đang đọc trực tiếp bằng docker logs với giới hạn "
            "dung lượng mỗi tệp.",
            "Hệ thống đã triển khai thực tế trên máy chủ Cloud VPS Ubuntu 24.04 LTS (cấu hình và tính năng "
            "tương đương chuẩn AWS EC2), đồng thời đã kiểm chứng local trên Docker Desktop.",
        ]
    )

    # 2.5
    r.h2("2.5. Kiến trúc tổng quan của hệ thống")

    r.h3("2.5.1. Kiến trúc ba tầng được container hóa")
    r.p(
        "Hệ thống giữ kiến trúc ba tầng quen thuộc – tầng trình bày, tầng ứng dụng và tầng dữ liệu – "
        "nhưng mỗi tầng được đóng gói trong container riêng. Tầng trình bày là Nginx và Next.js; "
        "tầng ứng dụng là Spring Boot; tầng dữ liệu là PostgreSQL 16 (tự host trong Docker) và Supabase Storage (lưu tệp). Các dịch vụ "
        "AI bên ngoài được xem là tầng tích hợp."
    )
    r.figure("hinh-05-kien-truc.png", "Kiến trúc tổng quan hệ thống FindWork", width_cm=15.8)
    r.p(
        "Điểm khác biệt so với kiến trúc ba tầng cổ điển nằm ở chỗ mọi giao tiếp giữa các tầng đều "
        "đi qua tên dịch vụ trong mạng Docker (frontend, backend, postgres) thay vì địa chỉ IP cố "
        "định. Nhờ vậy khi container được tạo lại và nhận IP mới, cấu hình vẫn đúng."
    )

    r.h3("2.5.2. Nguyên tắc thiết kế kiến trúc")
    r.bullets(
        [
            "Một điểm vào duy nhất: chỉ Nginx publish cổng 80/443. Frontend và backend dùng expose, "
            "không publish trực tiếp ra Internet.",
            "Cấu hình là mã: Dockerfile, compose, Nginx, workflow và script đều nằm trong kho mã "
            "nguồn và được đánh phiên bản cùng mã ứng dụng.",
            "Bí mật tách khỏi mã: mọi khóa bí mật đi qua biến môi trường; tệp .env bị gitignore; "
            "CI dùng GitHub Secrets.",
            "Bất biến và truy vết được: image production không build trên server mà được build một "
            "lần trong CI và gắn tag theo commit SHA.",
            "Thất bại nhanh và quay lui được: health check sau mỗi lần deploy, rollback tự động nếu "
            "không đạt.",
            "Quan sát được từ bên ngoài: giám sát không chỉ đọc metrics nội bộ mà còn gọi thử "
            "endpoint công khai.",
        ]
    )

    r.h3("2.5.3. Luồng xử lý một request")
    r.p(
        "Một request của người dùng đi qua các bước sau. Đầu tiên, trình duyệt phân giải tên miền và "
        "gửi request HTTPS đến Nginx. Nginx kiểm tra location: nếu đường dẫn bắt đầu bằng /api/ thì "
        "chuyển đến backend:8080, nếu là /_next/static/ hoặc tệp tĩnh thì phục vụ với cache dài hạn, "
        "còn lại chuyển đến frontend:3000."
    )
    r.p(
        "Với request API, backend xác thực JWT trong header Authorization, xử lý nghiệp vụ qua tầng "
        "service và repository, truy vấn PostgreSQL hoặc gọi Supabase/Gemini nếu cần, rồi trả JSON. "
        "Nginx nhận JSON và trả về trình duyệt. Toàn bộ quá trình được ghi log ở cả Nginx và backend "
        "để phục vụ chẩn đoán."
    )

    # 2.6
    r.h2("2.6. Thiết kế mô hình triển khai")

    r.h3("2.6.1. Sơ đồ triển khai trên AWS EC2")
    r.p(
        "Mô hình triển khai đặt toàn bộ stack trong máy chủ Cloud VPS / EC2. Bên ngoài là Security Group / UFW chỉ "
        "mở cổng 22 (SSH quản trị), 80 và 443. Bên trong là mạng Docker bridge findwork-net, kết nối Backend Spring Boot "
        "và cơ sở dữ liệu PostgreSQL 16 container, định tuyến qua Host Nginx Reverse Proxy."
    )
    r.figure("hinh-06-trien-khai.png", "Mô hình triển khai hệ thống trên AWS EC2", width_cm=15.5)
    r.p(
        "Container certbot chạy song song với Nginx để tự động gia hạn chứng chỉ Let's Encrypt mỗi 12 "
        "giờ. Chứng chỉ và thư mục ACME được chia sẻ qua volume, nên Nginx luôn đọc được chứng chỉ "
        "mới mà không cần build lại image."
    )

    r.h3("2.6.2. Thiết kế mạng và cổng")
    r.table(
        ["Dịch vụ", "Cổng nội bộ", "Cổng publish", "Ghi chú"],
        [
            ["nginx", "80, 443", "80, 443", "Điểm vào duy nhất, xử lý TLS và định tuyến."],
            ["frontend", "3000", "không", "Chỉ truy cập qua mạng Docker."],
            ["backend", "8080", "không", "Chỉ truy cập qua mạng Docker."],
            ["postgres", "5432", "Nội bộ mạng findwork-net", "CSDL PostgreSQL 16 chính, lưu trữ bền vững qua volume postgres_data."],
            ["prometheus", "9090", "127.0.0.1:9090", "Truy cập qua SSH tunnel."],
            ["grafana", "3000", "127.0.0.1:3002", "Truy cập qua SSH tunnel."],
        ],
        widths=[4.0, 3.4, 3.6, 5.0],
        caption="Thiết kế cổng và phạm vi truy cập của từng dịch vụ",
    )
    r.p(
        "Việc bind Prometheus và Grafana vào 127.0.0.1 là quyết định bảo mật có chủ ý: dashboard chứa "
        "nhiều thông tin nội bộ, không nên công khai. Khi cần xem, người quản trị mở SSH tunnel, ví dụ "
        "ssh -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 ubuntu@<IP>."
    )

    r.h3("2.6.3. Thiết kế biến môi trường")
    r.p(
        "Biến môi trường được chia thành bốn nhóm: kết nối cơ sở dữ liệu, bảo mật, tích hợp ngoài và "
        "cấu hình vận hành. Nguyên tắc là biến bắt buộc phải dùng cú pháp ${TÊN:?thông báo} trong "
        "Compose để chương trình dừng ngay khi thiếu, thay vì chạy với giá trị rỗng gây lỗi khó tìm."
    )
    r.table(
        ["Nhóm", "Biến tiêu biểu", "Bắt buộc"],
        [
            ["Cơ sở dữ liệu", "SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME, SPRING_DATASOURCE_PASSWORD", "Có"],
            ["Bảo mật", "JWT_SECRET, APP_CORS_ALLOWED_ORIGINS", "Có"],
            ["Tích hợp ngoài", "SUPABASE_URL, SUPABASE_SERVICE_KEY, GEMINI_API_KEY, AI_FALLBACK_API_KEY", "Không"],
            ["Vận hành", "SPRING_PROFILES_ACTIVE, JAVA_TOOL_OPTIONS, GRAFANA_ADMIN_PASSWORD", "Không"],
            ["Triển khai", "BACKEND_IMAGE, FRONTEND_IMAGE, NEXT_PUBLIC_API_URL", "Có (production)"],
        ],
        widths=[3.6, 9.6, 3.0],
        caption="Phân nhóm biến môi trường và mức bắt buộc",
    )

    # 2.7
    r.h2("2.7. Thiết kế pipeline CI/CD")
    r.p(
        "Pipeline được chia thành ba workflow độc lập để dễ kiểm soát quyền và thời điểm chạy. "
        "ci.yml chạy ở mỗi pull request và mỗi lần push lên nhánh phát triển; deploy.yml chỉ chạy khi "
        "push lên main hoặc khi kích hoạt thủ công; rollback.yml chạy thủ công với tham số là tag "
        "cần quay về."
    )
    r.figure("hinh-07-pipeline.png", "Pipeline CI/CD của FindWork", width_cm=15.8)
    r.p(
        "Một quyết định thiết kế quan trọng là job docker trong CI chỉ build mà không push. Điều này "
        "giúp phát hiện lỗi Dockerfile ngay ở pull request nhưng không tạo ra image rác trên "
        "registry. Chỉ khi mã được merge vào main, deploy.yml mới push image với hai tag: tag SHA và "
        "tag latest. Tag SHA là tag được dùng để triển khai, tag latest chỉ mang tính tiện lợi."
    )

    # 2.8
    r.h2("2.8. Thiết kế hệ thống giám sát")
    r.p(
        "Hệ thống giám sát được tách thành một tệp Compose riêng để có thể bật/tắt mà không ảnh hưởng "
        "đến stack chính. Các exporter và Prometheus/Grafana tham gia vào cùng mạng findwork nên đọc "
        "được metrics của Nginx và gọi được endpoint health nội bộ."
    )
    r.figure("hinh-08-monitoring.png", "Kiến trúc giám sát với Prometheus và Grafana", width_cm=15.5)
    r.p(
        "Dashboard FindWork – Tổng quan hệ thống được provision tự động từ tệp JSON, gồm bảy panel: "
        "trạng thái dịch vụ qua Blackbox, CPU và RAM của máy chủ, dung lượng đĩa, CPU và RAM của "
        "container, và lưu lượng request qua Nginx. Việc provision bằng tệp giúp dashboard không bị "
        "mất khi container Grafana được tạo lại."
    )

    # 2.9
    r.h2("2.9. Tổng kết chương")
    r.p(
        "Chương 2 đã phân tích bối cảnh của FindWork, xác định mục tiêu và các bài toán cần giải "
        "quyết, liệt kê yêu cầu chức năng và phi chức năng, đồng thời trình bày kiến trúc tổng quan, "
        "mô hình triển khai, thiết kế mạng, biến môi trường, pipeline CI/CD và hệ thống giám sát. "
        "Các quyết định thiết kế đều xuất phát từ một nguyên tắc chung: giữ hệ thống đơn giản để vận "
        "hành trên một máy chủ nhỏ, nhưng vẫn có đủ cơ chế để tự động hóa, truy vết và phục hồi."
    )
    r.p(
        "Chương 3 sẽ hiện thực hóa toàn bộ thiết kế này bằng các tệp cấu hình và script cụ thể, kèm "
        "theo kết quả kiểm tra cú pháp và lệnh chạy tương ứng."
    )

    # ------------------------------------------------------------------
    # CHƯƠNG 3
    # ------------------------------------------------------------------
    r.h1("CHƯƠNG 3. TRIỂN KHAI HỆ THỐNG VỚI DOCKER VÀ DEVOPS")

    r.p(
        "Chương này mô tả quá trình triển khai theo đúng thứ tự thực hiện: chuẩn bị môi trường, "
        "Docker hóa từng dịch vụ, cấu hình Nginx, dàn xếp bằng Docker Compose, thiết lập CI/CD, giám "
        "sát, sao lưu và bảo mật. Mỗi phần đều đi kèm trích đoạn cấu hình thật trong kho mã nguồn để "
        "người đọc có thể đối chiếu."
    )

    # 3.1
    r.h2("3.1. Công nghệ và công cụ sử dụng")
    r.table(
        ["Công cụ", "Vai trò trong triển khai"],
        [
            ["Docker Engine 28", "Build và chạy container."],
            ["Docker Compose v2", "Mô tả và điều phối nhiều container."],
            ["Nginx 1.27 Alpine", "Reverse proxy, TLS, nén, cache, giới hạn tần suất."],
            ["Maven 3.9 + JDK 21", "Build JAR backend trong giai đoạn builder."],
            ["Node.js 22 + npm", "Build Next.js standalone trong giai đoạn builder."],
            ["GitHub Actions", "Chạy CI/CD trên runner của GitHub."],
            ["GHCR", "Lưu image production."],
            ["Certbot", "Cấp và gia hạn chứng chỉ Let's Encrypt."],
            ["Prometheus, Grafana", "Thu thập metrics và hiển thị dashboard."],
            ["ShellCheck, bashlex", "Kiểm tra cú pháp script shell."],
        ],
        widths=[5.2, 11.0],
        caption="Công cụ sử dụng trong quá trình triển khai",
    )

    # 3.2
    r.h2("3.2. Chuẩn bị môi trường")

    r.h3("3.2.1. Môi trường thực nghiệm thực tế")
    r.p(
        "Phần thực nghiệm của đồ án được chạy trên máy cá nhân với cấu hình: Windows 11, Docker "
        "Desktop 28.3.2 dùng backend WSL2, Python 3.12 để sinh sơ đồ và dựng báo cáo, Node.js 24 và "
        "JDK 21 để kiểm tra build ngoài container. Môi trường này đủ để kiểm chứng toàn bộ Dockerfile, "
        "docker-compose, cấu hình Nginx, script và stack giám sát."
    )
    r.p(
        "Cần lưu ý hai khác biệt so với Linux server. Thứ nhất, Docker Desktop chạy trong máy ảo nhẹ "
        "nên không hỗ trợ mount propagation rslave cho thư mục gốc; vì vậy cấu hình Node Exporter đã "
        "bỏ tùy chọn này và ghi chú rõ để khi chạy trên Linux có thể bật lại. Thứ hai, hiệu năng I/O "
        "của bind mount trên Windows thấp hơn Linux, nên thời gian build có thể chênh lệch."
    )

    r.h3("3.2.2. Cấu hình hạ tầng AWS EC2 (hướng dẫn)")
    r.p(
        "Phần này hướng dẫn các bước tạo hạ tầng trên AWS. Do điều kiện không có tài khoản AWS trong "
        "phạm vi thực hiện, các bước dưới đây chưa được chạy thật; tuy nhiên toàn bộ script và cấu "
        "hình phía sau đã được kiểm tra để sẵn sàng chạy khi có instance."
    )
    r.p("Bước 1 – Tạo Key Pair:", bold=True, indent=False)
    r.bullets(
        [
            "Vào EC2 Console → Network & Security → Key Pairs → Create key pair.",
            "Đặt tên findwork-key, chọn định dạng .pem, tải về và lưu ở nơi an toàn.",
            "Trên Windows, giới hạn quyền trước khi dùng: icacls findwork-key.pem /inheritance:r "
            "/grant:r \"$env:USERNAME:R\".",
        ]
    )
    r.p("Bước 2 – Tạo instance:", bold=True, indent=False)
    r.bullets(
        [
            "Chọn AMI Ubuntu Server 22.04 LTS (64-bit x86).",
            "Chọn instance type t3.micro; nếu chạy đủ stack nên chọn t3.small để có 2 GB RAM.",
            "Chọn Key Pair findwork-key và tạo Security Group mới với các quy tắc bên dưới.",
            "Cấu hình storage 20–30 GB gp3, bật mã hóa mặc định.",
        ]
    )
    r.p("Bước 3 – Cấu hình Security Group:", bold=True, indent=False)
    r.table(
        ["Loại", "Giao thức", "Cổng", "Nguồn", "Mục đích"],
        [
            ["SSH", "TCP", "22", "IP quản trị /32", "Truy cập quản trị."],
            ["HTTP", "TCP", "80", "0.0.0.0/0", "Chuyển hướng sang HTTPS và ACME."],
            ["HTTPS", "TCP", "443", "0.0.0.0/0", "Truy cập ứng dụng."],
            ["All traffic", "All", "All", "Security Group của chính nó", "Cho phép container giao tiếp nội bộ."],
        ],
        widths=[3.0, 3.0, 2.4, 4.4, 3.4],
        caption="Quy tắc Security Group đề xuất cho instance EC2",
    )
    r.p("Bước 4 – Gán Elastic IP và trỏ tên miền:", bold=True, indent=False)
    r.bullets(
        [
            "EC2 → Elastic IPs → Allocate Elastic IP → Associate với instance.",
            "Tại nhà cung cấp DNS, tạo bản ghi A cho findworkvn.viuphuthien.id.vn trỏ về Elastic IP.",
            "Kiểm tra bằng: nslookup findworkvn.viuphuthien.id.vn.",
        ]
    )
    r.p(
        "Sau khi hoàn tất, cần đảm bảo bản ghi DNS đã lan truyền trước khi xin chứng chỉ Let's Encrypt, "
        "vì Certbot sẽ kiểm tra quyền sở hữu tên miền qua HTTP."
    )

    # 3.3
    r.h2("3.3. Kết nối và cài đặt môi trường máy chủ")

    r.h3("3.3.1. Kết nối SSH từ Windows")
    r.p(
        "Windows 10/11 có sẵn OpenSSH Client. Sau khi giới hạn quyền cho tệp khóa, có thể kết nối "
        "bằng lệnh dưới đây. Nên tạo một mục trong tệp cấu hình SSH để không phải gõ lại tham số."
    )
    r.code(
        "ssh -i C:\\Users\\works\\.ssh\\findwork-key.pem ubuntu@<ELASTIC_IP>\n"
        "\n"
        "# Hoặc cấu hình ~/.ssh/config:\n"
        "# Host findwork\n"
        "#   HostName <ELASTIC_IP>\n"
        "#   User ubuntu\n"
        "#   IdentityFile ~/.ssh/findwork-key.pem\n"
        "#   ServerAliveInterval 60",
        caption="Kết nối SSH tới máy chủ EC2",
    )

    r.h3("3.3.2. Cài đặt Docker và các gói cần thiết")
    r.p(
        "Thay vì làm thủ công từng lệnh, đồ án cung cấp script scripts/setup-ubuntu.sh để chuẩn hóa "
        "việc cài đặt. Script cài Docker Engine và Compose plugin từ kho chính thức, thêm user vào "
        "nhóm docker, cấu hình UFW chỉ mở 22/80/443, tạo swap nếu RAM dưới 512 MB và chuẩn bị thư "
        "mục triển khai."
    )
    r.code(
        "#!/usr/bin/env bash\n"
        "set -euo pipefail\n"
        "\n"
        "# Cài Docker từ kho chính thức\n"
        "install -m 0755 -d /etc/apt/keyrings\n"
        "curl -fsSL https://download.docker.com/linux/ubuntu/gpg \\\n"
        "  -o /etc/apt/keyrings/docker.asc\n"
        "chmod a+r /etc/apt/keyrings/docker.asc\n"
        "\n"
        "echo \"deb [arch=$(dpkg --print-architecture) \\\n"
        "  signed-by=/etc/apt/keyrings/docker.asc] \\\n"
        "  https://download.docker.com/linux/ubuntu \\\n"
        "  $(. /etc/os-release && echo \"${VERSION_CODENAME}\") stable\" \\\n"
        "  > /etc/apt/sources.list.d/docker.list\n"
        "\n"
        "apt-get update\n"
        "apt-get install -y docker-ce docker-ce-cli containerd.io \\\n"
        "  docker-buildx-plugin docker-compose-plugin git curl ufw\n"
        "\n"
        "# UFW chỉ mở cổng cần thiết\n"
        "ufw allow 22/tcp\n"
        "ufw allow 80/tcp\n"
        "ufw allow 443/tcp\n"
        "ufw --force enable",
        caption="Trích đoạn scripts/setup-ubuntu.sh",
    )
    r.p(
        "Một chi tiết quan trọng là script tạo thư mục triển khai nhưng không ghi đè nếu source đã "
        "được clone. Phiên bản đầu tiên tạo toàn bộ cấu trúc con bằng mkdir -p, dẫn đến xung đột khi "
        "thư mục đã có tệp; lỗi này đã được phát hiện và sửa để kiểm tra sự tồn tại của .git trước "
        "khi tạo."
    )

    r.h3("3.3.3. Sao chép mã nguồn")
    r.code(
        "git clone https://github.com/ThanhPhuocIT3905/find-work.git /opt/findwork\n"
        "cd /opt/findwork\n"
        "sudo bash scripts/setup-ubuntu.sh\n"
        "sudo chown -R \"$USER\":\"$USER\" /opt/findwork\n"
        "cp .env.production.example .env\n"
        "nano .env   # điền SPRING_DATASOURCE_*, JWT_SECRET, APP_CORS_ALLOWED_ORIGINS, DOMAIN...",
        caption="Chuẩn bị mã nguồn và tệp môi trường trên máy chủ",
    )
    r.p(
        "Tệp .env không bao giờ được commit. Trong kho chỉ có .env.example và "
        ".env.production.example với giá trị mẫu; .gitignore đã chặn mọi tệp .env, khóa .pem và thư "
        "mục chứng chỉ."
    )

    # 3.4
    r.h2("3.4. Xây dựng Docker Image cho Backend")

    r.h3("3.4.1. Dockerfile backend")
    r.p(
        "Backend dùng multi-stage build với Maven để biên dịch và JRE Alpine để chạy. Việc copy "
        "pom.xml trước rồi chạy dependency:go-offline cho phép Docker cache toàn bộ dependency; khi "
        "chỉ sửa mã nguồn, bước tải dependency được bỏ qua."
    )
    r.code(
        "FROM maven:3.9-eclipse-temurin-21-alpine AS builder\n"
        "WORKDIR /app\n"
        "\n"
        "# Cache dependency trước, chỉ tải lại khi pom.xml thay đổi\n"
        "COPY pom.xml .\n"
        "RUN mvn -B -ntp dependency:go-offline\n"
        "\n"
        "COPY src ./src\n"
        "RUN mvn -B -ntp package -DskipTests\n"
        "\n"
        "FROM eclipse-temurin:21-jre-alpine\n"
        "WORKDIR /app\n"
        "\n"
        "RUN addgroup -S findwork && adduser -S findwork -G findwork\n"
        "COPY --from=builder /app/target/*.jar app.jar\n"
        "RUN chown -R findwork:findwork /app\n"
        "\n"
        "USER findwork\n"
        "EXPOSE 8080\n"
        "\n"
        "HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \\\n"
        "  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1\n"
        "\n"
        "ENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]",
        caption="backend/Dockerfile",
    )

    r.h3("3.4.2. Giải thích các quyết định kỹ thuật")
    r.bullets(
        [
            "Bỏ qua kiểm thử khi build image (-DskipTests) vì test yêu cầu cơ sở dữ liệu thật; việc "
            "biên dịch mã kiểm thử vẫn được thực hiện ở CI.",
            "Chạy bằng user findwork thay vì root để giảm thiểu rủi ro nếu ứng dụng bị khai thác.",
            "Dùng JRE thay vì JDK ở giai đoạn runtime để giảm dung lượng và bề mặt tấn công.",
            "Health check gọi /api/health – endpoint này kiểm tra cả kết nối cơ sở dữ liệu, nên "
            "phản ánh đúng khả năng phục vụ chứ không chỉ tiến trình còn sống.",
            "Không đặt JVM heap cố định trong Dockerfile mà truyền qua JAVA_TOOL_OPTIONS để cùng một "
            "image dùng được cho cả máy 1 GB RAM và máy nhiều RAM.",
        ]
    )

    r.h3("3.4.3. Tệp .dockerignore")
    r.p(
        "Tệp .dockerignore loại trừ target/, .git, .idea, tệp .env và các tệp tạm. Việc này vừa giảm "
        "kích thước build context, vừa tránh vô tình đưa secret vào image. Đây là lỗi bảo mật rất "
        "phổ biến khi đóng gói ứng dụng."
    )

    # 3.5
    r.h2("3.5. Xây dựng Docker Image cho Frontend")

    r.h3("3.5.1. Dockerfile frontend")
    r.p(
        "Frontend dùng bốn giai đoạn: base cài libc6-compat, deps cài dependency, builder chạy next "
        "build, runner chỉ chứa standalone output. Nhờ output standalone, image cuối không cần "
        "node_modules đầy đủ mà chỉ gồm những gói Next.js thực sự dùng."
    )
    r.code(
        "FROM node:22-alpine AS base\n"
        "RUN apk add --no-cache libc6-compat\n"
        "WORKDIR /app\n"
        "\n"
        "FROM base AS deps\n"
        "COPY package.json package-lock.json ./\n"
        "RUN npm ci\n"
        "\n"
        "FROM base AS builder\n"
        "COPY --from=deps /app/node_modules ./node_modules\n"
        "COPY . .\n"
        "ENV NEXT_TELEMETRY_DISABLED=1\n"
        "\n"
        "ARG NEXT_PUBLIC_API_URL=https://api.findworkvn.viuphuthien.id.vn/api\n"
        "ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL\n"
        "RUN npm run build\n"
        "\n"
        "FROM base AS runner\n"
        "WORKDIR /app\n"
        "ENV NODE_ENV=production\n"
        "ENV PORT=3000\n"
        "ENV HOSTNAME=0.0.0.0\n"
        "\n"
        "RUN addgroup --system --gid 1001 nodejs \\\n"
        "  && adduser --system --uid 1001 nextjs\n"
        "RUN mkdir .next && chown nextjs:nodejs .next\n"
        "\n"
        "COPY --from=builder --chown=nextjs:nodejs /app/public ./public\n"
        "COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./\n"
        "COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static\n"
        "\n"
        "USER nextjs\n"
        "EXPOSE 3000\n"
        "CMD [\"node\", \"server.js\"]",
        caption="frontend/Dockerfile",
    )

    r.h3("3.5.2. Cấu hình Next.js cho standalone")
    r.p(
        "Để Dockerfile hoạt động, next.config.ts phải bật output standalone và ẩn header X-Powered-By. "
        "Cấu hình này cũng giữ nguyên rule xử lý CSS của Tailwind mà dự án đang dùng."
    )
    r.code(
        "import type { NextConfig } from \"next\";\n"
        "\n"
        "const nextConfig: NextConfig = {\n"
        "  output: \"standalone\",\n"
        "  poweredByHeader: false,\n"
        "  turbopack: {\n"
        "    rules: {\n"
        "      \"*.css\": {\n"
        "        loaders: [\"@tailwindcss/turbopack\"],\n"
        "        as: \"*.css\",\n"
        "      },\n"
        "    },\n"
        "  },\n"
        "};\n"
        "\n"
        "export default nextConfig;",
        caption="frontend/next.config.ts (trích đoạn)",
    )

    r.h3("3.5.3. Xử lý biến môi trường build-time")
    r.p(
        "Như đã phân tích ở Chương 2, NEXT_PUBLIC_API_URL phải được truyền vào lúc build. Trong "
        "docker-compose.yml, giá trị này được khai báo ở hai nơi: build.args cho giai đoạn build và "
        "environment cho container. Cách làm này đảm bảo bundle đúng ngay từ đầu, đồng thời vẫn cho "
        "phép đọc giá trị ở runtime nếu cần."
    )
    r.code(
        "frontend:\n"
        "  build:\n"
        "    context: ./frontend\n"
        "    args:\n"
        "      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL:-/api}\n"
        "  environment:\n"
        "    NODE_ENV: production\n"
        "    NEXT_TELEMETRY_DISABLED: \"1\"\n"
        "    NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL:-/api}",
        caption="Truyền biến môi trường cho frontend trong docker-compose.yml",
    )

    # 3.6
    r.h2("3.6. Cấu hình Reverse Proxy với Nginx")

    r.h3("3.6.1. Cấu trúc cấu hình")
    r.p(
        "Cấu hình Nginx được tách thành ba phần: conf.d/00-findwork-common.conf chứa các thiết lập "
        "chung như gzip, limit_req_zone và map cho Connection; snippets/findwork-locations.conf chứa "
        "các location dùng chung; templates chứa hai biến thể http.conf và ssl.conf. Script "
        "render-nginx.sh chọn template phù hợp và thay __DOMAIN__ bằng tên miền thật."
    )
    r.p(
        "Cách tách này tránh lặp lại cấu hình giữa HTTP và HTTPS, đồng thời cho phép chuyển từ HTTP "
        "sang HTTPS chỉ bằng cách render lại template và khởi động lại Nginx, không cần sửa tay."
    )

    r.h3("3.6.2. Cấu hình máy chủ HTTP")
    r.code(
        "server {\n"
        "    listen 80;\n"
        "    listen [::]:80;\n"
        "    server_name __DOMAIN__;\n"
        "    server_tokens off;\n"
        "\n"
        "    # Cho phép upload CV/ảnh tối đa 10MB\n"
        "    client_max_body_size 10m;\n"
        "\n"
        "    include /etc/nginx/snippets/findwork-locations.conf;\n"
        "}",
        caption="nginx/templates/http.conf (trích đoạn)",
    )
    r.p(
        "Khi chưa có chứng chỉ, template HTTP được dùng và toàn bộ lưu lượng đi qua cổng 80. Đây là "
        "trạng thái mặc định khi mới dựng hệ thống, trước khi chạy init-letsencrypt.sh."
    )

    r.h3("3.6.3. Cấu hình HTTPS và chuyển hướng")
    r.p(
        "Template SSL gồm hai server block: một block cổng 80 chỉ để xử lý ACME challenge và chuyển "
        "hướng mọi request khác sang HTTPS, một block cổng 443 cấu hình TLS, HSTS và include các "
        "location dùng chung. Hai endpoint health và nginx_status được giữ lại trên HTTP để Docker "
        "healthcheck và Prometheus hoạt động ổn định."
    )
    r.code(
        "server {\n"
        "    listen 443 ssl;\n"
        "    listen [::]:443 ssl;\n"
        "    http2 on;\n"
        "    server_name __DOMAIN__;\n"
        "\n"
        "    ssl_certificate     /etc/letsencrypt/live/__DOMAIN__/fullchain.pem;\n"
        "    ssl_certificate_key /etc/letsencrypt/live/__DOMAIN__/privkey.pem;\n"
        "    ssl_protocols TLSv1.2 TLSv1.3;\n"
        "    ssl_session_cache shared:SSL:10m;\n"
        "    ssl_stapling on;\n"
        "    ssl_stapling_verify on;\n"
        "\n"
        "    add_header Strict-Transport-Security \"max-age=31536000; includeSubDomains\" always;\n"
        "\n"
        "    include /etc/nginx/snippets/findwork-locations.conf;\n"
        "}",
        caption="nginx/templates/ssl.conf (trích đoạn)",
    )

    r.h3("3.6.4. Các location quan trọng")
    r.p(
        "Snippet location là phần cấu hình có ảnh hưởng lớn nhất đến hành vi hệ thống. Bảng dưới đây "
        "tóm tắt từng location và lý do tồn tại."
    )
    r.table(
        ["Location", "Chuyển đến", "Vai trò"],
        [
            ["/.well-known/acme-challenge/", "thư mục webroot", "Phục vụ thử thách của Let's Encrypt."],
            ["= /health", "frontend:3000", "Health check của frontend, dùng cho Docker và Blackbox."],
            ["= /api/health", "backend:8080", "Health check của backend kèm kiểm tra cơ sở dữ liệu."],
            ["~ ^/api/auth/(login|register)$", "backend:8080", "Giới hạn tần suất chặt (burst 5) chống brute-force."],
            ["/api/", "backend:8080", "Toàn bộ API, tắt buffer để hỗ trợ streaming SSE."],
            ["/_next/static/", "frontend:3000", "Cache một năm, immutable."],
            ["tệp ảnh/font", "frontend:3000", "Cache 30 ngày, loại trừ /api/ để không cướp route."],
            ["/", "frontend:3000", "SSR và client-side routing, hỗ trợ WebSocket upgrade."],
            ["= /nginx_status", "stub_status", "Metrics nội bộ, chỉ cho phép dải mạng private."],
        ],
        widths=[5.0, 3.6, 7.6],
        caption="Danh sách location trong Nginx và vai trò",
    )
    r.code(
        "location /api/ {\n"
        "    limit_req zone=findwork_api burst=60 nodelay;\n"
        "    proxy_pass http://findwork_backend;\n"
        "    proxy_http_version 1.1;\n"
        "    proxy_set_header Host $host;\n"
        "    proxy_set_header X-Real-IP $remote_addr;\n"
        "    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n"
        "    proxy_set_header X-Forwarded-Proto $scheme;\n"
        "    proxy_set_header Connection \"\";\n"
        "    proxy_connect_timeout 10s;\n"
        "    proxy_send_timeout 120s;\n"
        "    proxy_read_timeout 120s;\n"
        "    proxy_buffering off;\n"
        "    proxy_cache off;\n"
        "}",
        caption="Location /api/ trong nginx/snippets/findwork-locations.conf",
    )
    r.p(
        "Việc tắt proxy_buffering ở /api/ là để các phản hồi streaming của trợ lý AI (Server-Sent "
        "Events) đến được trình duyệt ngay khi backend sinh ra, thay vì bị Nginx giữ lại cho đủ gói. "
        "Đây là chi tiết dễ bị bỏ qua nhưng ảnh hưởng trực tiếp đến trải nghiệm người dùng."
    )

    r.h3("3.6.5. Cấp chứng chỉ Let's Encrypt")
    r.p(
        "Script init-letsencrypt.sh tự động hóa toàn bộ quá trình: đọc DOMAIN và LETSENCRYPT_EMAIL từ "
        "biến môi trường hoặc từ .env, tạo thư mục cần thiết, dùng chứng chỉ giả để Nginx khởi động "
        "được, xin chứng chỉ thật qua webroot, sau đó render lại template SSL và khởi động lại Nginx."
    )
    r.code(
        "docker run --rm \\\n"
        "  -v \"$(pwd)/nginx/certbot/conf:/etc/letsencrypt\" \\\n"
        "  -v \"$(pwd)/nginx/certbot/www:/var/www/certbot\" \\\n"
        "  certbot/certbot certonly --webroot -w /var/www/certbot \\\n"
        "  -d \"${DOMAIN}\" --email \"${EMAIL}\" \\\n"
        "  --agree-tos --no-eff-email --force-renewal\n"
        "\n"
        "DOMAIN=\"${DOMAIN}\" bash scripts/render-nginx.sh\n"
        "docker compose -f docker-compose.prod.yml restart nginx",
        caption="Trích đoạn scripts/init-letsencrypt.sh",
    )
    r.p(
        "Trong docker-compose.prod.yml, container certbot chạy vòng lặp renew mỗi 12 giờ. Nhờ đó "
        "chứng chỉ được gia hạn tự động trước khi hết hạn 90 ngày, không cần can thiệp thủ công."
    )

    # 3.7
    r.h2("3.7. Dàn xếp hệ thống với Docker Compose")

    r.h3("3.7.1. Hai tệp Compose cho hai mục đích")
    r.p(
        "Đồ án sử dụng hai tệp Compose. docker-compose.yml dùng cho môi trường phát triển và tự host: "
        "nó build image từ source, phù hợp để kiểm thử toàn bộ thay đổi. docker-compose.prod.yml dùng "
        "cho production: nó chỉ pull image đã build từ GHCR, không build trên server, nhờ đó thời gian "
        "triển khai ngắn và môi trường nhất quán với những gì đã kiểm tra trong CI."
    )
    r.p(
        "Việc tách hai tệp cũng giúp tránh một sai lầm phổ biến: build trên server production khiến "
        "máy chủ vừa thiếu RAM vừa phụ thuộc vào mã nguồn tại chỗ, dẫn đến tình trạng image khác nhau "
        "giữa các lần deploy."
    )

    r.h3("3.7.2. Định nghĩa các dịch vụ")
    r.code(
        "services:\n"
        "  backend:\n"
        "    build: { context: ./backend, dockerfile: Dockerfile }\n"
        "    image: findwork-backend:local\n"
        "    env_file: [.env]\n"
        "    environment:\n"
        "      SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE:-prod}\n"
        "      SPRING_DATASOURCE_URL: ${SPRING_DATASOURCE_URL:?Thiếu SPRING_DATASOURCE_URL}\n"
        "      JWT_SECRET: ${JWT_SECRET:?Thiếu JWT_SECRET}\n"
        "      APP_CORS_ALLOWED_ORIGINS: ${APP_CORS_ALLOWED_ORIGINS:-http://localhost}\n"
        "    expose: [\"8080\"]\n"
        "    healthcheck:\n"
        "      test: [\"CMD-SHELL\", \"wget -qO- http://127.0.0.1:8080/api/health || exit 1\"]\n"
        "      interval: 30s\n"
        "      timeout: 5s\n"
        "      retries: 5\n"
        "      start_period: 60s\n"
        "    restart: unless-stopped",
        caption="Định nghĩa service backend trong docker-compose.yml (trích đoạn)",
    )
    r.p(
        "Các service còn lại có cấu trúc tương tự. Điểm đáng chú ý là frontend khai báo "
        "depends_on backend với condition service_healthy, còn nginx depends_on cả frontend và "
        "backend. Nhờ đó thứ tự khởi động đúng và Nginx không trả 502 trong giai đoạn đầu."
    )

    r.h3("3.7.3. Mạng, volume và giới hạn tài nguyên")
    r.p(
        "Tất cả service dùng chung mạng findwork (bridge), nhờ đó gọi nhau bằng tên service. Chỉ "
        "nginx publish cổng 80/443; backend và frontend dùng expose. PostgreSQL tự host (nếu bật) "
        "dùng volume postgres_data để dữ liệu không mất khi container bị tạo lại."
    )
    r.p(
        "Mỗi service đều đặt giới hạn tài nguyên. Với máy chủ 1 GB RAM, giới hạn này là bắt buộc: "
        "backend 512 MB, frontend 512 MB, và JVM được cấu hình -Xmx320m. Nếu không giới hạn, JVM có "
        "thể chiếm hết RAM và khiến kernel kết thúc tiến trình (OOM kill), gây lỗi khó chẩn đoán."
    )
    r.code(
        "networks:\n"
        "  findwork:\n"
        "    name: findwork\n"
        "    driver: bridge\n"
        "\n"
        "volumes:\n"
        "  postgres_data:\n"
        "\n"
        "# Giới hạn tài nguyên cho backend\n"
        "deploy:\n"
        "  resources:\n"
        "    limits: { cpus: \"1.0\", memory: 512M }\n"
        "    reservations: { memory: 128M }",
        caption="Mạng, volume và giới hạn tài nguyên",
    )

    r.h3("3.7.4. Cấu hình logging")
    r.p(
        "Mỗi service dùng driver json-file với max-size 10 MB và max-file 3 (production là 20 MB và "
        "5 tệp). Nếu không giới hạn, log container có thể tăng đến vài GB sau vài tuần và làm đầy ổ "
        "đĩa – một sự cố rất phổ biến với ứng dụng chạy lâu ngày."
    )

    # 3.8
    r.h2("3.8. Khởi chạy hệ thống")

    r.h3("3.8.1. Lệnh khởi chạy")
    r.code(
        "# Môi trường phát triển / tự host\n"
        "cp .env.example .env\n"
        "bash scripts/render-nginx.sh\n"
        "docker compose up -d --build\n"
        "\n"
        "# Production (image từ GHCR)\n"
        "docker compose -f docker-compose.prod.yml pull\n"
        "docker compose -f docker-compose.prod.yml up -d --remove-orphans\n"
        "\n"
        "# Kiểm tra\n"
        "docker compose ps\n"
        "curl -fsS http://localhost/health\n"
        "curl -fsS http://localhost/api/health",
        caption="Các lệnh khởi chạy hệ thống",
    )

    r.h3("3.8.2. Kiểm tra sau khởi chạy")
    r.p(
        "Script smoke-test.sh kiểm tra ba endpoint quan trọng và trả mã lỗi nếu bất kỳ endpoint nào "
        "không trả 200. Script nhận BASE_URL qua biến môi trường nên dùng được cho cả localhost và "
        "tên miền production."
    )
    r.code(
        "BASE_URL=\"${BASE_URL:-http://localhost}\"\n"
        "\n"
        "check() {\n"
        "  local path=\"$1\"\n"
        "  local code\n"
        "  code=\"$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 \"${BASE_URL}${path}\")\"\n"
        "  if [[ \"${code}\" != \"200\" ]]; then\n"
        "    echo \"FAIL ${path} -> ${code}\" >&2\n"
        "    return 1\n"
        "  fi\n"
        "  echo \"OK   ${path} -> ${code}\"\n"
        "}\n"
        "\n"
        "check /health\n"
        "check /api/health\n"
        "check /api/public/jobs?page=0\\&size=1",
        caption="Trích đoạn scripts/smoke-test.sh",
    )

    # 3.9
    r.h2("3.9. Thiết lập CI/CD với GitHub Actions")

    r.h3("3.9.1. Workflow CI")
    r.p(
        "Workflow ci.yml gồm bốn job chạy song song hoặc theo thứ tự phụ thuộc. Job backend cài Java "
        "21, dùng cache Maven và đóng gói JAR; job frontend cài Node 22, chạy npm ci, lint, kiểm tra "
        "kiểu và build; job docker build cả hai image với cache Buildx; job security quét lỗ hổng "
        "bằng Trivy ở chế độ báo cáo."
    )
    r.code(
        "name: CI\n"
        "on:\n"
        "  pull_request: { branches: [main, viu-branch] }\n"
        "  push:         { branches: [main, viu-branch] }\n"
        "  workflow_dispatch:\n"
        "\n"
        "jobs:\n"
        "  backend:\n"
        "    runs-on: ubuntu-latest\n"
        "    defaults: { run: { working-directory: backend } }\n"
        "    steps:\n"
        "      - uses: actions/checkout@v4\n"
        "      - uses: actions/setup-java@v4\n"
        "        with: { distribution: temurin, java-version: \"21\", cache: maven }\n"
        "      - run: mvn -B -ntp -DskipTests package\n"
        "      - uses: actions/upload-artifact@v4\n"
        "        with: { name: backend-jar, path: backend/target/*.jar }",
        caption=".github/workflows/ci.yml (trích đoạn)",
    )
    r.p(
        "Quyết định bỏ qua kiểm thử runtime của backend được ghi rõ trong tài liệu CI/CD: các test "
        "hiện tại cần PostgreSQL thật, trong khi runner CI không có sẵn. Giải pháp đầy đủ là dùng "
        "Testcontainers; điều này được nêu trong phần hướng phát triển."
    )

    r.h3("3.9.2. Workflow CD")
    r.p(
        "Workflow deploy.yml chạy khi push lên main. Nó tạo tag từ 12 ký tự đầu của commit SHA, đăng "
        "nhập GHCR bằng GITHUB_TOKEN, build và push hai image với hai tag (SHA và latest), sau đó SSH "
        "vào máy chủ để cập nhật mã nguồn và chạy script deploy."
    )
    r.code(
        "  deploy:\n"
        "    needs: build-and-push\n"
        "    runs-on: ubuntu-latest\n"
        "    steps:\n"
        "      - name: Deploy qua SSH\n"
        "        uses: appleboy/ssh-action@v1\n"
        "        with:\n"
        "          host: ${{ secrets.VPS_HOST }}\n"
        "          username: ${{ secrets.VPS_USER }}\n"
        "          key: ${{ secrets.VPS_SSH_KEY }}\n"
        "          port: ${{ secrets.VPS_PORT }}\n"
        "          script: |\n"
        "            set -e\n"
        "            cd ${{ secrets.DEPLOY_PATH }}\n"
        "            git fetch origin main && git reset --hard origin/main\n"
        "            echo \"${{ secrets.GITHUB_TOKEN }}\" | docker login ghcr.io -u ${{ github.actor }} --password-stdin\n"
        "            export BACKEND_IMAGE=ghcr.io/${{ github.repository }}-backend:${{ env.IMAGE_TAG }}\n"
        "            export FRONTEND_IMAGE=ghcr.io/${{ github.repository }}-frontend:${{ env.IMAGE_TAG }}\n"
        "            bash scripts/deploy.sh",
        caption=".github/workflows/deploy.yml (trích đoạn)",
    )

    r.h3("3.9.3. Cơ chế rollback")
    r.p(
        "Rollback được thiết kế ở hai mức. Mức tự động nằm trong scripts/deploy.sh: trước khi cập "
        "nhật, script lưu image đang chạy vào thư mục .deploy; sau khi cập nhật, script chờ health "
        "check và gọi thử /health, /api/health; nếu bất kỳ bước nào thất bại, script export lại image "
        "cũ và chạy compose up để quay về trạng thái trước đó."
    )
    r.p(
        "Mức thủ công là workflow rollback.yml, cho phép nhập tag SHA và triển khai lại đúng phiên "
        "bản đó. Hai mức này bổ sung cho nhau: mức tự động xử lý sự cố ngay lập tức, mức thủ công "
        "dùng khi cần quay về một phiên bản cụ thể sau khi đã phân tích."
    )
    r.code(
        "rollback() {\n"
        "  log \"Bắt đầu rollback...\"\n"
        "  if [[ -f \"${PREVIOUS_BACKEND_FILE}\" ]]; then\n"
        "    BACKEND_IMAGE=\"$(cat \"${PREVIOUS_BACKEND_FILE}\")\"\n"
        "    export BACKEND_IMAGE\n"
        "  fi\n"
        "  if [[ -f \"${PREVIOUS_FRONTEND_FILE}\" ]]; then\n"
        "    FRONTEND_IMAGE=\"$(cat \"${PREVIOUS_FRONTEND_FILE}\")\"\n"
        "    export FRONTEND_IMAGE\n"
        "  fi\n"
        "  docker compose -f \"${COMPOSE_FILE}\" up -d --remove-orphans || true\n"
        "}",
        caption="Hàm rollback trong scripts/deploy.sh",
    )

    r.h3("3.9.4. Secrets và biến cần khai báo")
    r.table(
        ["Tên", "Loại", "Mô tả"],
        [
            ["VPS_HOST", "Secret", "Địa chỉ IP hoặc tên miền máy chủ."],
            ["VPS_USER", "Secret", "Tài khoản SSH, ví dụ ubuntu."],
            ["VPS_PORT", "Secret", "Cổng SSH, mặc định 22."],
            ["VPS_SSH_KEY", "Secret", "Khóa riêng tư dùng để SSH."],
            ["DEPLOY_PATH", "Secret", "Thư mục source trên máy chủ, ví dụ /opt/findwork."],
            ["NEXT_PUBLIC_API_URL", "Variable", "URL API nhúng vào bundle, mặc định /api."],
        ],
        widths=[5.0, 2.6, 8.6],
        caption="Secrets và variables cần khai báo trên GitHub",
    )
    r.p(
        "Một lưu ý thực tế: nếu image để chế độ private, mỗi lần deploy trên server đều phải đăng nhập "
        "GHCR. Workflow đã xử lý việc này, nhưng khi deploy thủ công cần chạy docker login trước, "
        "nếu không sẽ gặp lỗi denied khi pull."
    )

    # 3.10
    r.h2("3.10. Thiết lập giám sát")
    r.p(
        "Stack giám sát nằm trong monitoring/docker-compose.monitoring.yml, tham gia mạng findwork và "
        "chỉ bind cổng ra 127.0.0.1. Prometheus cấu hình scrape sáu target: chính nó, node-exporter, "
        "cadvisor, nginx-exporter, và hai probe Blackbox cho /health và /api/health."
    )
    r.code(
        "scrape_configs:\n"
        "  - job_name: prometheus\n"
        "    static_configs: [{ targets: [\"localhost:9090\"] }]\n"
        "  - job_name: node\n"
        "    static_configs: [{ targets: [\"node-exporter:9100\"] }]\n"
        "  - job_name: cadvisor\n"
        "    static_configs: [{ targets: [\"cadvisor:8080\"] }]\n"
        "  - job_name: nginx\n"
        "    static_configs: [{ targets: [\"nginx-exporter:9113\"] }]\n"
        "  - job_name: blackbox\n"
        "    metrics_path: /probe\n"
        "    params: { module: [http_2xx] }\n"
        "    static_configs:\n"
        "      - targets:\n"
        "          - http://nginx/health\n"
        "          - http://nginx/api/health\n"
        "    relabel_configs:\n"
        "      - source_labels: [__address__]\n"
        "        target_label: __param_target\n"
        "      - target_label: __address__\n"
        "        replacement: blackbox-exporter:9115",
        caption="monitoring/prometheus/prometheus.yml (trích đoạn)",
    )
    r.p(
        "Dashboard được provision qua hai tệp YAML trong thư mục provisioning: datasource trỏ tới "
        "http://prometheus:9090 và dashboard provider trỏ tới thư mục chứa JSON. Nhờ đó khi khởi "
        "động, Grafana tự tạo datasource và dashboard mà không cần thao tác tay."
    )

    # 3.11
    r.h2("3.11. Sao lưu và phục hồi dữ liệu")
    r.p(
        "Script backup-db.sh dùng pg_dump ở định dạng custom (-Fc) để có thể phục hồi chọn lọc bằng "
        "pg_restore. Script đọc thông tin kết nối từ biến môi trường hoặc từ .env, chạy pg_dump trong "
        "container PostgreSQL cùng phiên bản major, nén và đặt tên theo thời gian, sau đó xóa các bản "
        "sao lưu cũ hơn số ngày lưu trữ."
    )
    r.code(
        "docker run --rm \\\n"
        "  -e PGPASSWORD=\"${PGPASSWORD}\" \\\n"
        "  -v \"${HOST_BACKUP_DIR}:/backups\" \\\n"
        "  \"${PG_IMAGE}\" \\\n"
        "  pg_dump -h \"${PGHOST}\" -p \"${PGPORT}\" -U \"${PGUSER}\" \\\n"
        "    -d \"${PGDATABASE}\" -Fc -f \"/backups/${FILENAME}\"\n"
        "\n"
        "# Xóa bản sao lưu cũ hơn RETENTION_DAYS\n"
        "find \"${BACKUP_DIR}\" -name 'findwork_*.dump' \\\n"
        "  -mtime \"+${RETENTION_DAYS}\" -delete",
        caption="Trích đoạn scripts/backup-db.sh",
    )
    r.p(
        "Script restore-db.sh làm ngược lại: nhận đường dẫn tệp dump, xác nhận trước khi ghi đè, dùng "
        "pg_restore với --clean --if-exists để dựng lại schema. Cả hai script đều có tham số hóa "
        "PG_IMAGE để tránh lỗi khi phiên bản client cũ hơn server – một lỗi thường gặp với "
        "pg_dump."
    )
    r.p(
        "Để tự động hóa, có thể thêm một dòng cron trên máy chủ: 0 2 * * * cd /opt/findwork && bash "
        "scripts/backup-db.sh. Nên kiểm tra định kỳ bằng cách phục hồi thử vào một cơ sở dữ liệu tạm, "
        "vì bản sao lưu chưa được kiểm tra phục hồi thì chưa thể coi là an toàn."
    )

    # 3.12
    r.h2("3.12. Các biện pháp bảo mật đã áp dụng")
    r.table(
        ["Lớp", "Biện pháp", "Mục đích"],
        [
            ["Mã nguồn", "Không hard-code secret; .env bị gitignore; có .env.example.", "Tránh lộ khóa khi chia sẻ mã."],
            ["Container", "Chạy bằng user không phải root; image JRE/Alpine tối giản.", "Giảm thiệt hại nếu bị khai thác."],
            ["Mạng", "Chỉ publish 80/443; Prometheus/Grafana bind 127.0.0.1.", "Giảm bề mặt tấn công."],
            ["Tường lửa", "UFW chỉ mở 22/80/443; Security Group giới hạn SSH theo IP.", "Chặn truy cập trái phép."],
            ["Nginx", "server_tokens off, security header, limit_req, chặn /nginx_status.", "Giảm dò quét và brute-force."],
            ["TLS", "TLS 1.2/1.3, HSTS sau khi có chứng chỉ, OCSP stapling.", "Bảo vệ dữ liệu trên đường truyền."],
            ["Xác thực", "JWT stateless, BCrypt, phân quyền theo vai trò.", "Kiểm soát truy cập đúng phạm vi."],
            ["CI/CD", "Secret GitHub, GITHUB_TOKEN quyền tối thiểu, Trivy scan.", "Bảo vệ pipeline và phát hiện lỗ hổng."],
            ["Dữ liệu", "Sao lưu định dạng custom, lưu 7 ngày, có script phục hồi.", "Giảm rủi ro mất dữ liệu."],
        ],
        widths=[2.8, 8.4, 5.0],
        caption="Các lớp bảo mật và biện pháp tương ứng",
    )
    r.p(
        "Một điểm cần nhấn mạnh là JWT_SECRET bắt buộc phải truyền qua biến môi trường. Trước khi "
        "chỉnh sửa, giá trị này nằm trong application.yml với nội dung mặc định – rủi ro nghiêm trọng "
        "vì bất kỳ ai đọc mã nguồn đều có thể giả mạo token. Cấu hình hiện tại dùng cú pháp "
        "${JWT_SECRET} và Compose dùng ${JWT_SECRET:?} để dừng ngay nếu thiếu."
    )

    # 3.13
    r.h2("3.13. Tổng kết chương")
    r.p(
        "Chương 3 đã trình bày đầy đủ quá trình triển khai: chuẩn bị môi trường và hạ tầng, Docker "
        "hóa backend và frontend bằng multi-stage build, cấu hình Nginx làm reverse proxy với hai "
        "template HTTP/HTTPS, dàn xếp hệ thống bằng hai tệp Compose, thiết lập ba workflow CI/CD, bổ "
        "sung stack giám sát, script sao lưu – phục hồi và các biện pháp bảo mật."
    )
    r.p(
        "Mỗi phần đều kèm trích đoạn cấu hình thật và lý do của từng quyết định. Những chi tiết như "
        "tắt proxy_buffering cho SSE, giới hạn log json-file, hay truyền NEXT_PUBLIC_API_URL lúc build "
        "là kinh nghiệm thực tế, không phải cấu hình mặc định. Chương 4 sẽ trình bày kết quả chạy thật "
        "của toàn bộ hệ thống và đánh giá."
    )
