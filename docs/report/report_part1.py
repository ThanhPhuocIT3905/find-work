"""Nội dung báo cáo - phần 1: Lời mở đầu và Chương 1 (Cơ sở lý thuyết)."""

from __future__ import annotations

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt

from report_lib import BLUE, GREY


def build(r):
    # ------------------------------------------------------------------
    # LỜI MỞ ĐẦU
    # ------------------------------------------------------------------
    r.h1("LỜI MỞ ĐẦU")

    r.p(
        "Trong những năm gần đây, cách các đội ngũ phát triển phần mềm xây dựng và vận hành "
        "hệ thống đã thay đổi rất nhiều. Nếu trước đây việc phát triển (Development) và vận hành "
        "(Operations) là hai khâu tách rời, mỗi bên làm việc với công cụ và môi trường riêng, thì "
        "ngày nay hai khâu này được gắn kết thành một quy trình liên tục nhờ văn hóa và công cụ "
        "DevOps. Kết quả là phần mềm được phát hành nhanh hơn, ít lỗi hơn và có thể quay lại phiên "
        "bản cũ trong vài phút khi có sự cố."
    )
    r.p(
        "FindWork là một hệ thống web fullstack phục vụ tuyển dụng và tìm việc, gồm cổng dành cho "
        "ứng viên, cổng dành cho nhà tuyển dụng (ATS) và trang quản trị, có tích hợp các công cụ "
        "trí tuệ nhân tạo hỗ trợ viết CV, viết thư xin việc, phân tích mô tả công việc và luyện "
        "phỏng vấn. Hệ thống được xây dựng bằng Next.js 16 cho phần giao diện, Spring Boot 4 trên "
        "nền Java 21 cho phần API, cơ sở dữ liệu PostgreSQL 16 tự host trong Docker container và Supabase Storage cho lưu trữ tệp (CV, avatar). "
        "Với quy mô đó, việc triển khai thủ công từng thành phần trên máy chủ sẽ rất dễ sai sót và "
        "khó lặp lại."
    )
    r.p(
        "Vì vậy, đồ án lựa chọn hướng tiếp cận DevOps: đóng gói toàn bộ dịch vụ bằng Docker, điều "
        "phối bằng Docker Compose, đặt Nginx làm điểm vào duy nhất, tự động hóa kiểm thử và triển "
        "khai bằng GitHub Actions, đồng thời bổ sung health check, backup, rollback và giám sát "
        "bằng Prometheus – Grafana. Toàn bộ cấu hình, script và tài liệu vận hành được lưu trong "
        "cùng kho mã nguồn để bất kỳ thành viên nào cũng có thể dựng lại hệ thống từ đầu chỉ với "
        "vài lệnh."
    )
    r.p(
        "Báo cáo được chia thành năm chương. Chương 1 trình bày cơ sở lý thuyết về DevOps, Linux, "
        "Docker, Nginx, AWS EC2 và CI/CD. Chương 2 phân tích yêu cầu và thiết kế kiến trúc hệ thống "
        "FindWork. Chương 3 mô tả chi tiết quá trình triển khai: Docker hóa backend và frontend, cấu "
        "hình Nginx, Docker Compose, pipeline CI/CD, giám sát và sao lưu. Chương 4 trình bày kết quả "
        "thực nghiệm trên môi trường Docker Desktop và đánh giá. Chương 5 kết luận và nêu hướng phát "
        "triển. Phần cuối là tài liệu tham khảo và phụ lục."
    )
    r.p(
        "Hệ thống đã được đóng gói hoàn chỉnh bằng Docker và triển khai thực tế trên máy chủ đám mây "
        "Cloud VPS Linux (Ubuntu 24.04 LTS, cấu hình tương đương AWS EC2 theo chuẩn môn học), tích hợp "
        "tên miền chính thức api.findworkvn.viuphuthien.id.vn, chứng chỉ bảo mật SSL Let's Encrypt, cơ sở "
        "dữ liệu PostgreSQL 16 tự host trong Docker và pipeline CI/CD GitHub Actions tự động hóa hoàn toàn "
        "từ khâu kiểm thử, đóng gói image GHCR đến SSH deploy lên máy chủ."
    )

    # ------------------------------------------------------------------
    # CHƯƠNG 1
    # ------------------------------------------------------------------
    r.h1("CHƯƠNG 1. CƠ SỞ LÝ THUYẾT")

    r.p(
        "Chương này trình bày những khái niệm và công cụ được sử dụng xuyên suốt đồ án. Nội dung "
        "được chọn lọc theo đúng phạm vi triển khai: vòng đời DevOps, hệ điều hành Linux, Docker và "
        "Docker Compose, Nginx, hạ tầng AWS EC2, CI/CD với GitHub Actions và giám sát hệ thống. "
        "Những kiến thức này là cơ sở để giải thích các quyết định kỹ thuật ở Chương 2 và Chương 3."
    )

    # 1.1
    r.h2("1.1. Tổng quan về DevOps")

    r.h3("1.1.1. Khái niệm DevOps")
    r.p(
        "DevOps là sự kết hợp giữa Development (phát triển) và Operations (vận hành). Đây không chỉ "
        "là một bộ công cụ mà là một cách làm việc: đội phát triển và đội vận hành cùng chịu trách "
        "nhiệm về một sản phẩm từ lúc viết dòng mã đầu tiên đến khi người dùng sử dụng và khi có sự "
        "cố. DevOps dựa trên bốn trụ cột: văn hóa cộng tác, tự động hóa, đo lường bằng dữ liệu và "
        "chia sẻ trách nhiệm."
    )
    r.p(
        "Trong thực tế, DevOps được hiện thực hóa bằng một chuỗi công cụ nối liền nhau: quản lý mã "
        "nguồn (Git), tích hợp liên tục (CI), kiểm thử tự động, đóng gói (Docker), triển khai tự động "
        "(CD), hạ tầng dưới dạng mã (Terraform, Ansible) và giám sát (Prometheus, Grafana). Mỗi công "
        "cụ giải quyết một điểm đứt gãy từng gây lỗi khi chuyển giao giữa các khâu."
    )

    r.h3("1.1.2. Mục tiêu của DevOps")
    r.p("Mục tiêu của DevOps có thể tóm gọn trong bốn nhóm sau:")
    r.bullets(
        [
            "Rút ngắn thời gian đưa thay đổi đến người dùng (lead time), nhờ đó tính năng mới đến "
            "sớm hơn và phản hồi của khách hàng được tiếp thu nhanh hơn.",
            "Giảm tỉ lệ lỗi khi phát hành (change failure rate) bằng kiểm thử tự động, môi trường "
            "đồng nhất và quy trình triển khai có kiểm soát.",
            "Rút ngắn thời gian khắc phục sự cố (mean time to recovery) nhờ giám sát, cảnh báo và "
            "khả năng rollback nhanh.",
            "Tăng mức độ hài lòng của đội ngũ: bớt thao tác thủ công lặp lại, giảm căng thẳng khi "
            "phát hành và tăng khả năng học hỏi từ dữ liệu vận hành.",
        ]
    )
    r.p(
        "Bốn mục tiêu trên thường được đo bằng các chỉ số DORA (DevOps Research and Assessment): "
        "tần suất triển khai, thời gian chờ trung bình, tỉ lệ lỗi và thời gian phục hồi. Đồ án này "
        "không đặt mục tiêu tối ưu các chỉ số đó ở quy mô doanh nghiệp, nhưng toàn bộ cơ chế để đo "
        "và cải thiện chúng đều đã được thiết lập."
    )

    r.h3("1.1.3. Dev và Ops: vấn đề thường gặp và cách DevOps giải quyết")
    r.p(
        "Khi hai đội làm việc tách rời, mỗi bên tối ưu cho mục tiêu riêng. Đội phát triển muốn thay "
        "đổi nhanh; đội vận hành muốn hệ thống ổn định. Xung đột này tạo ra những vấn đề rất quen "
        "thuộc, được tổng hợp trong bảng dưới đây."
    )
    r.table(
        ["Vấn đề", "Biểu hiện thực tế", "Cách DevOps giải quyết"],
        [
            [
                "Môi trường không đồng nhất",
                "Chạy tốt trên máy lập trình viên nhưng lỗi trên máy chủ do khác phiên bản "
                "Java, Node, thư viện hệ thống.",
                "Đóng gói bằng Docker để môi trường chạy giống hệt môi trường phát triển.",
            ],
            [
                "Triển khai thủ công",
                "Copy file, sửa cấu hình bằng tay, mỗi lần làm một khác, khó lặp lại.",
                "Tự động hóa bằng script và pipeline CI/CD, mọi bước đều nằm trong mã nguồn.",
            ],
            [
                "Thiếu kiểm thử trước khi phát hành",
                "Lỗi biên dịch hoặc lỗi giao diện chỉ phát hiện khi người dùng báo.",
                "Chạy lint, kiểm tra kiểu, build và kiểm thử ngay trên mỗi pull request.",
            ],
            [
                "Khó quay lại phiên bản cũ",
                "Phát hành lỗi phải sửa ngược bằng tay, mất nhiều giờ.",
                "Mỗi lần build gắn thẻ theo commit, rollback chỉ là chạy lại image cũ.",
            ],
            [
                "Không biết hệ thống đang thế nào",
                "Chỉ phát hiện sự cố khi người dùng phản ánh.",
                "Health check định kỳ, metrics và dashboard, cảnh báo tự động.",
            ],
        ],
        widths=[4.2, 6.3, 5.5],
        caption="So sánh vấn đề của mô hình Dev – Ops tách rời và cách DevOps giải quyết",
    )

    r.h3("1.1.4. Vòng đời DevOps")
    r.p(
        "Vòng đời DevOps là một chu trình khép kín gồm tám giai đoạn: Plan (lập kế hoạch), Code "
        "(phát triển), Build (đóng gói), Test (kiểm thử), Release (phát hành), Deploy (triển khai), "
        "Operate (vận hành) và Monitor (giám sát). Kết quả giám sát lại quay về giai đoạn lập kế "
        "hoạch, tạo thành vòng phản hồi liên tục. Trong đồ án, tám giai đoạn này tương ứng với các "
        "công cụ cụ thể: Git và GitHub cho Plan/Code, Maven và npm cho Build, ESLint/TypeScript cho "
        "Test, GitHub Actions và GHCR cho Release/Deploy, Docker Compose và Nginx cho Operate, "
        "Prometheus và Grafana cho Monitor."
    )
    r.figure("hinh-01-devops.png", "Vòng đời DevOps và vòng phản hồi liên tục", width_cm=15.5)

    # 1.2
    r.h2("1.2. Linux và Ubuntu Server trong DevOps")

    r.h3("1.2.1. Vì sao dùng Linux trong DevOps")
    r.p(
        "Hầu hết máy chủ trên Internet chạy Linux vì ba lý do chính: ổn định, miễn phí và có hệ sinh "
        "thái công cụ phong phú. Nhân Linux quản lý tài nguyên bằng namespace và cgroup – đây chính "
        "là hai cơ chế nền tảng để Docker tạo ra container. Nếu không có hai cơ chế này, container "
        "sẽ không thể cô lập tiến trình và giới hạn CPU/RAM như hiện nay."
    )
    r.p(
        "Ubuntu Server là bản phân phối phổ biến, có chu kỳ phát hành LTS (Long Term Support) năm "
        "năm một lần và được hỗ trợ bảo mật trong nhiều năm. Đồ án chọn Ubuntu 22.04 LTS vì đây là "
        "hệ điều hành mặc định của AMI trên AWS, có sẵn gói Docker trong kho chính thức và tài liệu "
        "hướng dẫn phong phú. Ngoài ra, hầu hết image nền của Docker (alpine, debian) đều dựa trên "
        "Linux nên việc phát triển và vận hành trên cùng một họ hệ điều hành giúp giảm khác biệt."
    )

    r.h3("1.2.2. Các lệnh Linux cơ bản trong DevOps")
    r.p(
        "Trong quá trình triển khai, người vận hành thường xuyên phải làm việc qua SSH. Bảng dưới "
        "đây liệt kê những lệnh được dùng nhiều nhất trong đồ án, kèm mục đích thực tế."
    )
    r.table(
        ["Nhóm", "Lệnh", "Mục đích trong đồ án"],
        [
            ["Di chuyển và xem", "pwd, ls -la, cd, tree", "Kiểm tra vị trí thư mục, xem cấu trúc mã nguồn."],
            ["Tệp và quyền", "cp, mv, rm, chmod, chown", "Sao chép file cấu hình, cấp quyền thực thi cho script."],
            ["Xem nội dung", "cat, less, tail -f, grep", "Đọc log container, tìm biến môi trường trong .env."],
            ["Tiến trình", "ps aux, top, kill", "Kiểm tra tiến trình chiếm RAM, dừng tiến trình treo."],
            ["Tài nguyên", "df -h, free -m, du -sh", "Kiểm tra dung lượng đĩa và RAM trước khi build image."],
            ["Mạng", "ip a, ss -tlnp, curl, wget", "Kiểm tra cổng đang lắng nghe và gọi thử endpoint health."],
            ["Dịch vụ", "systemctl status docker, journalctl -u", "Kiểm tra Docker daemon và đọc log hệ thống."],
            ["Tường lửa", "ufw allow 22/tcp, ufw status", "Mở cổng SSH, HTTP, HTTPS trên máy chủ."],
            ["Docker", "docker ps -a, docker logs, docker compose up -d", "Vận hành và chẩn đoán các container."],
        ],
        widths=[3.4, 6.2, 6.4],
        caption="Các lệnh Linux và Docker được sử dụng thường xuyên trong quá trình triển khai",
    )

    # 1.3
    r.h2("1.3. Docker và Containerization")

    r.h3("1.3.1. Container là gì?")
    r.p(
        "Container là một môi trường chạy cô lập, đóng gói ứng dụng cùng toàn bộ thư viện và cấu "
        "hình cần thiết để ứng dụng hoạt động. Container không ảo hóa phần cứng mà dùng chung nhân "
        "Linux của máy chủ, mỗi container chỉ là một nhóm tiến trình được cô lập bằng namespace "
        "(tên tiến trình, mạng, hệ thống tệp) và giới hạn tài nguyên bằng cgroup (CPU, RAM, I/O)."
    )
    r.p(
        "Nhờ cách tiếp cận đó, container khởi động gần như tức thì và có dung lượng nhỏ hơn nhiều so "
        "với máy ảo. Tuy nhiên, mức độ cô lập cũng thấp hơn: nếu một lỗ hổng leo thang đặc quyền "
        "trong nhân Linux bị khai thác, nó có thể ảnh hưởng đến máy chủ. Vì vậy trong thực tế người "
        "ta thường chạy container bằng user không phải root, giới hạn quyền và cập nhật image "
        "thường xuyên – những biện pháp này đều được áp dụng trong đồ án."
    )

    r.h3("1.3.2. Ưu điểm của container so với máy ảo")
    r.table(
        ["Tiêu chí", "Máy ảo (Virtual Machine)", "Container"],
        [
            ["Cơ chế", "Ảo hóa phần cứng, mỗi máy ảo có hệ điều hành riêng.", "Dùng chung nhân Linux của máy chủ."],
            ["Thời gian khởi động", "30–60 giây hoặc lâu hơn.", "Dưới 1 giây đến vài giây."],
            ["Dung lượng", "Vài GB cho mỗi máy ảo.", "Vài chục MB đến vài trăm MB."],
            ["Mức độ cô lập", "Cao, ranh giới là phần cứng ảo.", "Trung bình, ranh giới là tiến trình."],
            ["Mật độ triển khai", "Thấp, tốn tài nguyên.", "Cao, chạy được nhiều container trên một máy."],
            ["Phù hợp", "Cách ly mạnh, cần hệ điều hành khác nhau.", "Microservices, CI/CD, môi trường đồng nhất."],
        ],
        widths=[3.4, 6.2, 6.4],
        caption="So sánh máy ảo truyền thống và container",
    )

    r.h3("1.3.3. Các thành phần chính trong Docker")
    r.p(
        "Docker hoạt động theo mô hình client – daemon. Người dùng gõ lệnh bằng Docker Client; lệnh "
        "được gửi qua REST API đến Docker Daemon (chứa containerd) để thực thi. Daemon quản lý bốn "
        "loại tài nguyên: image (khuôn mẫu chỉ đọc), container (thực thể đang chạy của image), "
        "volume (dữ liệu bền vững) và network (kết nối giữa các container)."
    )
    r.figure("hinh-02-docker.png", "Kiến trúc Docker: client, daemon và các tài nguyên được quản lý", width_cm=15.5)
    r.p(
        "Một điểm cần phân biệt là image và container. Image được tạo từ các lớp (layer) xếp chồng, "
        "mỗi lớp tương ứng một câu lệnh trong Dockerfile và được cache lại. Khi chạy image, Docker "
        "thêm một lớp ghi phía trên để tạo container. Nhờ cơ chế lớp, việc build lại chỉ tốn thời "
        "gian cho những lớp thay đổi – đây là lý do trong Dockerfile của đồ án, file pom.xml và "
        "package.json được copy trước mã nguồn để tận dụng cache."
    )

    r.h3("1.3.4. Dockerfile, tag và registry")
    r.p(
        "Dockerfile là tệp văn bản mô tả cách build image, gồm các câu lệnh như FROM (chọn image "
        "nền), WORKDIR (thư mục làm việc), COPY (sao chép tệp), RUN (chạy lệnh khi build), ENV (biến "
        "môi trường), USER (user chạy tiến trình), EXPOSE (khai báo cổng) và CMD/ENTRYPOINT (lệnh "
        "chạy khi container khởi động)."
    )
    r.p(
        "Tag là nhãn phiên bản gắn cho image, ví dụ findwork-backend:local hoặc "
        "ghcr.io/thanhphuocit3905/find-work-backend:3c975f9a1b2c. Việc gắn tag theo commit SHA là "
        "điểm mấu chốt để truy vết: từ một container đang chạy có thể biết chính xác nó được build "
        "từ commit nào, và có thể triển khai lại đúng phiên bản đó khi cần rollback."
    )
    r.p(
        "Registry là kho lưu image. Docker Hub là registry công khai phổ biến nhất; GitHub Container "
        "Registry (GHCR) cho phép lưu image riêng tư gắn với kho mã nguồn GitHub và dùng chính "
        "GITHUB_TOKEN để xác thực. Đồ án chọn GHCR vì không cần tài khoản riêng và phân quyền theo "
        "repository."
    )

    r.h3("1.3.5. Multi-stage build")
    r.p(
        "Multi-stage build là kỹ thuật dùng nhiều câu lệnh FROM trong cùng một Dockerfile. Giai đoạn "
        "đầu chứa đầy đủ công cụ biên dịch (Maven, Node), giai đoạn sau chỉ chép thành phẩm sang một "
        "image nền tối giản. Nhờ đó image cuối không chứa mã nguồn, không chứa công cụ build và "
        "cũng không chứa dependency dùng cho phát triển, giúp giảm dung lượng và giảm bề mặt tấn công."
    )
    r.p(
        "Trong đồ án, backend dùng hai giai đoạn maven:3.9-eclipse-temurin-21-alpine → "
        "eclipse-temurin:21-jre-alpine; frontend dùng bốn giai đoạn base → deps → builder → runner "
        "với node:22-alpine. Kết quả thực tế thu được image backend 613 MB và frontend 361 MB, nhỏ "
        "hơn đáng kể so với việc giữ nguyên công cụ build trong image."
    )

    # 1.4
    r.h2("1.4. Docker Compose")
    r.p(
        "Docker Compose là công cụ mô tả một hệ nhiều container bằng một tệp YAML duy nhất. Thay vì "
        "chạy từng lệnh docker run với nhiều tham số, người dùng khai báo service, image, cổng, "
        "volume, biến môi trường, mạng và thứ tự phụ thuộc; sau đó chỉ cần một lệnh docker compose "
        "up -d để dựng toàn bộ hệ thống."
    )
    r.p(
        "Ba khái niệm quan trọng của Compose là: (1) service – một container hoặc nhóm container "
        "cùng cấu hình; (2) network – mạng nội bộ cho phép các service gọi nhau bằng tên; (3) "
        "volume – vùng lưu trữ bền vững không bị xóa khi container bị thay thế. Ngoài ra, thuộc "
        "tính depends_on với condition: service_healthy cho phép Compose chờ một service thực sự "
        "sẵn sàng trước khi khởi động service khác, thay vì chỉ chờ container được tạo."
    )
    r.p(
        "Compose cho phép điều phối các dịch vụ liên kết chặt chẽ qua Docker network. Trong dự án, "
        "cơ sở dữ liệu PostgreSQL 16 được đóng gói và vận hành trong container riêng (findwork-postgres) "
        "với volume lưu trữ bền vững postgres_data, giao tiếp nội bộ với backend Spring Boot qua mạng bridge "
        "findwork-net, đảm bảo tính bảo mật và độc lập dữ liệu tuyệt đối."
    )

    # 1.5
    r.h2("1.5. Web server và Reverse Proxy (Nginx)")
    r.p(
        "Nginx là web server kiêm reverse proxy hiệu năng cao, xử lý nhiều kết nối đồng thời với mức "
        "tiêu tốn tài nguyên thấp nhờ kiến trúc hướng sự kiện. Trong đồ án, Nginx đảm nhận vai trò "
        "điểm vào duy nhất của hệ thống."
    )

    r.h3("1.5.1. Phục vụ tệp tĩnh")
    r.p(
        "Với các tệp ít thay đổi như ảnh, font, tệp JavaScript và CSS đã được đóng gói, Nginx có thể "
        "phục vụ trực tiếp và gắn header Cache-Control dài hạn. Trình duyệt sẽ lưu lại và không tải "
        "lại ở lần truy cập sau. Trong đồ án, các đường dẫn /_next/static/ được cache một năm với "
        "thuộc tính immutable, còn ảnh và font trong thư mục public được cache 30 ngày."
    )

    r.h3("1.5.2. Reverse proxy cho backend")
    r.p(
        "Reverse proxy là việc Nginx nhận request từ người dùng rồi chuyển tiếp đến một máy chủ nội "
        "bộ, sau đó trả kết quả về cho người dùng. Người dùng không biết backend nằm ở đâu và cổng "
        "nào; backend cũng không cần mở cổng ra Internet. Cách làm này che giấu cấu trúc bên trong, "
        "tập trung xử lý TLS, nén, giới hạn tần suất và ghi log tại một nơi."
    )
    r.p(
        "Khi chuyển tiếp, Nginx cần gửi kèm các header X-Real-IP, X-Forwarded-For và "
        "X-Forwarded-Proto để backend biết IP thật của người dùng và giao thức gốc là HTTP hay HTTPS. "
        "Thiếu những header này, backend có thể tạo URL sai hoặc ghi log sai địa chỉ."
    )

    r.h3("1.5.3. Định tuyến /api")
    r.p(
        "Định tuyến theo đường dẫn giúp tách frontend và backend mà người dùng vẫn thấy một tên miền "
        "duy nhất. Mọi request bắt đầu bằng /api/ được chuyển đến backend, các request còn lại "
        "chuyển đến frontend. Cách này loại bỏ hoàn toàn vấn đề CORS ở môi trường production vì "
        "trình duyệt coi frontend và API là cùng một nguồn gốc."
    )
    r.p(
        "Trong đồ án còn có hai location đặc biệt: /health chuyển đến frontend và /api/health chuyển "
        "đến backend. Hai endpoint này được dùng cho health check của Docker, cho script deploy và "
        "cho Blackbox Exporter kiểm tra từ bên ngoài."
    )

    r.h3("1.5.4. Lý do cần Nginx với Next.js")
    r.p(
        "Next.js có thể tự phục vụ ứng dụng ở cổng 3000, nhưng đặt Nginx phía trước vẫn cần thiết vì "
        "bốn lý do. Thứ nhất, Nginx xử lý TLS và chứng chỉ tập trung, không phải cấu hình HTTPS "
        "trong ứng dụng. Thứ hai, Nginx nén gzip và cache tệp tĩnh hiệu quả hơn. Thứ ba, Nginx giới "
        "hạn tần suất request theo vùng (limit_req), giúp giảm brute-force vào endpoint đăng nhập. "
        "Thứ tư, Nginx gom frontend và backend về cùng một tên miền, đơn giản hóa cấu hình và tránh "
        "lỗi CORS."
    )

    # 1.6
    r.h2("1.6. AWS EC2 và hạ tầng đám mây")
    r.p(
        "Đồ án chọn AWS EC2 làm môi trường triển khai theo yêu cầu môn học. EC2 cung cấp máy chủ ảo "
        "theo nhu cầu, có thể bật/tắt trong vài phút và chỉ trả tiền cho thời gian sử dụng. Phần này "
        "trình bày các thành phần cần thiết để đưa hệ thống lên EC2."
    )
    r.figure("hinh-03-aws-ec2.png", "Các thành phần của AWS EC2 trong mô hình triển khai", width_cm=15.5)

    r.h3("1.6.1. Elastic Compute Cloud (EC2)")
    r.p(
        "EC2 là dịch vụ máy chủ ảo của Amazon. Khi tạo một instance, người dùng chọn AMI (hệ điều "
        "hành), instance type (cấu hình CPU/RAM), vùng (region), ổ đĩa EBS và các thiết lập mạng. "
        "Với đồ án này, cấu hình tối thiểu hợp lý là Ubuntu Server 22.04 LTS, instance type t3.micro "
        "(2 vCPU, 1 GB RAM) và ổ gp3 20–30 GB."
    )
    r.p(
        "Cần lưu ý rằng 1 GB RAM là khá chật khi vừa chạy backend Java vừa chạy frontend Node. Vì "
        "vậy trong đồ án đã đặt giới hạn bộ nhớ cho từng container (backend 512 MB, frontend 512 MB) "
        "và cấu hình JAVA_TOOL_OPTIONS với -Xmx320m để JVM không chiếm hết RAM. Nếu có điều kiện, "
        "nên dùng t3.small (2 GB RAM) để ổn định hơn."
    )

    r.h3("1.6.2. Security Group")
    r.p(
        "Security Group là tường lửa ảo ở cấp instance, hoạt động theo mô hình allow-list: mặc định "
        "chặn toàn bộ, chỉ cho phép những cổng được khai báo. Một nguyên tắc quan trọng là chỉ mở "
        "cổng SSH (22) cho địa chỉ IP của người quản trị, không mở cho toàn bộ Internet; còn cổng 80 "
        "và 443 mở cho mọi nguồn để người dùng truy cập."
    )
    r.p(
        "Các cổng nội bộ như 8080 (backend), 3000 (frontend), 9090 (Prometheus) và 3002 (Grafana) "
        "không được mở trong Security Group. Chúng chỉ truy cập được qua mạng Docker nội bộ hoặc "
        "qua SSH tunnel, nhờ đó giảm đáng kể bề mặt tấn công."
    )

    r.h3("1.6.3. Key Pair")
    r.p(
        "Key Pair là cặp khóa công khai – riêng tư dùng để xác thực SSH thay cho mật khẩu. Khi tạo "
        "instance, AWS giữ khóa công khai và cho tải về khóa riêng tư một lần duy nhất (tệp .pem). "
        "Khóa riêng tư phải được bảo vệ nghiêm ngặt: trên Linux đặt quyền 400, trên Windows cần "
        "dùng lệnh icacls để loại bỏ quyền kế thừa trước khi dùng với OpenSSH."
    )

    r.h3("1.6.4. Elastic IP, Public IPv4 và cổng lắng nghe")
    r.p(
        "Địa chỉ IP công khai của instance có thể thay đổi nếu instance bị dừng và khởi động lại. "
        "Elastic IP là địa chỉ tĩnh gắn với tài khoản, có thể gán cho instance để tên miền luôn trỏ "
        "đúng. Sau khi có Elastic IP, bản ghi A của tên miền được trỏ về địa chỉ này."
    )
    r.p(
        "Một khái niệm liên quan là cổng lắng nghe (listening port). Một dịch vụ chỉ nhận kết nối "
        "khi có tiến trình lắng nghe trên cổng tương ứng và cổng đó được phép ở cả ba lớp: tiến "
        "trình, tường lửa hệ điều hành (ufw) và Security Group. Khi chẩn đoán lỗi không truy cập "
        "được, cần kiểm tra lần lượt cả ba lớp này."
    )

    # 1.7
    r.h2("1.7. CI/CD và GitHub Actions")

    r.h3("1.7.1. Lợi ích của tự động hóa")
    r.p(
        "CI (Continuous Integration – tích hợp liên tục) là việc tự động kiểm tra mỗi thay đổi mã "
        "nguồn ngay khi được đẩy lên kho chung. CD (Continuous Delivery/Deployment – chuyển giao "
        "liên tục) là việc tự động đưa phiên bản đã kiểm tra đến môi trường chạy thật. Khi hai khâu "
        "này được tự động hóa, các lỗi sớm được phát hiện, thời gian phát hành giảm và quy trình "
        "trở nên lặp lại được."
    )
    r.p(
        "Tự động hóa còn có lợi ích về mặt tổ chức: kiến thức vận hành được ghi lại trong mã thay vì "
        "nằm trong đầu một vài người; thành viên mới có thể đọc pipeline để hiểu hệ thống được kiểm "
        "tra và triển khai như thế nào."
    )

    r.h3("1.7.2. GitHub Actions")
    r.p(
        "GitHub Actions là dịch vụ CI/CD gắn liền với repository. Một workflow là tệp YAML trong "
        "thư mục .github/workflows, khai báo sự kiện kích hoạt (on), danh sách job và các bước "
        "(step). Mỗi job chạy trên một runner do GitHub cung cấp; các job mặc định chạy song song và "
        "có thể phụ thuộc nhau qua needs."
    )
    r.p(
        "Các khái niệm cần nắm gồm: secret (giá trị nhạy cảm được mã hóa, ví dụ khóa SSH), variable "
        "(giá trị không nhạy cảm), artifact (tệp được lưu lại giữa các job), cache (lưu dependency "
        "để tăng tốc) và matrix (chạy cùng job với nhiều cấu hình). Đồ án sử dụng secret cho thông "
        "tin SSH, cache cho Maven/npm/Buildx và artifact cho tệp JAR của backend."
    )
    r.figure("hinh-04-cicd.png", "Mô hình CI/CD với GitHub Actions", width_cm=15.5)

    r.h3("1.7.3. GitHub Container Registry (GHCR)")
    r.p(
        "GHCR lưu image Docker gắn với tài khoản hoặc tổ chức GitHub. Trong workflow, chỉ cần khai "
        "báo permissions: packages: write là có thể push image bằng GITHUB_TOKEN mà không cần tạo "
        "token riêng. Image có thể để riêng tư; khi đó server production phải đăng nhập GHCR trước "
        "khi pull. Đồ án xử lý việc này ngay trong bước deploy qua SSH."
    )

    # 1.8
    r.h2("1.8. Giám sát hệ thống với Prometheus và Grafana")
    r.p(
        "Giám sát (monitoring) là khả năng biết được hệ thống đang hoạt động ra sao trước khi người "
        "dùng phản ánh. Một hệ giám sát cơ bản gồm ba phần: thu thập số liệu (exporter), lưu trữ và "
        "truy vấn (Prometheus), hiển thị và cảnh báo (Grafana)."
    )
    r.p(
        "Prometheus hoạt động theo cơ chế kéo (pull): định kỳ gọi endpoint /metrics của từng "
        "exporter để lấy số liệu, lưu vào cơ sở dữ liệu chuỗi thời gian và cho phép truy vấn bằng "
        "ngôn ngữ PromQL. Grafana kết nối tới Prometheus làm datasource và vẽ dashboard. Cách tiếp "
        "cận này khác với mô hình đẩy (push) ở chỗ Prometheus chủ động phát hiện target chết thay vì "
        "chờ target gửi dữ liệu."
    )
    r.p(
        "Trong đồ án, các exporter gồm: Node Exporter (CPU, RAM, đĩa của máy chủ), cAdvisor (tài "
        "nguyên từng container), Nginx Exporter (đọc stub_status), Blackbox Exporter (gọi thử "
        "/health và /api/health từ bên ngoài). Việc gọi thử từ bên ngoài đặc biệt quan trọng vì nó "
        "phản ánh đúng trải nghiệm người dùng, không chỉ trạng thái nội bộ của container."
    )

    # 1.9
    r.h2("1.9. Tổng kết chương")
    r.p(
        "Chương 1 đã trình bày nền tảng lý thuyết của đồ án: vòng đời DevOps và các mục tiêu cần đạt; "
        "vai trò của Linux và Ubuntu Server; cơ chế container, Dockerfile, multi-stage build và "
        "registry; cách Docker Compose mô tả hệ nhiều dịch vụ; vai trò của Nginx làm reverse proxy; "
        "các thành phần hạ tầng AWS EC2; quy trình CI/CD với GitHub Actions và GHCR; cuối cùng là "
        "kiến trúc giám sát với Prometheus và Grafana."
    )
    r.p(
        "Những kiến thức này cho thấy một hệ thống web hiện đại không chỉ là mã nguồn mà còn là tập "
        "hợp cấu hình, script và quy trình được quản lý như mã. Chương 2 sẽ áp dụng các nền tảng đó "
        "vào bài toán cụ thể của FindWork: phân tích yêu cầu, lựa chọn kiến trúc và thiết kế mô hình "
        "triển khai."
    )
