"""Nội dung báo cáo - Phần 2: Chương 2 (Phân tích và thiết kế) và Chương 3 (Triển khai hệ thống).
Chuẩn hóa theo cấu trúc mẫu báo cáo của giảng viên.
"""

from __future__ import annotations


def build(r):
    # ==================================================================
    # CHƯƠNG 2
    # ==================================================================
    r.h1("CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG")

    # 2.1
    r.h2("2.1. Mục tiêu của đồ án")

    r.h3("2.1.1. Mục tiêu tổng quát")
    r.p(
        "Chuyển đổi toàn bộ quy trình vận hành và triển khai ứng dụng web fullstack FindWork từ phương "
        "thức thủ công trên máy phát triển cá nhân sang quy trình chuẩn hóa theo văn hóa DevOps: đóng "
        "gói hoàn toàn bằng Docker, tự động hóa toàn bộ đường ống kiểm thử và triển khai liên tục "
        "(CI/CD), đồng thời đưa hệ thống vào vận hành ổn định trên hạ tầng điện toán đám mây với tên miền "
        "chính thức và chứng chỉ bảo mật SSL."
    )

    r.h3("2.1.2. Mục tiêu cụ thể")
    r.bullets(
        [
            "Docker hóa toàn bộ các dịch vụ: Xây dựng Dockerfile tối ưu (Multi-stage build) cho Backend Spring Boot 4 (Java 21) và Frontend Next.js 16 (React 19).",
            "Đóng gói và quản lý CSDL: Vận hành PostgreSQL 16 trong Docker container an toàn với volume lưu trữ dữ liệu bền vững (persistent storage).",
            "Thiết lập Reverse Proxy: Triển khai Nginx làm điểm tiếp nhận duy nhất, định tuyến API, nén tệp, cache tĩnh và cấu hình bảo mật SSL Let's Encrypt.",
            "Tự động hóa CI/CD: Xây dựng GitHub Actions workflow tự động kiểm thử mã nguồn, quét lỗ hổng bảo mật Trivy, build image đẩy lên GHCR và SSH deploy trực tiếp lên máy chủ.",
            "Cơ chế tự phục hồi và giám sát: Tích hợp healthcheck cho từng dịch vụ và cơ chế tự động rollback về phiên bản ổn định trước đó nếu triển khai thất bại.",
        ]
    )

    r.h3("2.1.3. Mục tiêu về trải nghiệm người dùng")
    r.bullets(
        [
            "Truy cập thống nhất và bảo mật: Người dùng truy cập qua một tên miền duy nhất với giao thức HTTPS, không gặp lỗi CORS hay cảnh báo chứng chỉ.",
            "Tốc độ tải trang tối ưu: Thời gian tải trang đầu tiên dưới 2 giây nhờ Nginx nén gzip và bộ đệm tệp tĩnh.",
            "Tính liên tục của dịch vụ: Giảm thiểu tối đa thời gian gián đoạn (downtime) khi cập nhật phiên bản mới.",
        ]
    )

    # 2.2
    r.h2("2.2. Bài toán cần giải quyết")

    r.h3("2.2.1. Ứng dụng fullstack truyền thống khó triển khai và bảo trì")
    r.p(
        "Cách tiếp cận truyền thống là cài đặt trực tiếp JDK 21, Node.js 22 và PostgreSQL lên máy chủ. "
        "Phương pháp này bộc lộ nhiều rủi ro: xung đột phiên bản thư viện, khó tái tạo môi trường khi "
        "cần mở rộng sang máy chủ mới và thiếu sự cô lập tài nguyên giữa các thành phần."
    )

    r.h3("2.2.2. Next.js và vấn đề biến môi trường build-time")
    r.p(
        "Khác với các ứng dụng phía máy chủ thông thường, Next.js phân tách biến môi trường thành hai loại: "
        "biến máy chủ (chạy thời điểm runtime) và biến công khai có tiền tố NEXT_PUBLIC_ (được nung trực tiếp "
        "vào mã JavaScript tải về trình duyệt tại thời điểm BUILD). Nếu không truyền biến NEXT_PUBLIC_API_URL "
        "trong quá trình build image, giao diện người dùng sẽ không thể kết nối tới Backend."
    )

    r.h3("2.2.3. Đảm bảo tính nhất quán giữa các dịch vụ (Frontend – Backend – Database)")
    r.p(
        "Hệ thống gồm 3 thành phần phụ thuộc chặt chẽ: Backend cần kết nối CSDL sẵn sàng trước khi nạp dữ "
        "liệu; Frontend cần Backend sẵn sàng; Nginx cần định tuyến đúng địa chỉ nội bộ. Đồ án giải quyết bằng "
        "cơ chế depends_on kết hợp condition: service_healthy trong Docker Compose."
    )

    r.h3("2.2.4. Tự động hóa hoàn toàn quy trình triển khai")
    r.p(
        "Mỗi thay đổi mã nguồn trên kho lưu trữ cần được tự động kiểm tra cú pháp, đóng gói phiên bản bất biến "
        "(gắn nhãn Git commit SHA) và tự động cập nhật lên máy chủ mà không cần can thiệp thủ công."
    )

    # 2.3
    r.h2("2.3. Phân tích yêu cầu hệ thống")

    r.h3("2.3.1. Yêu cầu chức năng")
    r.bullets(
        [
            "Cổng thông tin ứng viên: Tìm kiếm việc làm, quản lý hồ sơ, tạo CV trực tuyến, công cụ AI hỗ trợ viết CV và luyện phỏng vấn.",
            "Cổng nhà tuyển dụng (ATS): Đăng tin tuyển dụng, sàng lọc ứng viên, lịch phỏng vấn và xuất báo cáo.",
            "Cổng quản trị hệ thống: Quản lý người dùng, doanh nghiệp, kiểm duyệt tin và phân quyền vai trò.",
            "Hệ thống API RESTful: Cung cấp đầy đủ các endpoint xác thực JWT, nghiệp vụ tuyển dụng và AI.",
        ]
    )

    r.h3("2.3.2. Yêu cầu phi chức năng")
    r.bullets(
        [
            "Tính sẵn sàng và tự phục hồi: Tự động khởi động lại container khi gặp lỗi không mong muốn.",
            "Bảo mật đa tầng: Không lưu trữ thông tin nhạy cảm trong mã nguồn; sử dụng biến môi trường và GitHub Secrets.",
            "Hiệu năng: Giới hạn tài nguyên CPU/RAM cho từng container nhằm đảm bảo máy chủ không bị quá tải.",
            "Tính khả lập: Quy trình triển khai có thể tái lặp 100% trên bất kỳ máy chủ nào chỉ với các lệnh script.",
        ]
    )

    r.h3("2.3.3. Giới hạn của hệ thống hiện tại")
    r.bullets(
        [
            "Hệ thống vận hành trên một máy chủ đơn lẻ (single-node), chưa áp dụng cụm cân bằng tải đa vùng.",
            "Cơ sở dữ liệu PostgreSQL được tự host trong Docker container trên máy chủ; Supabase được sử dụng riêng biệt cho mục đích lưu trữ tệp tin.",
        ]
    )

    # 2.4
    r.h2("2.4. Kiến trúc tổng quan của hệ thống")

    r.h3("2.4.1. Kiến trúc 3 tầng được container hóa hoàn toàn")
    r.p(
        "Hệ thống tuân thủ mô hình kiến trúc 3 tầng tiêu chuẩn, trong đó từng tầng được đóng gói độc lập "
        "trong các Docker container riêng biệt:"
    )
    r.bullets(
        [
            "Tầng Trình bày (Presentation Tier): Giao diện người dùng Next.js 16 và máy chủ web Nginx Reverse Proxy.",
            "Tầng Nghiệp vụ (Application Tier): Ứng dụng Backend Spring Boot 4 xử lý logic nghiệp vụ và bảo mật JWT.",
            "Tầng Dữ liệu (Data Tier): Cơ sở dữ liệu PostgreSQL 16 (chạy container findwork-postgres) và Supabase Storage (lưu trữ CV, ảnh).",
        ]
    )
    r.figure("hinh-05-kien-truc.png", "Kiến trúc 3 tầng tổng quan của hệ thống FindWork", width_cm=14.5)

    r.h3("2.4.2. Nguyên tắc thiết kế kiến trúc")
    r.bullets(
        [
            "Cổng vào duy nhất (Single Point of Entry): Chỉ có cổng 80 và 443 của Nginx được công khai ra ngoài Internet. Các dịch vụ Backend và CSDL chỉ giao tiếp nội bộ trong mạng ảo Docker.",
            "Cấu hình dưới dạng mã (Infrastructure as Code - IaC): Toàn bộ cấu hình Docker, Nginx, kịch bản triển khai và CI/CD được lưu trữ và quản lý phiên bản trong Git.",
            "Phân tách thông tin bảo mật (Secret Separation): Mọi khóa bí mật (JWT Secret, Database Password, API Keys) được nạp thông qua biến môi trường (.env).",
        ]
    )

    # 2.5
    r.h2("2.5. Sơ đồ kiến trúc triển khai trên AWS EC2")
    r.p(
        "Mô hình triển khai thực tế trên máy chủ đám mây (Cloud VPS / AWS EC2): Nginx tiếp nhận các kết nối "
        "từ người dùng bên ngoài, giải mã SSL Let's Encrypt và phân phối lưu lượng vào mạng nội bộ "
        "findwork-net tới Backend và Database."
    )
    r.figure("hinh-06-trien-khai.png", "Sơ đồ kiến trúc triển khai trên máy chủ đám mây AWS EC2", width_cm=14.5)

    # ==================================================================
    # CHƯƠNG 3
    # ==================================================================
    r.h1("CHƯƠNG 3. TRIỂN KHAI HỆ THỐNG VỚI DOCKER VÀ DEVOPS")

    # 3.1
    r.h2("3.1. Công nghệ và công cụ sử dụng")
    r.p("Danh mục các công nghệ và công cụ cốt lõi được sử dụng trong dự án:")
    r.bullets(
        [
            "Hạ tầng máy chủ: Cloud VPS Ubuntu 24.04 LTS (cấu hình chuẩn tương đương AWS EC2).",
            "Đóng gói ứng dụng: Docker Engine v28 và Docker Compose v2.",
            "Backend: Java 21 OpenJDK, Spring Boot 4.1.1, Spring Security, Spring Data JPA.",
            "Frontend: Next.js 16.4.2 (App Router), React 19, TypeScript, Tailwind CSS.",
            "Cơ sở dữ liệu: PostgreSQL 16 Alpine trong Docker container (findwork-postgres).",
            "Lưu trữ tệp: Supabase Cloud Storage (bucket findwork-uploads).",
            "Reverse Proxy & Web Server: Nginx 1.27 Alpine, chứng chỉ SSL Let's Encrypt.",
            "CI/CD Pipeline: GitHub Actions, GitHub Container Registry (GHCR), Appleboy SSH Action.",
            "Bảo mật: Trivy Scanner (quét lỗ hổng mã nguồn và container filesystem).",
        ]
    )

    # 3.2
    r.h2("3.2. Cấu hình hạ tầng đám mây (AWS EC2)")
    r.p(
        "Hạ tầng được khởi tạo trên nền tảng đám mây với cấu hình máy chủ Ubuntu Linux 24.04 LTS (tương "
        "đương loại instance t3.small / t3.micro của AWS EC2)."
    )

    r.h3("3.2.1. Tạo và cấu hình Key Pair")
    r.p(
        "Để đảm bảo bảo mật tuyệt đối, máy chủ không kích hoạt xác thực mật khẩu SSH thông thường mà "
        "sử dụng cặp khóa mã hóa RSA (Key Pair). Khóa riêng tư (Private Key .key/.pem) được lưu trữ an toàn "
        "trên máy quản trị và nạp vào GitHub Secrets (VPS_SSH_KEY) phục vụ triển khai tự động."
    )

    r.h3("3.2.2. Cấu hình Security Group")
    r.p(
        "Bảng quy tắc tường lửa (Security Group / UFW) kiểm soát lưu lượng kết nối vào máy chủ:"
    )
    r.bullets(
        [
            "Port 22 (SSH): Cho phép truy cập dòng lệnh quản trị từ xa.",
            "Port 80 (HTTP): Tiếp nhận lưu lượng web thông thường để chuyển hướng tự động sang HTTPS.",
            "Port 443 (HTTPS): Tiếp nhận kết nối bảo mật SSL/TLS an toàn từ người dùng.",
            "Port 8080 (Backend) & Port 5432 (PostgreSQL): Đóng hoàn toàn với Internet bên ngoài, chỉ cho phép giao tiếp nội bộ qua mạng Docker findwork-net.",
        ]
    )

    # 3.3
    r.h2("3.3. Kết nối và cài đặt môi trường máy chủ")

    r.h3("3.3.1. Kết nối SSH từ Windows (PowerShell/icacls)")
    r.p(
        "Trên môi trường Windows, tệp khóa SSH cần được thiết lập quyền truy cập nghiêm ngặt bằng công cụ "
        "icacls để tránh cảnh báo lỗi bảo mật Permissions are too open:"
    )
    r.code(
        'icacls "ssh-key.key" /inheritance:r\n'
        'icacls "ssh-key.key" /grant:r "$($env:USERNAME):(R)"\n'
        'ssh -i "ssh-key.key" ubuntu@138.2.109.17',
        caption="Lệnh phân quyền khóa và kết nối SSH tới máy chủ",
    )

    r.h3("3.3.2. Cài đặt Docker và Docker Compose")
    r.p(
        "Quá trình cài đặt Docker Engine và Docker Compose Plugin trên máy chủ Ubuntu được thực hiện theo "
        "chuẩn chính thức:"
    )
    r.code(
        "sudo apt update && sudo apt install -y ca-certificates curl gnupg\n"
        "sudo install -m 0755 -d /etc/apt/keyrings\n"
        "curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg\n"
        "echo \"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo \"$VERSION_CODENAME\") stable\" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null\n"
        "sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin\n"
        "sudo usermod -aG docker $USER",
        caption="Các lệnh cài đặt Docker trên máy chủ Ubuntu",
    )

    r.h3("3.3.3. Sao chép mã nguồn (Git Clone)")
    r.p(
        "Mã nguồn dự án được đồng bộ về máy chủ tại thư mục làm việc /home/ubuntu/find-work thông qua Git:"
    )
    r.code(
        "git clone https://github.com/ThanhPhuocIT3905/find-work.git /home/ubuntu/find-work\n"
        "cd /home/ubuntu/find-work",
        caption="Lệnh tải mã nguồn dự án về máy chủ",
    )

    # 3.4
    r.h2("3.4. Xây dựng Docker Image cho các dịch vụ")

    r.h3("3.4.1. Cấu hình Dockerfile cho Backend (Spring Boot / Java 21)")
    r.p(
        "Dockerfile của Backend áp dụng kỹ thuật Multi-stage Build gồm 2 giai đoạn: Giai đoạn 1 "
        "(builder) sử dụng image maven:3.9-eclipse-temurin-21-alpine để biên dịch mã nguồn; Giai đoạn 2 "
        "(runtime) chỉ sử dụng image nhẹ eclipse-temurin:21-jre-alpine, chạy bằng user non-root để đảm bảo an toàn."
    )
    r.code(
        "# Giai đoạn 1: Build JAR\n"
        "FROM maven:3.9-eclipse-temurin-21-alpine AS builder\n"
        "WORKDIR /build\n"
        "COPY pom.xml .\n"
        "RUN mvn dependency:go-offline\n"
        "COPY src ./src\n"
        "RUN mvn clean package -DskipTests\n\n"
        "# Giai đoạn 2: Runtime tối giản\n"
        "FROM eclipse-temurin:21-jre-alpine\n"
        "WORKDIR /app\n"
        "RUN addgroup -S appgroup && adduser -S appuser -G appgroup\n"
        "COPY --from=builder /build/target/*.jar app.jar\n"
        "USER appuser\n"
        "EXPOSE 8080\n"
        "ENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]",
        caption="Cấu trúc Dockerfile Multi-stage của Backend Spring Boot",
    )

    r.h3("3.4.2. Cấu hình Dockerfile cho Frontend (Next.js 16)")
    r.p(
        "Frontend được đóng gói theo chế độ Next.js Standalone Output với base image node:22-alpine, "
        "chỉ giữ lại những file cần thiết để chạy máy chủ Node tối giản."
    )

    r.h3("3.4.3. Xử lý biến môi trường build-time cho Next.js")
    r.p(
        "Biến NEXT_PUBLIC_API_URL được truyền vào dưới dạng ARG trong Dockerfile và Docker Compose build "
        "args để nhúng giá trị /api ngay trong quá trình nung mã JavaScript:"
    )
    r.code(
        "ARG NEXT_PUBLIC_API_URL=/api\n"
        "ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL",
        caption="Khai báo ARG và ENV build-time cho Frontend",
    )

    # 3.5
    r.h2("3.5. Cấu hình Reverse Proxy với Nginx")

    r.h3("3.5.1. Tệp cấu hình Nginx")
    r.p(
        "Nginx đóng vai trò trung tâm điều phối lưu lượng. Cấu hình phân phối:"
    )
    r.code(
        "server {\n"
        "    listen 80;\n"
        "    server_name api.findworkvn.viuphuthien.id.vn;\n"
        "    return 301 https://$host$request_uri;\n"
        "}\n\n"
        "server {\n"
        "    listen 443 ssl http2;\n"
        "    server_name api.findworkvn.viuphuthien.id.vn;\n"
        "    ssl_certificate /etc/letsencrypt/live/.../fullchain.pem;\n"
        "    ssl_certificate_key /etc/letsencrypt/live/.../privkey.pem;\n\n"
        "    location /api/ {\n"
        "        proxy_pass http://127.0.0.1:8080/api/;\n"
        "        proxy_set_header Host $host;\n"
        "        proxy_set_header X-Real-IP $remote_addr;\n"
        "        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n"
        "        proxy_set_header X-Forwarded-Proto $scheme;\n"
        "    }\n"
        "}",
        caption="Trích đoạn cấu hình Reverse Proxy Nginx với SSL Let's Encrypt",
    )

    # 3.6
    r.h2("3.6. Dàn xếp hệ thống với Docker Compose")

    r.h3("3.6.1. Cấu trúc tệp docker-compose.prod.yml")
    r.p(
        "Tệp docker-compose.prod.yml định nghĩa toàn bộ hạ tầng dịch vụ môi trường production, sử dụng "
        "các image đã được CI/CD build và gắn tag trên GHCR."
    )

    r.h3("3.6.2. Định nghĩa các dịch vụ (Services)")
    r.bullets(
        [
            "backend: Chạy container findwork_backend từ image GHCR, cấu hình JVM giới hạn RAM, kết nối tới CSDL.",
            "frontend: Chạy container findwork_frontend trên cổng 3000 nội bộ.",
            "nginx: Tiếp nhận cổng 80/443, gắn volume chứng chỉ Let's Encrypt.",
            "certbot: Tự động gia hạn chứng chỉ SSL mỗi 12 giờ.",
        ]
    )

    r.h3("3.6.3. Cấu hình Mạng (Networking) và Lưu trữ (Volumes)")
    r.p(
        "Tất cả các dịch vụ cùng tham gia vào mạng bridge findwork-net. CSDL PostgreSQL lưu trữ dữ liệu "
        "bền vững thông qua Docker Volume tên postgres_data gắn trực tiếp trên máy chủ."
    )

    r.h3("3.6.4. Truyền biến môi trường cho các Dịch vụ")
    r.p(
        "Các biến môi trường được quản lý tập trung trong file .env trên máy chủ (được sao chép từ "
        ".env.production.example) và nạp tự động vào container khi khởi chạy."
    )

    # 3.7
    r.h2("3.7. Khởi chạy hệ thống")

    r.h3("3.7.1. Lệnh khởi chạy")
    r.p("Khởi động hệ thống bằng Docker Compose:")
    r.code(
        "docker compose -f docker-compose.prod.yml up -d",
        caption="Lệnh khởi động toàn bộ hệ thống ở chế độ nền",
    )

    r.h3("3.7.2. Kiểm tra kết nối cơ sở dữ liệu PostgreSQL")
    r.p(
        "Kiểm tra container PostgreSQL đang chạy và dữ liệu đã sẵn sàng:"
    )
    r.code(
        "docker ps | grep postgres\n"
        "docker exec -it findwork-postgres psql -U findwork -d findworkdb -c \"\\dt\"",
        caption="Lệnh kiểm tra các bảng dữ liệu trong PostgreSQL container",
    )

    # 3.8
    r.h2("3.8. Quy trình cập nhật tự động với CI/CD")
    r.p(
        "Khi lập trình viên hoàn thành tính năng và tạo Pull Request hoặc Push vào nhánh main, "
        "GitHub Actions tự động kích hoạt đường ống:"
    )
    r.bullets(
        [
            "Bước 1: Chạy song song các job kiểm thử mã nguồn (Frontend lint/typecheck, Backend build compile, quét bảo mật Trivy).",
            "Bước 2: Tự động build Docker Image và đẩy lên kho lưu trữ GitHub Container Registry (GHCR) với nhãn phiên bản là commit SHA.",
            "Bước 3: Sử dụng SSH Action kết nối tới máy chủ VPS, thực hiện git pull cấu hình mới nhất, docker pull image mới và kích hoạt kịch bản deploy.sh có hỗ trợ rollback tự động.",
        ]
    )
