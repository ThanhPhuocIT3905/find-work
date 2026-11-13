import { AxiosError } from "axios";

type ApiErrorData = {
  message?: string;
  error?: string;
  errors?: Record<string, string>;
};

const FIELD_LABELS: Record<string, string> = {
  title: "Tiêu đề tin tuyển dụng",
  description: "Mô tả công việc / Giới thiệu",
  companyId: "Công ty trong hệ thống",
  companyName: "Tên công ty",
  name: "Tên doanh nghiệp",
  location: "Địa điểm",
  workMode: "Hình thức làm việc",
  level: "Cấp bậc",
  experience: "Kinh nghiệm",
  education: "Học vấn",
  category: "Ngành nghề",
  salaryMin: "Lương tối thiểu",
  salaryMax: "Lương tối đa",
  requirements: "Yêu cầu ứng viên",
  benefits: "Phúc lợi",
  skills: "Kỹ năng",
  website: "Website",
  industry: "Lĩnh vực",
  taxCode: "Mã số thuế",
  phone: "Số điện thoại",
  email: "Email liên hệ",
  companySize: "Quy mô nhân sự",
  foundedYear: "Năm thành lập",
  logoUrl: "Logo URL",
  bannerUrl: "Ảnh bìa URL",
  fullName: "Họ và tên",
};

/**
 * Lấy danh sách lỗi theo từng trường (field -> message) từ response của backend.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  const axiosError = error as AxiosError<ApiErrorData>;
  const data = axiosError?.response?.data;
  if (!data?.errors || typeof data.errors !== "object") {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(data.errors)) {
    if (typeof value === "string" && value.trim().length > 0) {
      result[key] = value.trim();
    }
  }
  return result;
}

/**
 * Lấy thông báo lỗi thân thiện từ response của backend, chỉ rõ mục nào bị lỗi.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ApiErrorData>;

  if (axiosError?.code === "ERR_NETWORK") {
    return "Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối và thử lại.";
  }

  // Quá thời gian chờ (ví dụ WaterCrawl/AI đọc website lâu hơn dự kiến).
  if (axiosError?.code === "ECONNABORTED" || axiosError?.code === "ETIMEDOUT") {
    return "Tác vụ mất quá nhiều thời gian để xử lý. Vui lòng thử lại sau ít phút.";
  }

  const data = axiosError?.response?.data;
  if (data?.message && typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }

  if (data?.errors) {
    const entries = Object.entries(data.errors).filter(
      ([, value]) => typeof value === "string" && value.trim().length > 0,
    );
    if (entries.length > 0) {
      return entries
        .map(([field, msg]) => {
          const label = FIELD_LABELS[field] ?? field;
          return msg.includes("[") ? msg : `Mục [${label}]: ${msg}`;
        })
        .join(" | ");
    }
  }

  const status = axiosError?.response?.status; 
  if (status === 401)
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Bạn không có quyền thực hiện thao tác này.";
  if (status === 404) return "Không tìm thấy dữ liệu yêu cầu.";
  if (status === 409)
    return "Dữ liệu bị trùng lặp hoặc xung đột ràng buộc. Vui lòng kiểm tra lại các trường màu đỏ.";
  if (status === 413) return "Tệp tải lên quá lớn.";

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
