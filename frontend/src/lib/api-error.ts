import { AxiosError } from "axios";

type ApiErrorData = {
  message?: string;
  error?: string;
  errors?: Record<string, string>;
};

/**
 * Lấy thông báo lỗi thân thiện từ response của backend.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ApiErrorData>;

  if (axiosError?.code === "ERR_NETWORK") {
    return "Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối và thử lại.";
  }

  const data = axiosError?.response?.data;
  if (data?.errors) {
    const firstError = Object.values(data.errors).find(
      (value) => typeof value === "string" && value.trim().length > 0,
    );
    if (firstError) return firstError;
  }

  if (data?.message && typeof data.message === "string") {
    return data.message;
  }

  const status = axiosError?.response?.status;
  if (status === 401)
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Bạn không có quyền thực hiện thao tác này.";
  if (status === 404) return "Không tìm thấy dữ liệu yêu cầu.";
  if (status === 409)
    return "Dữ liệu đã tồn tại hoặc xung đột. Vui lòng kiểm tra lại.";
  if (status === 413) return "Tệp tải lên quá lớn.";

  return fallback;
}
