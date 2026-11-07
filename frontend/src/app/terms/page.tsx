import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/layout/LegalDocument";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản và điều kiện sử dụng nền tảng tuyển dụng FindWork.",
};

const SECTIONS: LegalSection[] = [
  {
    title: "Giới thiệu",
    paragraphs: [
      "Chào mừng bạn đến với FindWork. Khi truy cập hoặc sử dụng nền tảng FindWork, bạn đồng ý tuân thủ các điều khoản và điều kiện được nêu trong văn bản này.",
      "Nếu bạn không đồng ý với bất kỳ nội dung nào dưới đây, vui lòng ngừng sử dụng dịch vụ.",
    ],
  },
  {
    title: "Định nghĩa",
    bullets: [
      "“FindWork” là nền tảng trực tuyến kết nối ứng viên và nhà tuyển dụng.",
      "“Người dùng” bao gồm ứng viên, nhà tuyển dụng và quản trị viên truy cập nền tảng.",
      "“Nội dung” là thông tin, dữ liệu, tin tuyển dụng, hồ sơ, hình ảnh hoặc tài liệu được đăng tải.",
    ],
  },
  {
    title: "Tài khoản người dùng",
    paragraphs: [
      "Bạn có trách nhiệm cung cấp thông tin chính xác khi đăng ký và cập nhật thông tin khi có thay đổi.",
      "Bạn phải bảo mật thông tin đăng nhập và chịu trách nhiệm cho mọi hoạt động diễn ra dưới tài khoản của mình.",
      "FindWork có quyền tạm khóa hoặc chấm dứt tài khoản vi phạm điều khoản, cung cấp thông tin sai lệch hoặc có hành vi gây hại cho người dùng khác.",
    ],
  },
  {
    title: "Quyền và nghĩa vụ của ứng viên",
    bullets: [
      "Được tìm kiếm, lưu và ứng tuyển vào các tin tuyển dụng công khai trên nền tảng.",
      "Chịu trách nhiệm về tính chính xác của hồ sơ, CV và thông tin cá nhân cung cấp cho nhà tuyển dụng.",
      "Không được nộp hồ sơ giả mạo, spam hoặc sử dụng thông tin của người khác khi chưa được phép.",
    ],
  },
  {
    title: "Quyền và nghĩa vụ của nhà tuyển dụng",
    bullets: [
      "Được đăng tin tuyển dụng, quản lý hồ sơ ứng viên và cập nhật trạng thái xét duyệt.",
      "Đảm bảo thông tin tuyển dụng trung thực, rõ ràng về vị trí, mức lương, địa điểm và điều kiện làm việc.",
      "Không sử dụng dữ liệu ứng viên cho mục đích ngoài tuyển dụng và không chia sẻ trái phép cho bên thứ ba.",
    ],
  },
  {
    title: "Nội dung bị cấm",
    bullets: [
      "Nội dung vi phạm pháp luật, phân biệt đối xử, xúc phạm hoặc gây thù hận.",
      "Tin tuyển dụng lừa đảo, yêu cầu ứng viên nộp phí, đặt cọc hoặc cung cấp thông tin tài chính.",
      "Mã độc, phần mềm độc hại hoặc hành vi tấn công, gây gián đoạn hệ thống.",
      "Sao chép, thu thập dữ liệu người dùng khác mà không được phép.",
    ],
  },
  {
    title: "Quyền sở hữu trí tuệ",
    paragraphs: [
      "Thương hiệu, giao diện, mã nguồn và nội dung do FindWork tạo ra thuộc quyền sở hữu của FindWork hoặc các bên cấp phép.",
      "Người dùng giữ quyền đối với nội dung mình đăng tải và cấp cho FindWork quyền sử dụng cần thiết để vận hành, hiển thị và cải thiện dịch vụ.",
    ],
  },
  {
    title: "Giới hạn trách nhiệm",
    paragraphs: [
      "FindWork đóng vai trò trung gian kết nối, không phải là bên tuyển dụng và không đảm bảo việc làm, mức lương hoặc kết quả tuyển dụng.",
      "Chúng tôi nỗ lực duy trì dịch vụ ổn định nhưng không chịu trách nhiệm cho các gián đoạn ngoài tầm kiểm soát hoặc thiệt hại phát sinh từ việc người dùng tự thỏa thuận với nhau.",
    ],
  },
  {
    title: "Thay đổi điều khoản",
    paragraphs: [
      "FindWork có thể cập nhật điều khoản này theo thời gian. Phiên bản mới sẽ được công bố trên trang này kèm ngày cập nhật.",
      "Việc tiếp tục sử dụng dịch vụ sau khi điều khoản thay đổi đồng nghĩa với việc bạn chấp nhận nội dung mới.",
    ],
  },
  {
    title: "Liên hệ",
    paragraphs: [
      "Mọi câu hỏi về Điều khoản sử dụng vui lòng gửi tới contact@findwork.vn. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Điều khoản sử dụng"
      description="Các quy định về quyền, nghĩa vụ và trách nhiệm của người dùng khi tham gia nền tảng FindWork."
      updatedAt="06/11/2026"
      sections={SECTIONS}
    />
  );
}
