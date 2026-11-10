"""Sinh các sơ đồ cho báo cáo DevOps FindWork (matplotlib, không cần Graphviz)."""

from __future__ import annotations

import math
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

OUT = os.path.join(os.path.dirname(__file__), "figures")
os.makedirs(OUT, exist_ok=True)

plt.rcParams["font.family"] = "DejaVu Sans"
plt.rcParams["font.size"] = 11

BLUE = "#1f4e79"
LIGHT_BLUE = "#dce9f7"
GREEN = "#2e7d32"
LIGHT_GREEN = "#e3f2e5"
ORANGE = "#c55a11"
LIGHT_ORANGE = "#fbe5d6"
GREY = "#404040"
LIGHT_GREY = "#f2f2f2"
RED = "#b71c1c"
LIGHT_RED = "#fde0dc"
PURPLE = "#5b2c83"
LIGHT_PURPLE = "#ede4f5"


def box(ax, x, y, w, h, text, fc=LIGHT_BLUE, ec=BLUE, fs=11, bold=False, tc="#111111"):
    patch = FancyBboxPatch(
        (x - w / 2, y - h / 2),
        w,
        h,
        boxstyle="round,pad=0.02,rounding_size=0.08",
        linewidth=1.6,
        edgecolor=ec,
        facecolor=fc,
        zorder=2,
    )
    ax.add_patch(patch)
    ax.text(
        x,
        y,
        text,
        ha="center",
        va="center",
        fontsize=fs,
        color=tc,
        fontweight="bold" if bold else "normal",
        zorder=3,
        wrap=True,
    )


def arrow(ax, x1, y1, x2, y2, text="", color=GREY, style="-|>", rad=0.0, fs=9, lw=1.5, offset=(0, 0.12)):
    ax.add_patch(
        FancyArrowPatch(
            (x1, y1),
            (x2, y2),
            arrowstyle=style,
            mutation_scale=16,
            linewidth=lw,
            color=color,
            connectionstyle=f"arc3,rad={rad}",
            zorder=1,
            shrinkA=2,
            shrinkB=2,
        )
    )
    if text:
        ax.text(
            (x1 + x2) / 2 + offset[0],
            (y1 + y2) / 2 + offset[1],
            text,
            ha="center",
            va="center",
            fontsize=fs,
            color=color,
        )


def canvas(w=12, h=6):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    return fig, ax


def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, dpi=220, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("saved", path)


# --------------------------------------------------------------------------
# Hình 1: Vòng đời DevOps
# --------------------------------------------------------------------------
def fig_devops():
    fig, ax = canvas(12, 5.8)
    top = [
        ("Plan\nLập kế hoạch", BLUE),
        ("Code\nPhát triển", BLUE),
        ("Build\nĐóng gói", GREEN),
        ("Test\nKiểm thử", GREEN),
    ]
    bottom = [
        ("Release\nPhát hành", ORANGE),
        ("Deploy\nTriển khai", ORANGE),
        ("Operate\nVận hành", PURPLE),
        ("Monitor\nGiám sát", PURPLE),
    ]
    xs = [1.6, 4.4, 7.2, 10.0]
    for (label, color), x in zip(top, xs):
        box(ax, x, 4.5, 2.3, 0.95, label, fc="white", ec=color, fs=10, bold=True, tc=color)
    for (label, color), x in zip(bottom, reversed(xs)):
        box(ax, x, 2.3, 2.3, 0.95, label, fc="white", ec=color, fs=10, bold=True, tc=color)

    for i in range(3):
        arrow(ax, xs[i] + 1.2, 4.5, xs[i + 1] - 1.2, 4.5, color="#9e9e9e", lw=1.6)
    arrow(ax, xs[3], 3.95, xs[3], 2.85, color="#9e9e9e", lw=1.6)
    for i in range(3, 0, -1):
        arrow(ax, xs[i] - 1.2, 2.3, xs[i - 1] + 1.2, 2.3, color="#9e9e9e", lw=1.6)
    arrow(ax, xs[0], 2.85, xs[0], 3.95, color=RED, lw=1.6, style="-|>")

    ax.text(5.8, 3.4, "DevOps: Tự động hóa – Cộng tác – Đo lường – Phản hồi liên tục", ha="center", fontsize=11, color=GREY)
    ax.text(1.9, 3.4, "phản hồi", ha="center", fontsize=8.5, color=RED, rotation=90, va="center")
    ax.set_title("Vòng đời DevOps", fontsize=14, fontweight="bold", color=BLUE, pad=8)
    save(fig, "hinh-01-devops.png")


