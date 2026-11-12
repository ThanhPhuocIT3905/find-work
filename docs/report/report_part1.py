"""Nội dung báo cáo - Phần 1: Lời mở đầu và Chương 1 (Cơ sở lý thuyết).
Chuẩn hóa theo cấu trúc mẫu báo cáo của giảng viên.
"""

from __future__ import annotations


def build(r):
    # ==================================================================
    # LỜI MỞ ĐẦU
    # ==================================================================
    r.h1("LỜI MỞ ĐẦU")

    r.p(
        "Trong quy trình phát triển phần mềm hiện đại, khoảng cách giữa đội ngũ phát triển "
        "(Development) và đội ngũ vận hành hệ thống (Operations) từ lâu đã là rào cản lớn dẫn đến "
        "sự chậm trễ trong việc bàn giao sản phẩm, xung đột môi trường và rủi ro gián đoạn dịch vụ. "
        "Mô hình DevOps ra đời như một giải pháp toàn diện kết hợp văn hóa cộng tác, các phương pháp "
        "luận tiên tiến và chuỗi công cụ tự động hóa nhằm rút ngắn vòng đời phát triển, nâng cao chất "
        "lượng phát hành và đảm bảo tính sẵn sàng cao của hệ thống."
    )
    r.p(
        "FindWork là nền tảng tuyển dụng và tìm việc làm trực tuyến tích hợp trí tuệ nhân tạo (AI), "
        "được xây dựng theo kiến trúc hiện đại gồm: giao diện Frontend Next.js 16 (React 19), Backend "
        "RESTful API Spring Boot 4 trên nền tảng Java 21, hệ quản trị cơ sở dữ liệu quan hệ PostgreSQL 16 "
        "được tự host trong Docker container, cùng dịch vụ lưu trữ tệp tin đám mây Supabase Storage. "
        "Với quy mô ứng dụng fullstack phức tạp, việc triển khai và cấu hình thủ công trực tiếp lên "
        "máy chủ tiềm ẩn nhiều sai sót, khó đồng nhất môi trường và tốn kém thời gian vận hành."
    )
    r.p(
        "Nhằm giải quyết triệt để các hạn chế trên, đồ án tập trung nghiên cứu và xây dựng giải pháp: "
        "\"Triển khai Hệ thống Web Fullstack FindWork trên AWS EC2 bằng Docker và CI/CD\". Đồ án thực "
        "hiện đóng gói toàn bộ các dịch vụ bằng Docker, điều phối tự động qua Docker Compose, thiết lập "
        "Nginx làm Reverse Proxy xử lý định tuyến và bảo mật SSL, đồng thời xây dựng quy trình CI/CD "
        "hoàn chỉnh với GitHub Actions nhằm tự động hóa kiểm thử, build image và triển khai lên máy chủ."
    )
    r.p(
        "Báo cáo được bố cục thành 5 chương chính:"
    )
    r.bullets(
        [
            "Chương 1: Cơ sở lý thuyết – Tổng quan về DevOps, Linux Ubuntu, Docker, Nginx, AWS EC2 và CI/CD.",
            "Chương 2: Phân tích và thiết kế hệ thống – Phân tích yêu cầu, kiến trúc 3 tầng và mô hình triển khai.",
            "Chương 3: Triển khai hệ thống với Docker và DevOps – Chi tiết quy trình đóng gói, cấu hình Nginx, Compose và CI/CD.",
            "Chương 4: Kết quả thực nghiệm và đánh giá – Đánh giá giao diện, kiểm thử API, database, container và GitHub Actions.",
            "Chương 5: Kết luận và hướng phát triển – Tổng kết kết quả đạt được và định hướng mở rộng.",
        ]
    )

    # ==================================================================
    # CHƯƠNG 1
    # ==================================================================
    r.h1("CHƯƠNG 1. CƠ SỞ LÝ THUYẾT")

    # 1.1
    r.h2("1.1. Tổng quan về DevOps")

    r.h3("1.1.1. Khái niệm DevOps")
    r.p(
        "DevOps là sự kết hợp giữa hai thuật ngữ Development (Phát triển) và Operations (Vận hành). "
        "Đây không đơn thuần là một công cụ hay chức danh nghề nghiệp, mà là một triết lý, văn hóa làm "
        "việc thúc đẩy sự giao tiếp và cộng tác liên tục giữa các lập trình viên và kỹ sư hệ thống. "
        "DevOps loại bỏ tư duy làm việc biệt lập (silos), giúp toàn bộ đội ngũ cùng chịu trách nhiệm "
        "về chất lượng và độ ổn định của sản phẩm trong suốt vòng đời phần mềm."
    )
    r.figure("hinh-01-devops.png", "Mô hình tổng quan vòng đời của DevOps", width_cm=14.5)

    r.h3("1.1.2. Mục tiêu của DevOps")
    r.p("Mục tiêu cốt lõi của việc áp dụng mô hình DevOps bao gồm:")
    r.bullets(
        [
            "Rút ngắn thời gian đưa sản phẩm ra thị trường (Time to Market): Tự động hóa giúp các tính năng mới được phát hành nhanh chóng đến người dùng.",
            "Nâng cao tần suất phát hành (Deployment Frequency): Chuyển đổi từ các đợt phát hành lớn ngắt quãng sang các đợt cập nhật nhỏ, liên tục.",
            "Giảm thiểu tỷ lệ thất bại của các lần cập nhật (Change Failure Rate): Kiểm thử tự động giúp phát hiện và ngăn chặn lỗi ngay từ sớm.",
            "Rút ngắn thời gian phục hồi dịch vụ (Mean Time to Recovery - MTTR): Tự động hóa quy trình rollback và giám sát giúp khắc phục sự cố nhanh chóng.",
        ]
    )

    r.h3("1.1.3. Dev vs Ops: Những vấn đề thường gặp và cách DevOps giải quyết")
    r.p(
        "Trong mô hình phát triển phần mềm truyền thống, mâu thuẫn giữa Dev và Ops thường phát sinh "
        "từ mục tiêu đối lập: phía Dev muốn thay đổi nhanh chóng, trong khi phía Ops ưu tiên sự ổn định "
        "hệ thống. Các vấn đề điển hình và cách DevOps giải quyết:"
    )
    r.bullets(
        [
            "Vấn đề \"chạy được trên máy tôi\": Khác biệt về hệ điều hành, phiên bản thư viện giữa máy lập trình và máy chủ. DevOps giải quyết bằng công nghệ Container (Docker), đảm bảo ứng dụng chạy đồng nhất trên mọi môi trường.",
            "Triển khai thủ công dễ sai sót: Việc copy file và cấu hình thủ công qua SSH dễ gây lỗi do con người. DevOps tự động hóa toàn bộ qua kịch bản (script) và đường ống CI/CD.",
            "Thời gian phản hồi sự cố chậm: Thiếu công cụ giám sát tập trung khiến việc phát hiện lỗi phụ thuộc vào phản ánh của người dùng. DevOps tích hợp giám sát và cảnh báo thời gian thực.",
        ]
    )

    # 1.2
    r.h2("1.2. Linux và Ubuntu Server trong DevOps")

    r.h3("1.2.1. Vì sao dùng Linux trong DevOps")
    r.p(
        "Hệ điều hành Linux là nền tảng tiêu chuẩn công nghiệp cho hầu hết các máy chủ đám mây và hạ "
        "tầng DevOps hiện đại nhờ những ưu điểm vượt trội:"
    )
    r.bullets(
        [
            "Độ ổn định và hiệu năng cao: Quản lý bộ nhớ và tiến trình tối ưu, có khả năng hoạt động liên tục nhiều tháng hoặc nhiều năm mà không cần khởi động lại.",
            "Bảo mật mạnh mẽ: Mô hình phân quyền chặt chẽ (User, Group, Other) và cơ chế cô lập tiến trình an toàn.",
            "Nền tảng của Container: Docker dựa trực tiếp vào các tính năng của nhân Linux như cgroups (kiểm soát tài nguyên) và namespaces (cô lập môi trường).",
            "Mã nguồn mở và chi phí tối ưu: Tiết kiệm chi phí bản quyền, hỗ trợ cộng đồng rộng lớn.",
        ]
    )
    r.p(
        "Trong đồ án này, bản phân phối Ubuntu Server 22.04 / 24.04 LTS (Long Term Support) được lựa "
        "chọn làm hệ điều hành máy chủ nhờ sự tương thích hoàn hảo với hệ sinh thái Docker và AWS EC2."
    )

    r.h3("1.2.2. Các lệnh Linux cơ bản trong DevOps")
    r.p(
        "Các lệnh Linux thường dùng trong quá trình quản trị máy chủ và triển khai hệ thống:"
    )
    r.bullets(
        [
            "Quản lý thư mục và tệp: ls, cd, pwd, mkdir, rm, cp, mv, cat, nano.",
            "Phân quyền hệ thống: chmod (thay đổi quyền truy cập), chown (thay đổi quyền sở hữu), sudo (thực thi quyền root).",
            "Quản lý tiến trình và tài nguyên: ps aux, top, htop, df -h (dung lượng ổ đĩa), free -m (dung lượng RAM).",
            "Mạng và dịch vụ: curl, wget, netstat, ss -tulpn, systemctl (quản lý dịch vụ systemd), ufw (cấu hình tường lửa).",
        ]
    )

    # 1.3
    r.h2("1.3. Docker và Containerization")

    r.h3("1.3.1. Container là gì?")
    r.p(
        "Container là một đơn vị phần mềm tiêu chuẩn đóng gói mã nguồn ứng dụng cùng toàn bộ các thư viện "
        "phụ thuộc (dependencies), tệp cấu hình và môi trường thực thi cần thiết. Container chạy cô lập "
        "với các tiến trình khác trên hệ điều hành chủ nhưng dùng chung nhân (kernel) Linux, giúp đảm bảo "
        "ứng dụng chạy hoàn toàn đồng nhất ở bất kỳ máy tính hay môi trường đám mây nào."
    )

    r.h3("1.3.2. Ưu điểm của container so với máy ảo (VM)")
    r.p("So sánh giữa Container và Máy ảo truyền thống (Virtual Machine):")
    r.bullets(
        [
            "Tối ưu tài nguyên: Máy ảo yêu cầu cài đặt đầy đủ một hệ điều hành khách (Guest OS) riêng biệt, chiếm dung lượng hàng GB bộ nhớ. Container dùng chung nhân của Host OS nên chỉ nhẹ vài chục đến vài trăm MB.",
            "Tốc độ khởi động: Container khởi động chỉ trong vài giây (hoặc mili-giây), trong khi máy ảo mất từ vài chục giây đến vài phút để nạp hệ điều hành.",
            "Mật độ triển khai: Trên cùng một cấu hình máy chủ, số lượng Container có thể chạy đồng thời cao hơn nhiều lần so với máy ảo.",
        ]
    )
    r.figure("hinh-02-docker.png", "Mô hình làm việc và kiến trúc của Docker", width_cm=14.5)

    r.h3("1.3.3. Các thành phần chính trong Docker")
    r.bullets(
        [
            "Docker Daemon (dockerd): Dịch vụ chạy nền trên máy chủ, chịu trách nhiệm quản lý toàn bộ các đối tượng như Images, Containers, Networks và Volumes.",
            "Docker Client (docker CLI): Giao diện dòng lệnh cho phép người dùng tương tác và gửi yêu cầu tới Docker Daemon thông qua REST API.",
            "Docker Image: Bản mẫu chỉ đọc (read-only template) định nghĩa cấu trúc ứng dụng và môi trường thực thi.",
            "Docker Container: Thể hiện thực thi sống (runnable instance) của một Docker Image.",
            "Docker Volume: Cơ chế lưu trữ dữ liệu bền vững (persistent data), không bị mất đi khi container bị xóa hoặc dừng.",
            "Docker Network: Cơ chế kết nối mạng ảo cho phép các container giao tiếp an toàn với nhau.",
        ]
    )

    r.h3("1.3.4. Dockerfile, Tag và Registry")
    r.p(
        "Dockerfile là tệp văn bản chứa các chỉ thị từng bước (instructions) để Docker tự động xây dựng "
        "một Docker Image (ví dụ: FROM, WORKDIR, COPY, RUN, EXPOSE, CMD). Đồ án áp dụng kỹ thuật "
        "Multi-stage Build nhằm tách biệt môi trường biên dịch (build tools) và môi trường thực thi "
        "(runtime), giúp giảm thiểu tối đa kích thước image thành phẩm."
    )
    r.p(
        "Docker Tag là nhãn định danh phiên bản của image (ví dụ: latest, v1.0, hoặc mã băm Git commit SHA). "
        "Docker Registry là nơi lưu trữ và phân phối image; đồ án sử dụng GitHub Container Registry (GHCR) "
        "giúp bảo mật và liên kết chặt chẽ với kho mã nguồn dự án."
    )

    # 1.4
    r.h2("1.4. Docker Compose")
    r.p(
        "Docker Compose là công cụ hỗ trợ định nghĩa và điều phối các ứng dụng Docker gồm nhiều container "
        "(multi-container application). Toàn bộ cấu hình về các dịch vụ (services), kết nối mạng (networks), "
        "vùng lưu trữ (volumes) và biến môi trường được khai báo tập trung trong một tệp YAML duy nhất "
        "(docker-compose.yml)."
    )
    r.p(
        "Với Docker Compose, người quản trị chỉ cần thực thi một câu lệnh duy nhất (docker compose up -d) "
        "để khởi động đồng loạt toàn bộ hệ sinh thái dịch vụ theo đúng thứ tự phụ thuộc (depends_on) "
        "và cơ chế kiểm tra sức khỏe (healthcheck)."
    )

    # 1.5
    r.h2("1.5. Web Server và Reverse Proxy (Nginx)")
    r.p(
        "Nginx là phần mềm máy chủ web hiệu năng cao, hoạt động theo kiến trúc bất đồng bộ hướng sự kiện "
        "(asynchronous event-driven), đóng vai trò Reverse Proxy làm cổng tiếp nhận duy nhất cho toàn bộ "
        "hệ thống FindWork."
    )

    r.h3("1.5.1. Static File Hosting (Phục vụ tệp tĩnh)")
    r.p(
        "Nginx có khả năng phục vụ các tệp tĩnh (HTML, CSS, JavaScript, hình ảnh, font chữ) với tốc độ "
        "cực nhanh và tiêu tốn rất ít tài nguyên máy chủ nhờ cơ chế bộ đệm (caching) và nén tệp tự động (Gzip)."
    )

    r.h3("1.5.2. Reverse Proxy cho Backend")
    r.p(
        "Nginx đứng phía trước tiếp nhận các yêu cầu từ phía người dùng, sau đó chuyển tiếp (proxy_pass) "
        "đến dịch vụ Backend (Spring Boot trên cổng 8080) và trả dữ liệu ngược lại cho client. Cơ chế này "
        "giúp che giấu hoàn toàn địa chỉ IP và cổng nội bộ của backend, tăng cường bảo mật hệ thống."
    )

    r.h3("1.5.3. Routing /api")
    r.p(
        "Nginx thực hiện phân luồng thông minh dựa trên đường dẫn URI: các yêu cầu bắt đầu bằng tiền tố "
        "/api được chuyển tiếp tới dịch vụ Backend Spring Boot; các yêu cầu còn lại được chuyển tới Frontend "
        "Next.js. Nhờ định tuyến trên cùng một domain duy nhất, hệ thống loại bỏ hoàn toàn lỗi chặn tài "
        "nguyên khác nguồn (CORS - Cross-Origin Resource Sharing)."
    )

    r.h3("1.5.4. Lý do cần Nginx với Next.js")
    r.p(
        "Mặc dù Next.js có sẵn máy chủ Node.js nội bộ, việc triển khai Nginx phía trước mang lại 4 lợi ích lớn: "
        "(1) Tập trung quản lý và tự động hóa chứng chỉ bảo mật SSL/TLS Let's Encrypt; (2) Phục vụ bộ đệm "
        "cho các tệp tĩnh của Next.js (_next/static) hiệu quả hơn; (3) Giới hạn tần suất yêu cầu (rate limiting) "
        "nhằm chống tấn công từ chối dịch vụ (DDoS / brute-force); (4) Thống nhất điểm truy cập duy nhất cho cả Frontend và API."
    )

    # 1.6
    r.h2("1.6. AWS EC2 và Cloud Infrastructure Basics")
    r.p(
        "Amazon Web Services (AWS) là nền tảng điện toán đám mây hàng đầu thế giới. Dịch vụ AWS EC2 cung cấp "
        "năng lực tính toán linh hoạt, dễ dàng mở rộng và trả phí theo mức độ sử dụng thực tế."
    )
    r.figure("hinh-03-aws-ec2.png", "Các thành phần cơ sở hạ tầng đám mây AWS EC2", width_cm=14.5)

    r.h3("1.6.1. Elastic Compute Cloud (EC2)")
    r.p(
        "EC2 cho phép khởi tạo các máy chủ ảo (instances) trên nền tảng đám mây. Người dùng có thể tùy chọn "
        "hệ điều hành (AMI), dung lượng CPU, RAM, ổ đĩa lưu trữ (EBS) và cấu hình mạng tùy theo nhu cầu ứng dụng."
    )

    r.h3("1.6.2. Security Group")
    r.p(
        "Security Group đóng vai trò như một bức tường lửa ảo (virtual firewall) kiểm soát lưu lượng mạng "
        "vào (inbound) và ra (outbound) ở cấp độ instance. Cấu hình bảo mật tốt nhất là chỉ mở các cổng công "
        "khai cần thiết (80 HTTP, 443 HTTPS) và giới hạn cổng quản trị 22 (SSH) cho địa chỉ IP tin cậy."
    )

    r.h3("1.6.3. Key Pair (Cặp khóa)")
    r.p(
        "AWS EC2 sử dụng cơ chế xác thực bằng cặp khóa mã hóa bất đối xứng (Public Key / Private Key) "
        "thay cho mật khẩu truyền thống khi kết nối qua giao thức SSH, đảm bảo an toàn tuyệt đối trước "
        "các hình thức tấn công dò quét mật khẩu."
    )

    r.h3("1.6.4. Public IPv4 và Port Listening")
    r.p(
        "Mỗi EC2 instance được cấp phát một địa chỉ Public IPv4 để liên lạc qua Internet. Một cổng dịch "
        "vụ chỉ có thể truy cập được từ bên ngoài khi: (1) Ứng dụng đang lắng nghe trên cổng đó; (2) Tường "
        "lửa hệ điều hành (UFW) cho phép; (3) Security Group của AWS cho phép kết nối từ bên ngoài."
    )

    # 1.7
    r.h2("1.7. CI/CD và GitHub Actions")

    r.h3("1.7.1. Lợi ích của tự động hóa")
    r.p(
        "CI (Continuous Integration - Tích hợp liên tục) là thực tiễn tự động hóa việc kiểm tra, biên dịch "
        "và chạy kiểm thử mã nguồn mỗi khi có thay đổi được đẩy lên kho mã. CD (Continuous Delivery/Deployment - "
        "Phát hành/Triển khai liên tục) tự động hóa việc đóng gói và đưa ứng dụng lên môi trường vận hành."
    )
    r.figure("hinh-04-cicd.png", "Mô hình quy trình CI/CD với GitHub Actions", width_cm=14.5)
    r.p(
        "Tự động hóa CI/CD giúp loại bỏ hoàn toàn các thao tác thủ công, phát hiện lỗi biên dịch tức thời, "
        "đảm bảo mã nguồn trên nhánh chính luôn ở trạng thái sẵn sàng phát hành và chuẩn hóa quy trình triển khai."
    )
