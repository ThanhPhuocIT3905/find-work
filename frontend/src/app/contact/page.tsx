"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Users,
} from "lucide-react";

const TOPICS = [
  "Hỗ trợ ứng viên",
  "Hỗ trợ nhà tuyển dụng",
  "Báo cáo tin tuyển dụng",
  "Góp ý sản phẩm",
  "Khác",
];

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!fullName.trim() || !email.trim() || !message.trim()) {
      toast.error("Vui lòng điền đầy đủ họ tên, email và nội dung cần hỗ trợ.");
      return;
    }

    const subject = `[FindWork] ${topic} — ${fullName.trim()}`;
    const body = [
      `Họ tên: ${fullName.trim()}`,
      `Email liên hệ: ${email.trim()}`,
      `Chủ đề: ${topic}`,
      "",
      message.trim(),
    ].join("\n");

    window.location.href = `mailto:contact@findwork.vn?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    toast.success("Đã mở ứng dụng email để gửi yêu cầu hỗ trợ.");
  };

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Liên hệ & hỗ trợ"
        title="Chúng tôi luôn sẵn sàng lắng nghe"
        description="Gửi câu hỏi, góp ý hoặc báo cáo vấn đề cho FindWork. Đội ngũ hỗ trợ sẽ phản hồi qua email trong thời gian sớm nhất."
        icon={MessageSquare}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form */}
        <section className="lg:col-span-2 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink">Gửi yêu cầu hỗ trợ</h2>
          <p className="mt-1 text-xs text-muted">
            Điền thông tin bên dưới, chúng tôi sẽ phản hồi qua email bạn cung
            cấp.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="full-name"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Nguyễn Văn A"
                  required
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none focus:ring-2 focus:ring-brand/10"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="ban@example.com"
                  required
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none focus:ring-2 focus:ring-brand/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="topic"
                className="mb-1 block text-sm font-medium text-ink-soft"
              >
                Chủ đề
              </label>
              <select
                id="topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none focus:ring-2 focus:ring-brand/10"
              >
                {TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-1 block text-sm font-medium text-ink-soft"
              >
                Nội dung <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="message"
                rows={6}
                maxLength={3000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Mô tả chi tiết câu hỏi hoặc vấn đề bạn gặp phải..."
                required
                className="w-full resize-none rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
              <p className="mt-1 text-right text-[11px] text-muted">
                {message.length}/3000 ký tự
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[11px] text-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Thông tin của bạn chỉ dùng để phản hồi yêu cầu này.
              </p>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
              >
                <Send className="h-4 w-4" />
                Gửi yêu cầu
              </button>
            </div>
          </form>
        </section>

        {/* Thông tin liên hệ */}
        <aside className="space-y-4">
          <div className="cl-card p-6">
            <h2 className="text-sm font-bold text-ink">Thông tin liên hệ</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              <li>
                <a
                  href="mailto:contact@findwork.vn"
                  className="flex items-start gap-3 rounded-lg p-2 transition hover:bg-sky"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky text-brand">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-ink">
                      Email
                    </span>
                    <span className="text-xs text-muted">
                      contact@findwork.vn
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+842812345678"
                  className="flex items-start gap-3 rounded-lg p-2 transition hover:bg-sky"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-ink">
                      Điện thoại
                    </span>
                    <span className="text-xs text-muted">(028) 1234 5678</span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3 p-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <MapPin className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-ink">
                    Địa chỉ
                  </span>
                  <span className="text-xs text-muted">Đà Nẵng, Việt Nam</span>
                </span>
              </li>
              <li className="flex items-start gap-3 p-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <Clock className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-ink">
                    Giờ hỗ trợ
                  </span>
                  <span className="text-xs text-muted">
                    Thứ 2 – Thứ 6, 8:00 – 17:30
                  </span>
                </span>
              </li>
            </ul>
          </div>

          <div className="cl-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-brand">
                <HelpCircle className="h-4 w-4" />
              </span>
              Câu hỏi thường gặp
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Nhiều thắc mắc đã được giải đáp trong trung tâm hỗ trợ. Hãy kiểm
              tra trước khi gửi yêu cầu để tiết kiệm thời gian.
            </p>
            <Link
              href="/faq"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Xem câu hỏi thường gặp →
            </Link>
          </div>

          <div className="cl-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-brand">
                <Users className="h-4 w-4" />
              </span>
              Dành cho nhà tuyển dụng
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Cần tư vấn về đăng tin, quản lý hồ sơ hoặc gói dịch vụ? Chọn chủ
              đề “Hỗ trợ nhà tuyển dụng” trong biểu mẫu để được ưu tiên xử lý.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
