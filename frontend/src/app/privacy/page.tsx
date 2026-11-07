import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/layout/LegalDocument";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description:
    "Cách FindWork thu thập, sử dụng và bảo vệ dữ liệu cá nhân của người dùng.",
};

const SECTIONS: LegalSection[] = [
  {
    title: "Giới thiệu",
    paragraphs: [
      "FindWork tôn trọng quyền riêng tư của bạn. Chính sách này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân khi bạn sử dụng nền tảng.",
      "Bằng việc sử dụng FindWork, bạn đồng ý với các thực tiễn được mô tả trong chính sách này.",
    ],
  },
  {
    title: "Dữ liệu chúng tôi thu thập",
    bullets: [
      "Thông tin tài khoản: họ tên, email, số điện thoại, vai trò người dùng và ảnh đại diện.",
      "Hồ sơ ứng viên: CV, kỹ năng, kinh nghiệm, học vấn và thư giới thiệu do bạn cung cấp.",
      "Hồ sơ doanh nghiệp: tên công ty, logo, website, địa điểm và mô tả do nhà tuyển dụng đăng tải.",
      "Dữ liệu sử dụng: thông tin thiết bị, trình duyệt, địa chỉ IP và hoạt động trên nền tảng nhằm bảo mật và cải thiện dịch vụ.",
    ],
  },
  {
    title: "Mục đích sử dụng",
    bullets: [
      "Tạo và quản lý tài khoản, xác thực đăng nhập và bảo vệ hệ thống.",
      "Kết nối ứng viên với nhà tuyển dụng khi bạn chủ động nộp hồ sơ.",
      "Gửi thông báo về trạng thái hồ sơ, thay đổi quan trọng hoặc hỗ trợ khách hàng.",
      "Phân tích tổng hợp để cải thiện chất lượng tìm kiếm, giao diện và trải nghiệm người dùng.",
    ],
  },
  {
    title: "Chia sẻ thông tin",
    paragraphs: [
      "FindWork không bán dữ liệu cá nhân của bạn. Chúng tôi chỉ chia sẻ thông tin cần thiết trong các trường hợp sau:",
    ],
    bullets: [
      "Với nhà tuyển dụng mà bạn chủ động nộp hồ sơ ứng tuyển.",
      "Với nhà cung cấp dịch vụ kỹ thuật (lưu trữ, email, phân tích) theo hợp đồng bảo mật.",
      "Khi pháp luật yêu cầu hoặc để bảo vệ quyền lợi hợp pháp của FindWork và người dùng.",
    ],
  },
  {
    title: "Lưu trữ & bảo mật",
    paragraphs: [
      "Dữ liệu được lưu trữ trên hạ tầng đám mây có kiểm soát truy cập, mật khẩu được mã hóa và kết nối được bảo vệ bằng HTTPS.",
      "Chúng tôi giữ dữ liệu trong thời gian cần thiết cho mục đích cung cấp dịch vụ, tuân thủ pháp luật và giải quyết tranh chấp. Khi không còn cần thiết, dữ liệu sẽ được xóa hoặc ẩn danh hóa.",
      "Mặc dù áp dụng các biện pháp bảo mật hợp lý, không hệ thống nào an toàn tuyệt đối. Vui lòng bảo vệ thông tin đăng nhập của bạn.",
    ],
  },
  {
    title: "Quyền của bạn",
    bullets: [
      "Truy cập, chỉnh sửa hoặc cập nhật thông tin cá nhân trong phần hồ sơ tài khoản.",
      "Yêu cầu xóa tài khoản và dữ liệu cá nhân, trừ dữ liệu phải lưu theo quy định pháp luật.",
      "Rút lại sự đồng ý hoặc phản đối việc xử lý dữ liệu trong phạm vi pháp luật cho phép.",
      "Liên hệ contact@findwork.vn để thực hiện các quyền trên.",
    ],
  },
  {
    title: "Cookie & công nghệ tương tự",
    paragraphs: [
      "FindWork sử dụng cookie và bộ nhớ trình duyệt để duy trì phiên đăng nhập, ghi nhớ tùy chọn và cải thiện hiệu năng.",
      "Bạn có thể kiểm soát cookie trong cài đặt trình duyệt. Việc tắt cookie có thể ảnh hưởng đến một số tính năng của nền tảng.",
    ],
  },
  {
    title: "Dữ liệu của trẻ vị thành niên",
    paragraphs: [
      "FindWork hướng tới người dùng đủ tuổi lao động theo quy định pháp luật. Chúng tôi không cố ý thu thập dữ liệu của trẻ em. Nếu phát hiện dữ liệu như vậy, chúng tôi sẽ xóa khỏi hệ thống.",
    ],
  },
  {
    title: "Thay đổi chính sách",
    paragraphs: [
      "Chính sách bảo mật có thể được cập nhật để phản ánh thay đổi về dịch vụ hoặc quy định pháp luật. Phiên bản mới sẽ được công bố trên trang này kèm ngày cập nhật.",
    ],
  },
  {
    title: "Liên hệ",
    paragraphs: [
      "Nếu bạn có câu hỏi hoặc yêu cầu liên quan đến dữ liệu cá nhân, vui lòng gửi email tới contact@findwork.vn. Chúng tôi sẽ xử lý trong thời hạn pháp luật cho phép.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Chính sách bảo mật"
      description="FindWork cam kết bảo vệ dữ liệu cá nhân của bạn và minh bạch về cách thông tin được sử dụng."
      updatedAt="06/11/2026"
      sections={SECTIONS}
    />
  );
}