# --------------------------------------------------------------------------
# Hình 2: Kiến trúc Docker
# --------------------------------------------------------------------------
def fig_docker():
    fig, ax = canvas(12, 6.2)
    box(ax, 1.6, 4.7, 2.4, 1.0, "Docker Client\n(docker build / run)", fc=LIGHT_BLUE, ec=BLUE)
    box(ax, 1.6, 2.3, 2.4, 1.0, "Docker Registry\n(Docker Hub / GHCR)", fc=LIGHT_ORANGE, ec=ORANGE)
    box(ax, 6.4, 3.5, 3.0, 1.3, "Docker Daemon\n(containerd)", fc=LIGHT_GREEN, ec=GREEN, fs=12, bold=True)

    box(ax, 10.3, 5.0, 2.3, 0.8, "Image", fc="white", ec=GREEN)
    box(ax, 10.3, 4.0, 2.3, 0.8, "Container", fc="white", ec=GREEN)
    box(ax, 10.3, 3.0, 2.3, 0.8, "Volume", fc="white", ec=GREEN)
    box(ax, 10.3, 2.0, 2.3, 0.8, "Network", fc="white", ec=GREEN)

    arrow(ax, 2.8, 4.5, 4.9, 3.9, "REST API", color=BLUE)
    arrow(ax, 2.8, 2.6, 4.9, 3.2, "pull / push", color=ORANGE)
    arrow(ax, 7.9, 3.9, 9.1, 4.9, color=GREEN, style="-")
    arrow(ax, 7.9, 3.6, 9.1, 4.0, color=GREEN, style="-")
    arrow(ax, 7.9, 3.3, 9.1, 3.0, color=GREEN, style="-")
    arrow(ax, 7.9, 3.0, 9.1, 2.0, color=GREEN, style="-")

    ax.text(6.4, 1.2, "Mọi tài nguyên (image, container, volume, network) do Docker Daemon quản lý\nvà dùng chung nhân Linux của máy host.", ha="center", fontsize=10, color=GREY)
    ax.set_title("Kiến trúc Docker", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-02-docker.png")


# --------------------------------------------------------------------------
# Hình 3: Thành phần AWS EC2
# --------------------------------------------------------------------------
def fig_aws():
    fig, ax = canvas(12, 6.4)
    box(ax, 1.5, 5.2, 2.2, 0.9, "Internet\nNgười dùng", fc=LIGHT_GREY, ec=GREY)
    box(ax, 1.5, 3.6, 2.2, 0.9, "Elastic IP\nIP công khai tĩnh", fc=LIGHT_ORANGE, ec=ORANGE)
    box(ax, 1.5, 2.0, 2.2, 0.9, "Key Pair\nSSH .pem", fc=LIGHT_ORANGE, ec=ORANGE)

    box(ax, 6.2, 3.6, 4.6, 4.2, "", fc="#f7fbff", ec=BLUE)
    ax.text(6.2, 5.45, "AWS EC2 / Cloud VPS Instance", ha="center", fontsize=12, fontweight="bold", color=BLUE)
    box(ax, 6.2, 4.75, 3.9, 0.7, "Security Group / UFW: 22, 80, 443", fc=LIGHT_RED, ec=RED, fs=9.5)
    box(ax, 5.0, 3.85, 1.8, 0.75, "Ubuntu Linux\n24.04 LTS", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 7.4, 3.85, 1.8, 0.75, "Docker Engine\n+ Compose", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 6.2, 2.85, 3.9, 0.75, "Container: Backend (:8080) & Postgres (:5432)", fc="white", ec=GREEN, fs=9.0)
    box(ax, 6.2, 1.95, 3.9, 0.6, "Storage: Volume postgres_data (SSD)", fc=LIGHT_GREY, ec=GREY, fs=9.5)

    box(ax, 10.8, 4.7, 1.9, 0.9, "Vercel\nFrontend", fc=LIGHT_BLUE, ec=BLUE, fs=9.5)
    box(ax, 10.8, 3.3, 1.9, 0.9, "Supabase\nStorage", fc=LIGHT_PURPLE, ec=PURPLE, fs=9.5)
    box(ax, 10.8, 1.9, 1.9, 0.9, "Gemini API\nAI", fc=LIGHT_PURPLE, ec=PURPLE, fs=9.5)

    arrow(ax, 2.6, 5.1, 3.9, 4.0, "HTTPS", color=GREY)
    arrow(ax, 2.6, 3.6, 3.9, 3.7, "A record DNS", color=ORANGE)
    arrow(ax, 2.6, 2.2, 3.9, 3.3, "SSH 22", color=ORANGE)
    arrow(ax, 8.3, 4.7, 9.8, 4.7, "API / HTTPS", color=BLUE, fs=8.5)
    arrow(ax, 8.3, 3.8, 9.8, 3.3, "Upload tệp", color=PURPLE, fs=8.5)
    arrow(ax, 8.3, 2.5, 9.8, 2.0, "HTTPS", color=PURPLE, fs=8.5)

    ax.set_title("Các thành phần của AWS EC2 trong mô hình triển khai", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-03-aws-ec2.png")


# --------------------------------------------------------------------------
# Hình 4: CI/CD với GitHub Actions (tổng quan lý thuyết)
# --------------------------------------------------------------------------
def fig_cicd_basic():
    fig, ax = canvas(12, 5.2)
    steps = [
        ("Developer\npush / PR", LIGHT_GREY, GREY),
        ("GitHub\nRepository", LIGHT_BLUE, BLUE),
        ("CI\nBuild + Test", LIGHT_GREEN, GREEN),
        ("CD\nBuild image", LIGHT_ORANGE, ORANGE),
        ("Registry\nGHCR", LIGHT_ORANGE, ORANGE),
        ("Deploy\nEC2 / VPS", LIGHT_PURPLE, PURPLE),
    ]
    xs = [1.1, 3.0, 5.0, 7.0, 9.0, 11.0]
    for (label, fc, ec), x in zip(steps, xs):
        box(ax, x, 3.0, 1.55, 1.0, label, fc=fc, ec=ec, fs=10, bold=True, tc=ec)
    for i in range(len(xs) - 1):
        arrow(ax, xs[i] + 0.8, 3.0, xs[i + 1] - 0.8, 3.0, color=GREY)

    box(ax, 5.0, 1.3, 3.6, 0.75, "Kiểm tra chất lượng: lint, typecheck, build, scan", fc="white", ec=GREEN, fs=9)
    box(ax, 9.5, 1.3, 3.4, 0.75, "Health check → tự động rollback nếu lỗi", fc="white", ec=RED, fs=9)
    arrow(ax, 5.0, 2.45, 5.0, 1.7, color=GREEN, style="-", lw=1)
    arrow(ax, 9.5, 2.45, 9.5, 1.7, color=RED, style="-", lw=1)

    ax.set_title("Mô hình CI/CD với GitHub Actions", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-04-cicd.png")


# --------------------------------------------------------------------------
# Hình 5: Kiến trúc hệ thống FindWork
# --------------------------------------------------------------------------
def fig_arch():
    fig, ax = canvas(12.5, 6.8)
    box(ax, 1.6, 5.5, 2.8, 1.0, "Trình duyệt\n(Ứng viên, NTD, Admin)", fc=LIGHT_GREY, ec=GREY, fs=9)
    box(ax, 1.6, 3.5, 2.8, 0.9, "CI/CD\nGitHub Actions", fc=LIGHT_GREY, ec=GREY, fs=9)
    box(ax, 5.0, 4.5, 2.4, 1.2, "Nginx Reverse Proxy\n:80 / :443\nTLS + gzip + cache", fc=LIGHT_ORANGE, ec=ORANGE, fs=10, bold=True)
    box(ax, 8.0, 5.5, 2.5, 1.0, "Next.js Frontend\n:3000 (standalone)", fc=LIGHT_BLUE, ec=BLUE, fs=10, bold=True)
    box(ax, 8.0, 3.5, 2.5, 1.0, "Spring Boot Backend\n:8080 (JWT, JPA)", fc=LIGHT_GREEN, ec=GREEN, fs=10, bold=True)
    box(ax, 11.4, 5.5, 1.9, 0.9, "Supabase\nStorage", fc=LIGHT_PURPLE, ec=PURPLE, fs=9)
    box(ax, 11.4, 3.5, 1.9, 0.9, "PostgreSQL 16\n(Docker VPS)", fc=LIGHT_GREEN, ec=GREEN, fs=9, bold=True)
    box(ax, 11.4, 1.6, 1.9, 0.9, "Gemini /\nAI fallback", fc=LIGHT_PURPLE, ec=PURPLE, fs=9)

    box(ax, 6.6, 1.6, 5.0, 0.9, "Prometheus + Grafana + Exporters", fc=LIGHT_RED, ec=RED, fs=10)

    arrow(ax, 3.0, 5.3, 3.8, 4.8, "HTTPS", color=GREY, offset=(0, 0.3))
    arrow(ax, 3.0, 3.7, 3.8, 4.2, color=GREY, style="-|>")
    arrow(ax, 6.2, 4.9, 6.75, 5.3, color=BLUE)
    arrow(ax, 6.2, 4.2, 6.75, 3.8, color=GREEN)
    ax.text(2.75, 4.45, "deploy", ha="center", fontsize=9, color=GREY)
    ax.text(6.85, 5.1, "/", ha="center", fontsize=9, color=BLUE)
    ax.text(6.85, 3.62, "/api/", ha="center", fontsize=9, color=GREEN)
    arrow(ax, 9.25, 3.9, 10.45, 5.2, "upload", color=PURPLE, offset=(0.35, 0.12))
    arrow(ax, 9.25, 3.5, 10.45, 3.5, "JDBC", color=PURPLE, offset=(0, 0.18))
    arrow(ax, 9.25, 3.2, 10.45, 1.8, "HTTPS", color=PURPLE, offset=(0.35, -0.1))
    arrow(ax, 6.6, 2.1, 5.6, 3.85, color=RED, style="-|>", lw=1.2, offset=(0, 0))

    ax.set_title("Kiến trúc tổng quan hệ thống FindWork", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-05-kien-truc.png")


# --------------------------------------------------------------------------
# Hình 6: Mô hình triển khai trên EC2
# --------------------------------------------------------------------------
def fig_deploy():
    fig, ax = canvas(11.5, 7.6)
    box(ax, 5.75, 7.1, 2.4, 0.65, "Internet / DNS", fc=LIGHT_GREY, ec=GREY, fs=10, bold=True)

    ax.add_patch(FancyBboxPatch((0.8, 0.5), 9.9, 6.0, boxstyle="round,pad=0.02", linewidth=2, edgecolor=BLUE, facecolor="#f7fbff"))
    ax.text(1.0, 6.15, "AWS EC2 / Cloud VPS – Ubuntu Server 24.04 LTS", ha="left", fontsize=12, fontweight="bold", color=BLUE)

    box(ax, 5.75, 5.55, 7.8, 0.55, "Security Group / UFW: 22, 80, 443", fc=LIGHT_RED, ec=RED, fs=10)
    box(ax, 5.75, 4.75, 7.8, 0.45, "Docker network: findwork-net (bridge)", fc=LIGHT_GREY, ec=GREY, fs=9.5)

    box(ax, 2.2, 3.6, 2.2, 1.3, "Host Nginx\n:80 / :443\nTLS Let's Encrypt", fc=LIGHT_ORANGE, ec=ORANGE, bold=True)
    box(ax, 5.75, 3.6, 2.3, 1.3, "frontend\nVercel Hosting\nNext.js 16", fc=LIGHT_BLUE, ec=BLUE, bold=True)
    box(ax, 9.3, 3.6, 2.2, 1.3, "backend\nSpring Boot :8080\n/api", fc=LIGHT_GREEN, ec=GREEN, bold=True)
    box(ax, 2.2, 1.55, 2.2, 0.75, "certbot renew\nSystemd timer", fc="white", ec=ORANGE, fs=9)
    box(ax, 9.3, 1.55, 2.2, 0.75, "postgres :5432\nVolume postgres_data", fc="white", ec=GREEN, fs=9, bold=True)

    arrow(ax, 5.75, 6.75, 5.75, 5.85, color=GREY)
    arrow(ax, 5.75, 5.25, 5.75, 4.98, color=RED, lw=1.2)
    arrow(ax, 3.35, 3.6, 4.55, 3.6, color=GREY, style="<|-|>")
    arrow(ax, 6.95, 3.6, 8.15, 3.6, color=GREY, style="<|-|>")
    arrow(ax, 2.2, 2.92, 2.2, 1.95, color=ORANGE, style="<|-|>", lw=1.2)
    arrow(ax, 9.3, 2.92, 9.3, 1.95, color=GREEN, lw=1.2)

    ax.text(5.75, 0.9, "Nginx trên host lắng nghe 80/443, proxy vào Backend container :8080.\nBackend và PostgreSQL giao tiếp nội bộ trong mạng Docker findwork-net.", ha="center", fontsize=9.5, color=GREY)

    ax.set_title("Mô hình triển khai trên AWS EC2 / Cloud VPS", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-06-trien-khai.png")


# --------------------------------------------------------------------------
# Hình 7: Pipeline CI/CD của FindWork
# --------------------------------------------------------------------------
def fig_pipeline():
    fig, ax = canvas(12, 7.2)
    box(ax, 1.2, 6.2, 2.0, 0.8, "Push / PR", fc=LIGHT_GREY, ec=GREY, fs=10, bold=True)
    box(ax, 3.9, 6.2, 2.4, 0.8, "GitHub Actions", fc=LIGHT_BLUE, ec=BLUE, fs=10, bold=True)

    box(ax, 2.2, 4.6, 3.2, 1.5, "CI (ci.yml)\n• Backend: mvn package\n• Frontend: lint, tsc, build\n• Docker build\n• Trivy scan", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 6.2, 4.6, 3.2, 1.5, "CD (deploy.yml)\n• Tag = commit SHA\n• Push GHCR\n• SSH deploy\n• Health check", fc=LIGHT_ORANGE, ec=ORANGE, fs=9.5)
    box(ax, 10.0, 4.6, 3.0, 1.5, "Server EC2\n• git reset --hard\n• docker login\n• scripts/deploy.sh\n• rollback nếu lỗi", fc=LIGHT_PURPLE, ec=PURPLE, fs=9.5)

    box(ax, 4.2, 2.4, 6.4, 0.9, "GHCR: find-work-backend:<sha> / find-work-frontend:<sha>", fc="white", ec=ORANGE, fs=9.5)
    box(ax, 9.6, 2.4, 2.6, 0.9, "Smoke test\n/health, /api/health", fc="white", ec=GREEN, fs=9.5)
    box(ax, 3.9, 1.1, 5.2, 0.8, "Rollback workflow (thủ công theo tag SHA)", fc=LIGHT_RED, ec=RED, fs=9.5)

    arrow(ax, 2.2, 5.9, 2.2, 5.4, color=GREY)
    arrow(ax, 3.9, 5.9, 3.9, 5.4, color=GREY)
    arrow(ax, 3.9, 5.4, 6.2, 5.4, color=GREY)
    arrow(ax, 7.8, 5.4, 8.5, 5.4, color=GREY)
    arrow(ax, 6.2, 3.85, 5.2, 2.85, color=ORANGE)
    arrow(ax, 8.0, 3.85, 9.0, 2.85, color=GREEN)
    arrow(ax, 6.5, 1.95, 6.5, 1.5, color=RED, style="-")

    ax.set_title("Pipeline CI/CD của FindWork", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-07-pipeline.png")


# --------------------------------------------------------------------------
# Hình 8: Kiến trúc monitoring
# --------------------------------------------------------------------------
def fig_monitoring():
    fig, ax = canvas(11.5, 6)
    box(ax, 1.5, 4.4, 2.2, 0.9, "Nginx\nstub_status", fc=LIGHT_ORANGE, ec=ORANGE, fs=9.5)
    box(ax, 1.5, 3.0, 2.2, 0.9, "Node Exporter\nCPU / RAM / disk", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 1.5, 1.6, 2.2, 0.9, "cAdvisor\ncontainer metrics", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 4.6, 4.4, 2.0, 0.9, "Blackbox\nHTTP probe", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 4.6, 2.6, 2.0, 0.9, "Nginx\nExporter", fc=LIGHT_GREEN, ec=GREEN, fs=9.5)
    box(ax, 7.6, 3.5, 2.2, 1.2, "Prometheus\nThu thập & lưu\n15 ngày", fc=LIGHT_BLUE, ec=BLUE, fs=10, bold=True)
    box(ax, 10.4, 3.5, 1.8, 1.2, "Grafana\nDashboard", fc=LIGHT_PURPLE, ec=PURPLE, fs=10, bold=True)

    for (x, y) in [(1.5, 3.0), (1.5, 1.6), (4.6, 4.4), (4.6, 2.6)]:
        arrow(ax, x + 1.1 if x < 4 else x + 1.0, y, 6.45, 3.5, color=GREY, lw=1)
    arrow(ax, 2.6, 4.15, 3.6, 2.9, color=GREY, lw=1)
    arrow(ax, 8.7, 3.5, 9.5, 3.5, color=PURPLE)

    ax.text(5.5, 0.7, "Prometheus kéo (pull) metrics định kỳ 15 giây; Grafana truy vấn Prometheus để vẽ dashboard và cảnh báo.", ha="center", fontsize=10, color=GREY)
    ax.set_title("Kiến trúc monitoring với Prometheus & Grafana", fontsize=14, fontweight="bold", color=BLUE)
    save(fig, "hinh-08-monitoring.png")


if __name__ == "__main__":
    fig_devops()
    fig_docker()
    fig_aws()
    fig_cicd_basic()
    fig_arch()
    fig_deploy()
    fig_pipeline()
    fig_monitoring()
