import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import {
  ChevronDown,
  HelpCircle,
  Mail,
  MessageCircleQuestion,
  Search,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Câu hỏi thường gặp",
  description:
    "Giải đáp các thắc mắc thường gặp về tài khoản, hồ sơ, ứng tuyển và tuyển dụng trên FindWork.",
};

const FAQ_GROUPS = [
  {
    title: "Dành cho ứng viên",
    icon: Search,
    items: [
      {
        question: "Tôi có cần trả phí để tìm việc trên FindWork không?",
        answer:
          "Không. Ứng viên có thể tạo tài khoản, tìm kiếm việc làm, lưu tin và nộp hồ sơ hoàn toàn miễn phí. FindWork không thu bất kỳ khoản phí nào từ ứng viên trong quá trình ứng tuyển.",
      },
      {
        question: "Làm thế nào để nộp hồ sơ ứng tuyển?",
        answer:
          "Sau khi đăng nhập bằng tài khoản ứng viên, bạn mở trang chi tiết việc làm và chọn “Ứng tuyển ngay”. Bạn có thể tải CV từ máy tính hoặc sử dụng CV đã lưu trong hồ sơ, sau đó thêm thư giới thiệu ngắn gọn và gửi hồ sơ.",
      },
      {
        question: "Tôi có thể theo dõi trạng thái hồ sơ ở đâu?",
        answer:
          "Vào mục “Việc đã nộp” trong menu tài khoản. Tại đây bạn sẽ thấy tiến trình APPLIED → REVIEWING → SHORTLISTED → ACCEPTED/REJECTED và có thể xem lại CV, thư giới thiệu hoặc rút hồ sơ khi cần.",
      },
      {
        question: "Tôi quên mật khẩu thì phải làm sao?",
        answer:
          "Hiện tại bạn có thể đổi mật khẩu trong trang hồ sơ cá nhân khi đã đăng nhập. Nếu không thể đăng nhập, hãy liên hệ bộ phận hỗ trợ qua email contact@findwork.vn để được xác minh tài khoản.",
      },
      {
        question: "Lưu tin tuyển dụng có mất phí không?",
        answer:
          "Không. Bạn có thể lưu bất kỳ tin tuyển dụng nào bằng biểu tượng dấu trang. Danh sách việc làm đã lưu được đồng bộ trên trình duyệt và truy cập nhanh từ menu “Việc làm đã lưu”.",
      },
    ],
  },
  {
    title: "Dành cho nhà tuyển dụng",
    icon: MessageCircleQuestion,
    items: [
      {
        question: "Làm thế nào để đăng tin tuyển dụng?",
        answer:
          "Bạn cần đăng ký tài khoản nhà tuyển dụng, hoàn thiện hồ sơ công ty và chọn “Đăng tin tuyển dụng”. Tin có thể lưu ở trạng thái nháp, sau đó đăng chính thức khi đã sẵn sàng.",
      },
      {
        question: "Tôi có thể quản lý hồ sơ ứng viên như thế nào?",
        answer:
          "Mỗi tin tuyển dụng có trang quản lý hồ sơ riêng. Bạn có thể lọc theo trạng thái, tìm theo tên/email/số điện thoại, xem CV và cập nhật kết quả xét duyệt cho từng ứng viên.",
      },
      {
        question: "Vì sao tôi không thể xóa một tin tuyển dụng?",
        answer:
          "Tin đã có ứng viên nộp hồ sơ sẽ không thể xóa để bảo toàn dữ liệu ứng tuyển. Bạn có thể đóng tin để ngừng nhận hồ sơ mới, hoặc liên hệ hỗ trợ nếu thực sự cần xử lý đặc biệt.",
      },
      {
        question: "Đăng tin tuyển dụng có mất phí không?",
        answer:
          "FindWork đang cung cấp tính năng đăng tin cơ bản miễn phí cho nhà tuyển dụng trong giai đoạn ra mắt. Các gói dịch vụ nâng cao (nếu có) sẽ được thông báo công khai trước khi áp dụng.",
      },
    ],
  },
  {
    title: "Tài khoản & bảo mật",
    icon: HelpCircle,
    items: [
      {
        question:
          "Tôi có thể dùng một tài khoản cho cả ứng viên và nhà tuyển dụng không?",
        answer:
          "Mỗi tài khoản có một vai trò riêng để đảm bảo quyền truy cập và bảo mật dữ liệu. Nếu cần cả hai vai trò, bạn nên tạo hai tài khoản với email khác nhau.",
      },
      {
        question: "FindWork bảo vệ dữ liệu cá nhân của tôi như thế nào?",
        answer:
          "Chúng tôi áp dụng phân quyền theo vai trò, mã hóa mật khẩu và chỉ hiển thị thông tin cần thiết cho nhà tuyển dụng khi bạn nộp hồ sơ. Chi tiết được nêu trong Chính sách bảo mật.",
      },
      {
        question: "Tôi muốn báo cáo tin tuyển dụng không đúng sự thật.",
        answer:
          "Hãy gửi email tới contact@findwork.vn kèm liên kết tin tuyển dụng và mô tả vấn đề. Đội ngũ kiểm duyệt sẽ xem xét và xử lý trong thời gian sớm nhất.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Trung tâm hỗ trợ"
        title="Câu hỏi thường gặp"
        description="Tổng hợp những câu hỏi phổ biến về tài khoản, hồ sơ, ứng tuyển và tuyển dụng. Nếu chưa tìm thấy câu trả lời, hãy liên hệ với chúng tôi."
        icon={HelpCircle}
      />

      {FAQ_GROUPS.map((group) => (
        <section key={group.title} className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <group.icon className="h-5 w-5 text-brand" />
            {group.title}
          </h2>
          <div className="space-y-2">
            {group.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] px-5 py-4 transition open:border-brand/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink marker:hidden">
                  {item.question}
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="cl-card p-6 text-center">
        <Mail className="mx-auto h-8 w-8 text-brand" />
        <h2 className="mt-2 text-lg font-bold text-ink">
          Vẫn cần hỗ trợ?
        </h2>
        <p className="mx-auto mt-1 max-w-lg text-sm text-ink-soft">
          Đội ngũ FindWork luôn sẵn sàng lắng nghe và giải đáp mọi thắc mắc của
          bạn.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(8,102,217,0.24)] transition hover:bg-brand-strong"
          >
            Liên hệ hỗ trợ
          </Link>
          <a
            href="mailto:contact@findwork.vn"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand"
          >
            contact@findwork.vn
          </a>
        </div>
      </section>
    </div>
  );
}
