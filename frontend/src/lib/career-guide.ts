export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CareerGuide {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  updatedAt: string;
  sections: GuideSection[];
}

export const CAREER_GUIDES: CareerGuide[] = [
  {
    slug: "cach-viet-cv-an-tuong",
    title: "Cách viết CV ấn tượng trong 30 phút",
    excerpt:
      "Một CV tốt không cần quá dài. Điều nhà tuyển dụng cần là thông tin rõ ràng, thành tích có số liệu và sự phù hợp với vị trí.",
    category: "Hồ sơ & CV",
    readTime: "6 phút đọc",
    updatedAt: "2026-10-20",
    sections: [
      {
        heading: "Bố cục CV chuẩn cho ứng viên Việt Nam",
        paragraphs: [
          "Một CV hiệu quả thường gói gọn trong 1-2 trang, với thứ tự: thông tin cá nhân, mục tiêu nghề nghiệp ngắn, kinh nghiệm làm việc, học vấn, kỹ năng và chứng chỉ. Hãy đặt những thông tin quan trọng nhất ở nửa trên của trang đầu tiên.",
          "Sử dụng font dễ đọc như Inter, Roboto hoặc Arial với cỡ chữ 10-12pt. Khoảng trắng hợp lý giúp CV thoáng và dễ quét hơn là nhồi nhét thật nhiều chữ.",
        ],
        bullets: [
          "Thông tin liên hệ: họ tên, số điện thoại, email chuyên nghiệp, LinkedIn/portfolio.",
          "Mục tiêu nghề nghiệp: 2-3 dòng nêu vị trí mong muốn và thế mạnh chính.",
          "Kinh nghiệm: dùng động từ hành động và con số cụ thể.",
        ],
      },
      {
        heading: "Viết thành tích thay vì mô tả công việc",
        paragraphs: [
          "Thay vì viết “Phát triển website bán hàng”, hãy viết “Phát triển website bán hàng phục vụ 20.000 người dùng/tháng, giảm 35% thời gian tải trang”. Nhà tuyển dụng quan tâm đến kết quả bạn tạo ra, không chỉ việc bạn đã làm.",
          "Nếu chưa có số liệu chính xác, hãy ước lượng hợp lý và trung thực. Một con số có cơ sở luôn tốt hơn một câu mô tả chung chung.",
        ],
      },
      {
        heading: "Tùy chỉnh CV cho từng vị trí",
        paragraphs: [
          "Hãy đọc kỹ mô tả công việc và đối chiếu với CV của bạn. Đưa những kỹ năng, dự án và kinh nghiệm liên quan nhất lên đầu. Việc này giúp CV vượt qua bộ lọc ATS và tạo ấn tượng với người đọc.",
          "Cuối cùng, luôn kiểm tra lỗi chính tả và nhờ một người bạn đọc lại trước khi gửi. Một lỗi nhỏ cũng có thể khiến hồ sơ bị đánh giá thiếu chuyên nghiệp.",
        ],
      },
    ],
  },
  {
    slug: "ky-nang-phong-van-hieu-qua",
    title: "Bí quyết trả lời phỏng vấn hiệu quả",
    excerpt:
      "Phỏng vấn là cuộc trò chuyện hai chiều. Chuẩn bị tốt giúp bạn tự tin, kể câu chuyện nghề nghiệp mạch lạc và đặt câu hỏi thông minh.",
    category: "Phỏng vấn",
    readTime: "7 phút đọc",
    updatedAt: "2026-10-12",
    sections: [
      {
        heading: "Chuẩn bị trước buổi phỏng vấn",
        paragraphs: [
          "Tìm hiểu về công ty, sản phẩm, văn hóa và người phỏng vấn. Xem lại mô tả công việc để xác định 3-5 điểm mạnh bạn muốn chứng minh. Chuẩn bị sẵn các ví dụ theo mô hình STAR: Tình huống - Nhiệm vụ - Hành động - Kết quả.",
          "Kiểm tra thiết bị, đường truyền và không gian nếu phỏng vấn online. Vào phòng sớm 5-10 phút để ổn định tâm lý.",
        ],
      },
      {
        heading: "Cách xử lý câu hỏi khó",
        paragraphs: [
          "Khi gặp câu hỏi khó, hãy dành vài giây suy nghĩ thay vì trả lời vội. Bạn có thể nói: “Đây là câu hỏi thú vị, tôi muốn làm rõ thêm một chút...” để có thêm thời gian và thể hiện sự cẩn trọng.",
          "Với câu hỏi về điểm yếu, hãy chọn một điểm yếu thật nhưng kèm theo cách bạn đang cải thiện. Tránh câu trả lời sáo rỗng kiểu “tôi quá cầu toàn”.",
        ],
        bullets: [
          "Hãy kể câu chuyện cụ thể thay vì nói chung chung.",
          "Thừa nhận khi chưa biết và đề xuất cách tìm hiểu.",
          "Luôn kết thúc bằng kết quả hoặc bài học rút ra.",
        ],
      },
      {
        heading: "Đặt câu hỏi ngược cho nhà tuyển dụng",
        paragraphs: [
          "Phần hỏi đáp cuối buổi là cơ hội để bạn thể hiện sự quan tâm. Hãy hỏi về cách đo lường thành công của vị trí, lộ trình phát triển, văn hóa làm việc hoặc những thách thức lớn nhất trong 6 tháng đầu.",
          "Tránh hỏi ngay về lương thưởng trong buổi đầu nếu chưa đến bước thương lượng. Sau buổi phỏng vấn, gửi email cảm ơn ngắn gọn trong vòng 24 giờ.",
        ],
      },
    ],
  },
  {
    slug: "chon-nganh-nghe-phu-hop",
    title: "Chọn ngành nghề phù hợp với bản thân",
    excerpt:
      "Không có ngành nghề nào là “tốt nhất” cho tất cả mọi người. Điều quan trọng là sự phù hợp giữa sở thích, thế mạnh và nhu cầu thị trường.",
    category: "Định hướng nghề nghiệp",
    readTime: "8 phút đọc",
    updatedAt: "2026-10-05",
    sections: [
      {
        heading: "Ba câu hỏi cần trả lời",
        paragraphs: [
          "Trước khi chọn ngành, hãy tự hỏi: Bạn thích làm gì đến mức có thể kiên trì trong nhiều năm? Bạn giỏi việc gì hơn người khác? Và thị trường đang cần kỹ năng nào? Giao điểm của ba câu trả lời thường là hướng đi bền vững.",
          "Đừng chỉ chọn theo xu hướng ngắn hạn. Một ngành hot có thể bão hòa sau vài năm, trong khi kỹ năng nền tảng và khả năng học hỏi luôn có giá trị.",
        ],
      },
      {
        heading: "Trải nghiệm trước khi cam kết",
        paragraphs: [
          "Hãy thử việc, thực tập, tham gia dự án cộng đồng hoặc học một khóa ngắn trước khi đầu tư dài hạn. Trải nghiệm thực tế giúp bạn hiểu công việc hàng ngày, môi trường và mức độ phù hợp.",
          "Nói chuyện với những người đang làm trong ngành là cách nhanh nhất để có góc nhìn thực tế. Hỏi họ về niềm vui, khó khăn và lời khuyên cho người mới.",
        ],
        bullets: [
          "Liệt kê 5 hoạt động bạn làm mà không thấy mệt.",
          "Xác định 3 kỹ năng bạn muốn phát triển trong 12 tháng tới.",
          "Tìm hiểu mức lương và nhu cầu tuyển dụng thực tế.",
        ],
      },
      {
        heading: "Xây dựng lộ trình từng bước",
        paragraphs: [
          "Sau khi chọn hướng đi, hãy chia mục tiêu lớn thành các cột mốc nhỏ: 3 tháng, 6 tháng và 1 năm. Mỗi cột mốc nên gắn với một kỹ năng hoặc chứng chỉ cụ thể và có cách đo lường rõ ràng.",
          "Hãy linh hoạt. Ngành nghề có thể thay đổi, nhưng tư duy học hỏi, kỹ năng giao tiếp và khả năng giải quyết vấn đề sẽ luôn đồng hành cùng bạn.",
        ],
      },
    ],
  },
  {
    slug: "thuong-luong-luong-hieu-qua",
    title: "Thương lượng lương hiệu quả khi nhận offer",
    excerpt:
      "Thương lượng không phải là mặc cả. Đó là quá trình trao đổi minh bạch để hai bên cùng có lợi và thiết lập kỳ vọng rõ ràng.",
    category: "Lương & Phúc lợi",
    readTime: "6 phút đọc",
    updatedAt: "2026-09-28",
    sections: [
      {
        heading: "Hiểu rõ giá trị của bạn",
        paragraphs: [
          "Trước khi thương lượng, hãy tìm hiểu mức lương thị trường cho vị trí tương tự tại địa điểm của bạn. Cân nhắc kinh nghiệm, kỹ năng, chứng chỉ và phạm vi công việc thực tế.",
          "Đừng chỉ nhìn vào lương cơ bản. Hãy tính cả thưởng, bảo hiểm, ngày phép, đào tạo, làm việc linh hoạt và cơ hội thăng tiến. Tổng gói thu nhập mới là con số quan trọng.",
        ],
      },
      {
        heading: "Cách mở lời thương lượng",
        paragraphs: [
          "Hãy bày tỏ sự hào hứng với vị trí trước, sau đó nêu mong muốn một cách lịch sự và có căn cứ: “Tôi rất mong được gia nhập công ty. Dựa trên kinh nghiệm và mức lương thị trường, tôi mong muốn mức X. Liệu công ty có thể xem xét không?”",
          "Đưa ra một khoảng thay vì một con số cố định giúp cuộc trao đổi linh hoạt hơn. Luôn giữ thái độ hợp tác, tránh so sánh gay gắt với đồng nghiệp hoặc công ty khác.",
        ],
        bullets: [
          "Chuẩn bị 2-3 lý do chứng minh giá trị của bạn.",
          "Biết điểm dừng: mức lương tối thiểu bạn có thể chấp nhận.",
          "Xác nhận lại toàn bộ thỏa thuận bằng email sau khi thống nhất.",
        ],
      },
      {
        heading: "Khi nào nên từ chối offer",
        paragraphs: [
          "Nếu offer thấp hơn đáng kể so với mặt bằng chung, phúc lợi không rõ ràng hoặc văn hóa công ty có dấu hiệu không phù hợp, bạn có thể từ chối một cách chuyên nghiệp. Hãy cảm ơn và giải thích ngắn gọn, giữ mối quan hệ tốt cho tương lai.",
        ],
      },
    ],
  },
  {
    slug: "chuyen-viec-nganh-it",
    title: "Chuyển việc ngành IT: cần chuẩn bị gì?",
    excerpt:
      "Thị trường IT thay đổi nhanh. Một kế hoạch chuyển việc rõ ràng giúp bạn giảm rủi ro và tìm được môi trường phát triển tốt hơn.",
    category: "Ngành IT",
    readTime: "7 phút đọc",
    updatedAt: "2026-09-18",
    sections: [
      {
        heading: "Đánh giá lại kỹ năng và mục tiêu",
        paragraphs: [
          "Trước khi chuyển việc, hãy xem lại portfolio, GitHub, các dự án đã làm và những công nghệ bạn thành thạo. Xác định bạn muốn đi sâu vào kỹ thuật, chuyển sang quản lý hay thử sức ở lĩnh vực mới.",
          "So sánh mô tả công việc mục tiêu với hồ sơ hiện tại để tìm ra khoảng trống cần bổ sung. Ưu tiên học những kỹ năng được nhắc đến nhiều nhất trong các tin tuyển dụng bạn quan tâm.",
        ],
      },
      {
        heading: "Cập nhật hồ sơ và mạng lưới",
        paragraphs: [
          "Cập nhật CV, LinkedIn và portfolio với các dự án gần nhất. Viết mô tả dự án tập trung vào bài toán, công nghệ, vai trò của bạn và kết quả đo lường được.",
          "Tham gia cộng đồng kỹ thuật, meetup hoặc chia sẻ kiến thức. Nhiều cơ hội tốt đến từ giới thiệu nội bộ hơn là ứng tuyển trực tiếp.",
        ],
        bullets: [
          "Dành 30 phút mỗi ngày ôn luyện thuật toán và system design.",
          "Chuẩn bị câu chuyện về các quyết định kỹ thuật quan trọng.",
          "Tìm hiểu quy trình phỏng vấn của từng công ty trước khi ứng tuyển.",
        ],
      },
      {
        heading: "Chọn nơi làm việc phù hợp",
        paragraphs: [
          "Ngoài mức lương, hãy xem xét công nghệ sử dụng, quy trình phát triển, cơ hội học hỏi và sự cân bằng công việc - cuộc sống. Một môi trường tốt giúp bạn phát triển nhanh hơn trong dài hạn.",
          "Đừng vội nhận offer đầu tiên nếu cảm thấy chưa chắc chắn. Hãy đặt câu hỏi thẳng thắn về lộ trình thăng tiến, đánh giá hiệu suất và cách đội ngũ xử lý xung đột.",
        ],
      },
    ],
  },
  {
    slug: "ky-nang-mem-noi-bat",
    title: "5 kỹ năng mềm giúp bạn nổi bật",
    excerpt:
      "Kỹ năng chuyên môn giúp bạn được nhận, nhưng kỹ năng mềm giúp bạn phát triển. Đây là những kỹ năng nhà tuyển dụng luôn tìm kiếm.",
    category: "Kỹ năng",
    readTime: "5 phút đọc",
    updatedAt: "2026-09-10",
    sections: [
      {
        heading: "Giao tiếp rõ ràng",
        paragraphs: [
          "Giao tiếp tốt không phải là nói nhiều, mà là truyền đạt đúng thông tin, đúng người, đúng lúc. Hãy luyện viết email ngắn gọn, trình bày ý chính trước và đặt câu hỏi cụ thể.",
          "Trong cuộc họp, hãy tóm tắt lại điều bạn hiểu và xác nhận với người nghe. Điều này giảm hiểu lầm và thể hiện sự chuyên nghiệp.",
        ],
      },
      {
        heading: "Tư duy phản biện và giải quyết vấn đề",
        paragraphs: [
          "Khi gặp vấn đề, hãy tách thành các phần nhỏ, xác định nguyên nhân gốc thay vì chỉ xử lý triệu chứng. Đề xuất nhiều phương án và đánh giá ưu nhược điểm trước khi chọn.",
          "Kỹ năng này đặc biệt quan trọng khi làm việc với dữ liệu, sản phẩm hoặc các tình huống khách hàng phức tạp.",
        ],
      },
      {
        heading: "Làm việc nhóm và thích nghi",
        paragraphs: [
          "Hãy chủ động chia sẻ thông tin, tôn trọng ý kiến khác biệt và sẵn sàng hỗ trợ đồng đội. Một người giỏi chuyên môn nhưng không hợp tác sẽ khó tạo giá trị bền vững.",
          "Thích nghi với thay đổi là kỹ năng được đánh giá cao trong môi trường nhiều biến động. Hãy thể hiện qua việc học công cụ mới, đón nhận phản hồi và điều chỉnh cách làm việc.",
        ],
        bullets: [
          "Quản lý thời gian và ưu tiên công việc theo mức độ ảnh hưởng.",
          "Tự học liên tục và chia sẻ kiến thức với đồng nghiệp.",
          "Giữ thái độ tích cực và chủ động trong giao tiếp.",
        ],
      },
    ],
  },
];

export function getCareerGuide(slug: string): CareerGuide | undefined {
  return CAREER_GUIDES.find((guide) => guide.slug === slug);
}
