import axios from "axios";
import { API_URL } from "./config";

const api = axios.create({
  baseURL: API_URL,
  // Không đặt Content-Type mặc định: axios tự chọn application/json cho object
  // và multipart/form-data (kèm boundary) cho FormData khi upload file.
  timeout: 20000,
});

// Các khu vực bắt buộc đăng nhập — chỉ chuyển hướng khi đang ở trong đó
const PROTECTED_PREFIXES = ["/candidate", "/recruiter", "/admin", "/storage"];

// Interceptor: Tự động đính kèm token và ngôn ngữ từ localStorage vào Header
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("findwork_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      const locale = localStorage.getItem("findwork_locale") || "vi";
      config.headers["Accept-Language"] = locale;
    }
    // Các tác vụ AI/đọc web có thể mất 20-60 giây (model suy luận, cào trang),
    // cần thời gian chờ dài hơn mức mặc định 20 giây.
    const isAiPost =
      config.method?.toLowerCase() !== "get" &&
      (config.url?.includes("/cv/ai/") ||
        config.url?.includes("/tools/") ||
        config.url?.includes("/recruiter/tools/") ||
        config.url?.includes("/candidate/profile/autofill-cv") ||
        // Tự động điền hồ sơ công ty từ website (WaterCrawl + AI).
        config.url?.includes("/recruiter/company/autofill") ||
        // Admin bấm "Tự động điền từ Website" trong modal quản lý công ty.
        config.url?.includes("/admin/companies/autofill") ||
        // Nhập tin tuyển dụng từ URL (WaterCrawl + AI).
        config.url?.includes("/admin/jobs/import-url") ||
        config.url?.includes("/assistant/"));
    if (isAiPost) {
      config.timeout = 120000;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor: Bắt lỗi 401 Unauthorized (Token hết hạn/không hợp lệ)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const requestUrl: string = error.config?.url ?? "";
      const isSessionProbe = requestUrl.includes("/auth/me");

      localStorage.removeItem("findwork_token");
      localStorage.removeItem("findwork_user");
      window.dispatchEvent(new Event("findwork:unauthorized"));

      const pathname = window.location.pathname;
      const onProtectedPage = PROTECTED_PREFIXES.some((prefix) =>
        pathname.startsWith(prefix),
      );

      // Chỉ chuyển hướng khi đang ở trang bảo vệ, tránh đá người dùng khỏi trang công khai
      if (!isSessionProbe && onProtectedPage) {
        const redirect = encodeURIComponent(pathname + window.location.search);
        // Interceptor axios chạy ngoài React nên dùng điều hướng cứng để đảm bảo
        // toàn bộ state đăng nhập được xóa sạch trước khi chuyển trang.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = `/login?redirect=${redirect}`;
      }
    }
    return Promise.reject(error);
  },
);

export { API_URL };
export default api;
