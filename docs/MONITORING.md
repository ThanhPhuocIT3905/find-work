# Monitoring với Prometheus & Grafana

## 1. Thành phần

| Thành phần | Vai trò |
|---|---|
| Prometheus | Thu thập & lưu metrics |
| Grafana | Dashboard, cảnh báo |
| Node Exporter | CPU, RAM, disk, network của host |
| cAdvisor | Metrics container (CPU/RAM/network) |
| Blackbox Exporter | Kiểm tra HTTP health từ bên ngoài |
| Nginx Exporter | Metrics Nginx (`stub_status`) |

## 2. Chạy stack

Stack chính phải đang chạy (network `findwork` tồn tại):

```bash
docker compose -f docker-compose.prod.yml up -d
docker compose -f monitoring/docker-compose.monitoring.yml up -d
```

Kiểm tra:

```bash
docker compose -f monitoring/docker-compose.monitoring.yml ps
```

## 3. Truy cập

Các cổng chỉ bind `127.0.0.1` để an toàn. Dùng SSH tunnel:

```bash
ssh -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 ubuntu@<IP>
```

- Grafana: `http://localhost:3002`
- Prometheus: `http://localhost:9090`

Tài khoản Grafana:
- User: `GRAFANA_ADMIN_USER` (mặc định `admin`)
- Password: `GRAFANA_ADMIN_PASSWORD` (mặc định `change-me`, phải đổi)

## 4. Dashboard

Dashboard `FindWork - Tổng quan hệ thống` được provision tự động từ:

```text
monitoring/grafana/dashboards/findwork-overview.json
```

Các panel:
- Dịch vụ đang UP (Blackbox).
- CPU host.
- RAM host.
- Dung lượng đĩa.
- CPU container FindWork.
- RAM container FindWork.
- Lưu lượng Nginx.

## 5. Metrics quan trọng

| Metric | Ý nghĩa |
|---|---|
| `probe_success{job="blackbox"}` | 1 nếu `/health` hoặc `/api/health` trả 200 |
| `node_cpu_seconds_total` | CPU host |
| `node_memory_MemAvailable_bytes` | RAM còn trống |
| `node_filesystem_avail_bytes` | Disk còn trống |
| `container_cpu_usage_seconds_total` | CPU container |
| `container_memory_working_set_bytes` | RAM container |
| `nginx_http_requests_total` | Số request Nginx |

## 6. Cảnh báo đề xuất

Có thể thêm alert trong Prometheus hoặc Grafana:

| Cảnh báo | Điều kiện |
|---|---|
| Service down | `probe_success == 0` trong 2 phút |
| CPU cao | CPU > 85% trong 5 phút |
| RAM cao | RAM > 90% trong 5 phút |
| Disk cao | Disk > 85% |
| Container restart | `rate(container_last_seen[5m]) == 0` (tùy metric) |

## 7. Bảo mật

- Không mở 9090/3002 ra Internet.
- Đổi mật khẩu Grafana mặc định.
- Nếu cần truy cập từ xa, dùng VPN hoặc reverse proxy có xác thực.
- `/nginx_status` chỉ cho phép dải mạng private.

## 8. Dừng monitoring

```bash
docker compose -f monitoring/docker-compose.monitoring.yml down
```

Dữ liệu vẫn còn trong volume `prometheus_data`, `grafana_data` (nếu dùng `down` không `-v`).
